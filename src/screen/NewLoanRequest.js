import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Alert,
} from "react-native";
import React, { useState ,useEffect} from "react";
import { Dropdown } from "react-native-element-dropdown";
import DateTimePickerModal from "react-native-modal-datetime-picker";
 import AsyncStorage from "@react-native-async-storage/async-storage";
import { textcolor } from "../constants/color";


const NewLoanRequest = ({navigation}) => {
  const [loanTypeId, setLoanTypeId] = useState(null);
  const [employeeId, setEmployeeId] = useState(null);
 const [Token, setToken] = useState('');

  const getToken = async () => {
    try {
      const token = await AsyncStorage.getItem('Token');
      if (token) {
        setToken(token);
      }
    } catch (error) {
      console.log('Error getting token:', error);
    }
  };
  useEffect(() => {
    getToken();
  }, []);
// Load employeeId from AsyncStorage
React.useEffect(() => {
  const loadEmployeeId = async () => {
    try {
      const empId = await AsyncStorage.getItem("newemployeeId");
      if (empId) {
        setEmployeeId(empId);
      } else {
        Alert.alert("Error", "Employee ID not found. Please login again.");
      }
    } catch (err) {
      console.log("Failed to load employee ID:", err);
    }
  };

  loadEmployeeId();
}, []);

  const [recoveryDate, setRecoveryDate] = useState("");
  const [isDatePickerVisible, setDatePickerVisible] = useState(false);

  const [amount, setAmount] = useState("");
  const [installmentAmount, setInstallmentAmount] = useState("");
  const [guarantor1, setGuarantor1] = useState("");
  const [isFocus, setIsFocus] = useState(false);

  const [guarantor2, setGuarantor2] = useState("");
  const [isFocus2, setIsFocus2] = useState(false);

const [data, setData] = useState([]);

  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  const [loanTypes, setLoanTypes] = useState([]);
const [isLoanTypeFocus, setIsLoanTypeFocus] = useState(false);

   useEffect(() => {
      fetchLoanType();
      fetchEmployeeDetails();
    }, [Token]);
  
   const fetchLoanType = async () => {
  try {
    const response = await fetch(
      "https://hrptc.tranzol.com/api/LoanRequest/GetLoanType",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${Token}`,
          "Content-Type": "application/json",
        },
      }
    );

    const json = await response.json();
    console.log("loan type data:", json);

    // FIX: API returns direct array, not json.result
    const data = Array.isArray(json) ? json : [];

    const mappedData = data.map((item) => ({
      label: item.LoanType || "",
      value: item.LoanTypeId || "",
    }));

    setLoanTypes(mappedData);
  } catch (error) {
    console.log("Error fetching loan types", error);
  }
};

const fetchEmployeeDetails = async () => {
    const url = 'https://hrptc.tranzol.com/MobileAppAPI/Employees';
    try {
      const response = await fetch(url);
      if (response.ok) {
        const result = await response.json();
        //console.log('Fetched Data:', result); // Debugging
  
        if (result.result && Array.isArray(result.result)) {
          const formattedData = result.result.map(item => ({
            label: item.FirstName,
            value: String(item.EmployeeId), // Ensure it's a string
          }));
  
          setData(formattedData);
        } else {
          console.error('Invalid data format:', result.result);
        }
      } else {
        console.error('Failed to fetch employee details');
      }
    } catch (error) {
      console.error('Error fetching employee details:', error);
    }
  };
  // 📅 Show date picker
  const showDatePicker = () => setDatePickerVisible(true);
  const hideDatePicker = () => setDatePickerVisible(false);

  const handleConfirm = (date) => {
    const selected = date.toISOString().split("T")[0]; // YYYY-MM-DD
    setRecoveryDate(selected);
    hideDatePicker();
  };

  // ------------------------------
  //      Submit API
  // ------------------------------


const handleSubmit = async () => {
  if (
    !loanTypeId ||
    !recoveryDate ||
    !amount ||
    !installmentAmount ||
    !guarantor1 ||
    !guarantor2 ||
    !reason
  ) {
    Alert.alert("Error", "Please fill all fields");
    return;
  }

  if (!employeeId) {
    Alert.alert("Error", "Employee ID not found. Please login again.");
    return;
  }

  setLoading(true);

  const payload = {
    LoanTypeId: loanTypeId,
    EmployeeId: employeeId,
    RecoveryDate: recoveryDate,
    Amount: amount,
    InstallmentAmount: installmentAmount,
    Guarantor1: guarantor1,
    Guarantor2: guarantor2,
    Reason: reason,
  };

  try {
    const token = await AsyncStorage.getItem("Token");

    if (!token) {
      Alert.alert("Error", "No access token found. Please login again.");
      setLoading(false);
      return;
    }

    const response = await fetch(
      "https://hrptc.tranzol.com/api/LoanRequest/Create",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      }
    );

   const result = await response.text();
   const cleanResult = result.trim();
   
   // Check if cleanResult is a valid number AND response is OK
   const isNumber = !isNaN(cleanResult) && cleanResult !== "";
   
   if (response.ok && isNumber) {
     Alert.alert("Success", cleanResult);
     navigation.goBack();
   } else {
     Alert.alert("Error", cleanResult);
   }
  } catch (error) {
    console.log(error);
    Alert.alert("Error", "Failed to submit loan");
  } finally {
    setLoading(false);
  }
};
 
  




  return (
    <ScrollView contentContainerStyle={styles.container}>

      {/* Loan Type */}
      <Text style={styles.label}>🏦 Loan Type <Text style={styles.mandatorylabel}> *</Text></Text>
      <Dropdown
       placeholderStyle={styles.placeholderStyle}
        selectedTextStyle={styles.selectedTextStyle}
        itemTextStyle={{ color: 'black' }}
        style={styles.dropdown}
        data={loanTypes}
         search
        maxHeight={450}
        labelField="label"
        valueField="value"
        placeholder={!isLoanTypeFocus ? "Select Loan Type" : '. . . . . '}
        value={loanTypeId}
        onFocus={() => setIsLoanTypeFocus(true)}
        onBlur={() => setIsLoanTypeFocus(false)}
        onChange={(item) => {
          setLoanTypeId(item.value);
          setIsLoanTypeFocus(false);
        }
        }
      />

      {/* Recovery Date Picker */}
      <Text style={styles.label}>
📅 Recovery Date <Text style={styles.mandatorylabel}> *</Text>
</Text>

      <TouchableOpacity style={styles.datePicker} onPress={showDatePicker}>
        <Text style={styles.dateText}>
          {recoveryDate ? `📅 ${recoveryDate}` : "Select Date"}
        </Text>
      </TouchableOpacity>

      <DateTimePickerModal
        isVisible={isDatePickerVisible}
        mode="date"
        onConfirm={handleConfirm}
        onCancel={hideDatePicker}
      />

      {/* Amount */}
      <Text style={styles.label}>
💰 Amount <Text style={styles.mandatorylabel}> *</Text>
</Text>
      <TextInput
        placeholder="5000"
        style={styles.input}
        value={amount}
        keyboardType="numeric"
        onChangeText={setAmount}
      />

      {/* Installment */}
      <Text style={styles.label}>
💳 Installment Amount <Text style={styles.mandatorylabel}> *</Text>
 </Text>
      <TextInput
        placeholder="1000"
        style={styles.input}
        value={installmentAmount}
        keyboardType="numeric"
        onChangeText={setInstallmentAmount}
      />

      {/* Guarantor 1 */}
      <Text style={styles.label}>🧑‍💼 Guarantor 1 <Text style={styles.mandatorylabel}> *</Text></Text>
     <Dropdown
       style={styles.dropdown}
       placeholderStyle={styles.placeholderStyle}
       selectedTextStyle={styles.selectedTextStyle}
       itemTextStyle={{ color: 'black' }}
       data={data}
       search
       maxHeight={450}
       labelField="label"
       valueField="value"
       placeholder={!isFocus ? 'Select Guarantor 2' : '...'}
       searchPlaceholder="Search..."
       value={guarantor1} // Must match one of the values in data
       onFocus={() => setIsFocus(true)}
       onBlur={() => setIsFocus(false)}
       onChange={item => {
        // console.log('Selected Item:', item); // Debugging
         setGuarantor1(item.value); // Ensure this matches the value field
         setIsFocus(false);
       }}
     />

      <Text style={styles.label}>

🧑‍⚖️ Guarantor 2 <Text style={styles.mandatorylabel}> *</Text></Text>
     <Dropdown
       style={styles.dropdown}
       placeholderStyle={styles.placeholderStyle}
       selectedTextStyle={styles.selectedTextStyle}
       itemTextStyle={{ color: 'black' }}
       data={data}
       search
       maxHeight={450}
       labelField="label"
       valueField="value"
       placeholder={!isFocus2 ? 'Select Guarantor 2' : '...'}
       searchPlaceholder="Search..."
       value={guarantor2} // Must match one of the values in data
       onFocus={() => setIsFocus2(true)}
       onBlur={() => setIsFocus2(false)}
       onChange={item => {
        // console.log('Selected Item:', item); // Debugging
         setGuarantor2(item.value); // Ensure this matches the value field
         setIsFocus2(false);
       }}
     />

      {/* Reason */}
      <Text style={styles.label}>📝 Reason <Text style={styles.mandatorylabel}> *</Text></Text>
      <TextInput
        placeholder="Due to sickness"
        style={[styles.input, { height: 90 }]}
        multiline
        value={reason}
        onChangeText={setReason}
      />

      {/* Submit Button */}
      <TouchableOpacity
        style={styles.button}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>📤 Submit Loan Request</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#f7f7f7",
  },
  header: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
    color: "#333",
  },
  label: {
    fontSize: 15,
    marginTop: 10,
    fontWeight: "600",
    color: "#444",
  },
   mandatorylabel: {
    color: 'red',
  },
  input: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    marginTop: 5,
    borderWidth: 1,
    borderColor: "#ddd",
    color: textcolor
  },
  dropdown: {
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 10,
    marginTop: 5,
    borderWidth: 1,
    borderColor: "#ddd",
    height: 50,
    justifyContent: "center",
  },
   placeholderStyle: {
    fontSize: 15,
    color: '#6c6f73'
  },
  selectedTextStyle: {
    fontSize: 15,
    color: 'black'
  },
  datePicker: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    marginTop: 5,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  dateText: {
    fontSize: 15,
    color: "#444",
  },
  button: {
    backgroundColor: "#0118D8",
    padding: 15,
    marginTop: 25,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
});

export default NewLoanRequest;
