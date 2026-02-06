import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
} from "react-native";
import React, { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ManPower = ({ navigation }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);

      const empId = await AsyncStorage.getItem("newemployeeId");
      const token = await AsyncStorage.getItem("Token");

      if (!empId || !token) {
        console.log("Missing credentials in storage");
        setLoading(false);
        return;
      }

      const url = `https://hrptc.tranzol.com/api/Manpower/GetManpowerRequest?EmployeeId=${empId}`;

      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      const result = await response.json();
      setData(result || []);
    } catch (err) {
      console.log("API Error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const renderCard = ({ item }) => (
  <View style={styles.card}>
    <Text style={styles.title}>🧑‍💼 {item.JobTitle}</Text>

    <Text style={styles.label}>
      🏢 Department: <Text style={styles.value}>{item.DepartmentName}</Text>
    </Text>

    <Text style={styles.label}>
      👤 Employee: <Text style={styles.value}>{item.EmployeeName}</Text>
    </Text>

    <Text style={styles.label}>
      📞 Phone: <Text style={styles.value}>{item.PhoneNo}</Text>
    </Text>

    <Text style={styles.label}>
      ⚡ Reason: <Text style={styles.value}>{item.RequirementReason}</Text>
    </Text>

    <Text style={styles.label}>
      🟠 Status:{" "}
      <Text
        style={[
          styles.status,
          item.Status === "Submitted" && styles.statusSubmitted,
        ]}
      >
        {item.Status}
      </Text>
    </Text>

    <Text style={styles.sectionHeader}>📝 Job Description</Text>
    {item.ManpowerJobDetails.map((job, index) => (
      <Text key={index} style={styles.listItem}>
        • {job.JobDescription}
      </Text>
    ))}

    <Text style={styles.sectionHeader}>🎯 Skills Required</Text>
    {item.ManpowerSkillDetails.map((skill, index) => (
      <Text key={index} style={styles.listItem}>
        • {skill.Skills}
      </Text>
    ))}

    <Text style={styles.date}>📅 Requisition Date: {item.RequisitionDate}</Text>
  </View>
);


  return (
    <View style={styles.container}>
  

      {loading ? (
        <ActivityIndicator size="large" color="#0118D8" style={{ marginTop: 50 }} />
      ) : data.length === 0 ? (
       <Text style={styles.empty}>😕 No Requests Found</Text>

      ) : (
        <FlatList
          data={data}
          renderItem={renderCard}
          keyExtractor={(item) => item.ManpowerId.toString()}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={{ paddingBottom: 80 }}
        />
      )}

      <TouchableOpacity
        onPress={() => navigation.navigate("NewManPower")}
        style={styles.button}
      >
        <Text style={styles.buttonText}> New Requisition</Text>
      </TouchableOpacity>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: "#f4f4f4",
  },

  header: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 10,
    color: "#333",
  },

  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },

  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#4b0082",
    marginBottom: 6,
  },

  label: {
    fontSize: 14,
    color: "#444",
    marginTop: 4,
  },

  value: {
    fontWeight: "600",
    color: "#000",
  },

  status: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    color: "#fff",
  },

  statusSubmitted: {
    backgroundColor: "#ff9900",
  },

  sectionHeader: {
    fontSize: 15,
    fontWeight: "700",
    marginTop: 12,
    color: "#333",
    marginBottom: 4,
  },

  listItem: {
    fontSize: 14,
    color: "#555",
    marginLeft: 6,
    marginBottom: 3,
  },

  date: {
    marginTop: 10,
    fontSize: 12,
    color: "#777",
  },

  empty: {
    marginTop: 50,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "600",
    color: "#777",
  },

  button: {
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0118D8",
    borderRadius: 12,
    elevation: 5,
    position: "absolute",
    bottom: 15,
    left: 15,
    right: 15,
  },

  buttonText: {
    fontWeight: "bold",
    color: "white",
    fontSize: 16,
  },
});

export default ManPower;
