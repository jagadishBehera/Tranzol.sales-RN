import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import PagerView from 'react-native-pager-view';
import AsyncStorage from '@react-native-async-storage/async-storage';

const UserTask = ({navigation}) => {
  const [assignedToMe, setAssignedToMe] = useState([]);
  const [assignedByMe, setAssignedByMe] = useState([]);

  const [refreshing1, setRefreshing1] = useState(false);
  const [refreshing2, setRefreshing2] = useState(false);

  const fetchAssignedToMe = async () => {
    try {
      setRefreshing1(true);

      const userId = await AsyncStorage.getItem('newemployeeId');
      const token = await AsyncStorage.getItem('Token');

      const url = `https://hrptc.tranzol.com/api/UserTaskAllocation/GetTaskAssignTome?userId=${userId}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const json = await response.json();
      console.log("To Me => ", json);

      setAssignedToMe(json?.data?.Result || []);
    } catch (err) {
      console.log('Error loading TO ME tasks:', err);
    } finally {
      setRefreshing1(false);
    }
  };

  const fetchAssignedByMe = async () => {
    try {
      setRefreshing2(true);

      const empId = await AsyncStorage.getItem('newemployeeId');
      const token = await AsyncStorage.getItem('Token');

      const url = `https://hrptc.tranzol.com/api/UserTaskAllocation/GetTaskAssignByme?employeeId=${empId}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const json = await response.json();
      console.log("By Me => ", json);

      setAssignedByMe(json?.data?.Result || []);
    } catch (err) {
      console.log('Error loading BY ME tasks:', err);
    } finally {
      setRefreshing2(false);
    }
  };

  useEffect(() => {
    fetchAssignedToMe();
    fetchAssignedByMe();
  }, []);

  const TaskCard = ({item}) => (
    <View style={styles.card}>
      <Text style={styles.taskTitle}>📝 {item.Task}</Text>

      <Text style={styles.text}>🏢 Process: {item.Process}</Text>
      <Text style={styles.text}>👤 Employee: {item.EmployeeName}</Text>
      <Text style={styles.text}>📅 Start: {item.StartDate}</Text>
      <Text style={styles.text}>⏳ Due: {item.DueDate}</Text>
      <Text style={styles.text}>🧑‍💼 Assigned By: {item.Assigned}</Text>
      <Text style={styles.text}>🚨 Priority: {item.Priority}</Text>
      <Text style={styles.text}>🔁 Frequency: {item.Frequency}</Text>
      <Text style={styles.text}>📌 Status: {item.Status}</Text>
      <Text style={styles.text}>💬 Comments: {item.Comments}</Text>
    </View>
  );

  return (
    <View style={{flex: 1, backgroundColor: '#f4f4f4'}}>
      <TouchableOpacity
        onPress={() => navigation.navigate('newusertask')}
        style={styles.button}>
        <Text style={styles.buttonText}>➕ New Task</Text>
      </TouchableOpacity>

      <PagerView style={{flex: 1}} initialPage={0}>
        {/* ---------------------- SCREEN 1 - Assigned To Me ---------------------- */}
        <View key="1">
          <Text style={styles.header}>📥 Assigned To Me</Text>

          <ScrollView
            refreshControl={
              <RefreshControl
                refreshing={refreshing1}
                onRefresh={fetchAssignedToMe}
              />
            }>
            {assignedToMe.length === 0 ? (
              <Text style={styles.nodata}>😕 No tasks assigned to you.</Text>
            ) : (
              assignedToMe.map((item, index) => (
                <TaskCard key={index} item={item} />
              ))
            )}
          </ScrollView>
        </View>

        {/* ---------------------- SCREEN 2 - Assigned By Me ---------------------- */}
        <View key="2">
          <Text style={styles.header}>📤 Assigned By Me</Text>

          <ScrollView
            refreshControl={
              <RefreshControl
                refreshing={refreshing2}
                onRefresh={fetchAssignedByMe}
              />
            }>
            {assignedByMe.length === 0 ? (
              <Text style={styles.nodata}>
                🤷‍♂️ You have not assigned any tasks yet.
              </Text>
            ) : (
              assignedByMe.map((item, index) => (
                <TaskCard key={index} item={item} />
              ))
            )}
          </ScrollView>
        </View>
      </PagerView>
    </View>
  );
};

const styles = StyleSheet.create({
  button: {
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0118D8',
    margin: 10,
    borderRadius: 10,
    elevation: 4,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 5,
    textAlign: 'center',
    color: '#333',
  },
  card: {
    backgroundColor: 'white',
    margin: 10,
    padding: 15,
    borderRadius: 10,
    elevation: 3,
  },
  taskTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#222',
  },
  text: {
    fontSize: 14,
    marginBottom: 3,
    color: '#444',
  },
  nodata: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 18,
    color: '#777',
  },
});

export default UserTask;
