import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import React, { useEffect, useState, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { textcolor } from "../constants/color";

const Travel = ({ navigation }) => {
  const [data, setData] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);

  // --------------------------
  // Fetch Travel API
  // --------------------------
  const fetchTravelRequests = async () => {
    try {
      setLoading(true);

      const token = await AsyncStorage.getItem("Token");
      const employeeId = await AsyncStorage.getItem("newemployeeId");

      if (!token || !employeeId) {
        console.log("Token or Employee ID missing");
        setLoading(false);
        return;
      }

      const url = `https://hrptc.tranzol.com/api/Travel/GetTravelRequest?employeeId=${employeeId}`;

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();
      //console.log("Travel Response:", result);

      setData(result || []);
    } catch (error) {
      console.log("Error fetching travel:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on first load
  useEffect(() => {
    fetchTravelRequests();
  }, []);

  // Pull to refresh
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchTravelRequests().then(() => setRefreshing(false));
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: "#f5f5f5" }}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
      

        {loading ? (
          <ActivityIndicator size="large" color="#0118D8" style={{ marginTop: 20 }} />
        ) : data.length === 0 ? (
          <Text style={styles.noData}>No travel requests found</Text>
        ) : (
          data.map((item) => (
            <View key={item.TravelRequestId} style={styles.card}>
  <Text style={styles.title}>
    🧳 #{item.TravelRequestId} - {item.VisitPlace}
  </Text>

  <Text style={styles.text}>
    📅 From: {item.FromDate.split("T")[0]}
  </Text>

  <Text style={styles.text}>
    📅 To: {item.ToDate.split("T")[0]}
  </Text>

  <Text style={styles.text}>
    🎯 Purpose: {item.VisitPurpose}
  </Text>

  <Text style={[styles.status, { color: item.RStatus === "Approved" ? "green" : "orange" }]}>
    📝 Status: {item.RStatus}
  </Text>

  <Text style={styles.amount}>
    💰 Approved Amount: ₹{item.ApprovedAmount}
  </Text>
</View>

          ))
        )}
      </ScrollView>

      {/* NEW TRAVEL BUTTON */}
      <TouchableOpacity
        onPress={() => navigation.navigate("NewTravel")}
        style={[
          styles.button,
          {
            shadowColor: "black",
            shadowOffset: { width: 1, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 3.84,
            elevation: 5,
          },
        ]}
      >
        <Text style={styles.buttonText}>+ New Travel</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    fontSize: 22,
    fontWeight: "bold",
    marginVertical: 15,
    textAlign: "center",
  },
  noData: {
    textAlign: "center",
    marginTop: 20,
    color: "gray",
    fontSize: 16,
  },
  card: {
    backgroundColor: "white",
    padding: 15,
    margin: 10,
    borderRadius: 10,
    elevation: 3,
  },
  title: {
    fontSize: 17,
    fontWeight: "bold",
    marginBottom: 5,
    color: "#333",
  },
  text: {
    fontSize: 14,
    marginTop: 2,
    color: "#555",
  },
  status: {
    fontSize: 14,
    marginTop: 5,
    fontWeight: "bold",
    color: "green",
  },
  amount: {
    fontSize: 15,
    marginTop: 5,
    fontWeight: "bold",
    color: textcolor,
  },
  button: {
    height: 55,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0118D8",
    margin: 20,
    borderRadius: 10,
  },
  buttonText: {
    fontWeight: "bold",
    color: "white",
    fontSize: 16,
  },
});

export default Travel;
