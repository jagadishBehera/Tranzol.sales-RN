import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView, 
  ActivityIndicator, 
  RefreshControl 
} from 'react-native';
import React, { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Requisition = ({ navigation }) => {
  const [requisitionList, setRequisitionList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // -------------------------------
  // 🔹 Fetch Token & EmployeeId
  // -------------------------------
  const getTokenAndEmployee = async () => {
    try {
      const token = await AsyncStorage.getItem("Token");
      const empId = await AsyncStorage.getItem("newemployeeId");
      return { token, empId };
    } catch (e) {
      console.log("Storage error", e);
      return { token: null, empId: null };
    }
  };

  // -------------------------------
  // 🔹 Fetch Requisition API
  // -------------------------------
  const fetchRequisition = async () => {
    if (!refreshing) setLoading(true);

    const { token, empId } = await getTokenAndEmployee();
    if (!token || !empId) {
      alert("Token or EmployeeId missing");
      setLoading(false);
      return;
    }

    try {
      const url = `https://hrptc.tranzol.com/api/RequisitionRequest/GetRequisitionRequest?employeeId=${empId}`;

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      setRequisitionList(data || []);
    } catch (error) {
    //  console.log("Error fetching requisition:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRequisition();
  }, []);

  // -------------------------------
  // 🔹 Pull to Refresh
  // -------------------------------
  const onRefresh = () => {
    setRefreshing(true);
    fetchRequisition();
  };

  // -------------------------------
  // 🔹 Render Single Requisition Card
  // -------------------------------
  const renderRequisitionCard = (item) => (
    <View key={item.RequisitionId} style={styles.card}>
      <Text style={styles.title}>📌 Requisition #{item.RequisitionId}</Text>

      <Text style={styles.row}>👨‍💼 Employee: <Text style={styles.value}>{item.EmployeeName}</Text></Text>
      <Text style={styles.row}>🎓 Designation: <Text style={styles.value}>{item.DesignationName}</Text></Text>
      <Text style={styles.row}>🏢 Branch: <Text style={styles.value}>{item.BranchName}</Text></Text>
      <Text style={styles.row}>📍 Status: <Text style={[styles.value, { color: "green", fontWeight: "bold" }]}>{item.Status}</Text></Text>
      <Text style={styles.row}>📝 Reason: <Text style={styles.value}>{item.RequirementReason}</Text></Text>

      <View style={styles.detailsBox}>
        <Text style={styles.detailsTitle}>📦 Item Details:</Text>

        {item.Details?.map((d) => (
          <View key={d.RequisitionDetailstId} style={styles.detailRow}>
            <Text style={styles.detailText}>• 🛒 {d.ItemName} (Qty: {d.Quantity})</Text>
            <Text style={styles.detailText}>💲 Price: ₹{d.UnitPrice}</Text>
            <Text style={styles.detailText}>🧾 Total: ₹{d.Total}</Text>
            <Text style={styles.detailText}>📘 Desc: {d.Description}</Text>
          </View>
        ))}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>

      {/* 🔽 Pull to Refresh */}
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#0118D8"]} />
        }
      >
        {loading ? (
          <ActivityIndicator size="large" color="#0118D8" style={{ marginTop: 20 }} />
        ) : requisitionList.length === 0 ? (
          <Text style={styles.noData}>😕 No Requisition Found</Text>
        ) : (
          requisitionList.map(renderRequisitionCard)
        )}
      </ScrollView>

      <TouchableOpacity
        onPress={() => navigation.navigate('NewRequisition')}
        style={styles.button}>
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

  noData: {
    textAlign: "center",
    marginTop: 30,
    fontSize: 18,
    color: "#888",
  },

  card: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },

  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },

  row: {
    fontSize: 14,
    color: "#555",
    marginBottom: 5,
  },

  value: {
    fontWeight: "600",
    color: "#222",
  },

  detailsBox: {
    marginTop: 10,
    padding: 10,
    backgroundColor: "#fafafa",
    borderRadius: 8,
  },

  detailsTitle: {
    fontWeight: "bold",
    marginBottom: 5,
    fontSize: 15,
  },

  detailRow: {
    marginBottom: 10,
  },

  detailText: {
    color: "#444",
  },

  button: {
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0118D8',
    marginTop: 10,
    marginBottom: 10,
    borderRadius: 10,
    elevation: 4,
  },

  buttonText: {
    fontWeight: 'bold',
    color: 'white',
    fontSize: 16,
  },
});

export default Requisition;
