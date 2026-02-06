import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text,
  TouchableOpacity, 
  StyleSheet, 
  ScrollView, 
  ActivityIndicator,
  RefreshControl 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Loan = ({ navigation }) => {

  const [loanList, setLoanList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // 🔹 Get Token & Employee ID from AsyncStorage
  const getTokenAndEmployee = async () => {
    try {
      const token = await AsyncStorage.getItem("Token");
      const empId = await AsyncStorage.getItem("newemployeeId");
      return { token, empId };
    } catch (error) {
      console.log("Error reading storage:", error);
      return { token: null, empId: null };
    }
  };

  // 🔹 Fetch Loan List
  const fetchLoanData = async (isRefresh = false) => {
    if (!isRefresh) setLoading(true);
    else setRefreshing(true);

    const { token, empId } = await getTokenAndEmployee();

    if (!token || !empId) {
      alert("Token or Employee ID missing");
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      const url = `https://hrptc.tranzol.com/api/LoanRequest/GetAllLoan?employeeId=${empId}`;

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const json = await response.json();
     // console.log("Loan API:", json);

      const result = json?.data?.Result || [];
      setLoanList(result);

    } catch (error) {
      console.log("Loan fetch error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLoanData();
  }, []);

  // 🔹 Render Single Loan Card
  const renderLoanCard = (item, index) => (
    <View key={index} style={styles.card}>
      <Text style={styles.title}>{item.LoanType}</Text>

    <Text style={styles.row}>
  <Text style={styles.label}>👨‍💼 Employee:</Text> {item.EmployeeName}
</Text>

<Text style={styles.row}>
  <Text style={styles.label}>📝 Reason:</Text> {item.Reason}
</Text>

<Text style={styles.row}>
  <Text style={styles.label}>📌 Status:</Text> {item.ApproveStatus}
</Text>

<Text style={styles.row}>
  <Text style={styles.label}>📅 Request Date:</Text> {item.RequestDate}
</Text>

<Text style={styles.row}>
  <Text style={styles.label}>💰 Amount:</Text> ₹{item.Amount}
</Text>

<Text style={styles.row}>
  <Text style={styles.label}>✅ Approved Amount:</Text> ₹{item.ApproveAmount}
</Text>

<Text style={styles.row}>
  <Text style={styles.label}>📉 Installment:</Text> ₹{item.InstallmentAmount}
</Text>

<Text style={styles.row}>
  <Text style={styles.label}>⏳ Recovery Date:</Text> {item.RecoveryDate}
</Text>

    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      
      {/* ScrollView with Pull-to-Refresh */}
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchLoanData(true)}
            colors={['#0118D8']}
          />
        }
      >
        {loading && !refreshing ? (
          <ActivityIndicator size="large" color="#0118D8" style={{ marginTop: 20 }} />
        ) : loanList.length === 0 ? (
          <Text style={styles.noData}>No Loan Requests Found</Text>
        ) : (
          loanList.map(renderLoanCard)
        )}
      </ScrollView>

      {/* New Loan Button */}
      <TouchableOpacity
        onPress={() => navigation.navigate("NewLoan")}
        style={[styles.button, styles.shadow]}
      >
        <Text style={styles.buttonText}>Request New Loan</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    margin: 12,
    padding: 15,
    borderRadius: 12,
    elevation: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0118D8",
    marginBottom: 8,
  },

  row: {
  fontSize: 15,
  color: "#333",
  marginBottom: 4,
},

label: {
  fontWeight: "bold",
  color: "#000",
},

  noData: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 16,
    color: "gray",
  },
  button: {
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0118D8",
    marginHorizontal: 12,
    marginBottom: 15,
    borderRadius: 10,
  },
  buttonText: {
    fontWeight: "bold",
    color: "white",
    fontSize: 16,
  },
  shadow: {
    shadowColor: "black",
    shadowOffset: { width: 1, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 6,
  },
});

export default Loan;
