import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet, TouchableOpacity,ActivityIndicator,
   Dimensions, Alert, Modal } from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import AntDesign from 'react-native-vector-icons/AntDesign';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Dropdown } from 'react-native-element-dropdown';
import Loading from '../component/Loading';
import { textcolor } from '../constants/color';



const NewTravel = ({navigation}) => {

  const [startDate, setStartDate] = useState('Start Date');
  const [endDate, setEndDate] = useState('End Date');
  const [isStartDatePickerVisible, setStartDatePickerVisible] = useState(false);
  const [isEndDatePickerVisible, setEndDatePickerVisible] = useState(false);
  const [VisitPlace, setVisitPlace] = useState('');
  const [VisitPurpose,setVisitPurpose]=useState('')
const[FromDate,setFromDate]=useState('Start Date');
    const[ToDate,setToDate]=useState('End Date');
    const [EmployeeId, setEmployeeId] = useState('');
const [LeaveTypeId,setLeaveTypeId]=useState('')
const [leaveType, setLeaveType] = useState(null);
  const [isFocus, setIsFocus] = useState(false);
const [isloading,setIsloading]=useState(false);

const [AdvanceTypeId, setAdvanceTypeId] = useState(null);
const [advanceTypeData, setAdvanceTypeData] = useState([]);
const [isAdvanceTypeFocus, setIsAdvanceTypeFocus] = useState(false);

const [TravelTypes, setTravelTypes] = useState([]);  
const [modalVisible, setModalVisible] = useState(false);
const [selectedAdvanceType, setSelectedAdvanceType] = useState(null);
const [amount, setAmount] = useState("");
  const [Token, setToken]=useState('');

const getToken = async () => {
  try {
    const token = await AsyncStorage.getItem('Token');
    if (token) {
      setToken(token);
    }
  } catch (error) {
    console.log("Error getting token:", error);
  }
};

  useEffect(() => {
    const getEmployeeDetails = async () => {
      try {
        const id = await AsyncStorage.getItem('newemployeeId');
        if (id !== null) {
          setEmployeeId(id);
          console.log('id',id)
        }
      } catch (error) {
        console.error('Error retrieving EmployeeId:', error);
      }
    };
    getEmployeeDetails();
    getToken();
  }, []);


  const showStartDatePicker = () => {
    setStartDatePickerVisible(true);
  };

  const hideStartDatePicker = () => {
    setStartDatePickerVisible(false);
  };

  const handleStartDateConfirm = (date) => {
    const formattedDate = date.toLocaleDateString('en-GB');
    setFromDate(formattedDate);
    hideStartDatePicker();
  };

  const showEndDatePicker = () => {
    setEndDatePickerVisible(true);
  };

  const hideEndDatePicker = () => {
    setEndDatePickerVisible(false);
  };

  const handleEndDateConfirm = (date) => {
    const formattedDate = date.toLocaleDateString('en-GB');
    setToDate(formattedDate);
    hideEndDatePicker();
  };
  const DateFormat = (inputDate) => {
  const parts = inputDate.split('/');
  return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
};


  


 useEffect(() => {
    fetchAdvaceType();
    
  }, [Token]);

   const fetchAdvaceType = async () => {
   
    try {
         const response = await fetch("https://hrptc.tranzol.com/MobileAppAPI/GetAdvanceTypeList", {
        method: "GET",
        headers: {
         
          "Content-Type": "application/json"
        }
      });
  
      const json = await response.json();
 // console.log("Advance Type:", json);
  const result = json.result || [];
      // Convert API response to dropdown-friendly format
      const mappedData = result.map(item => ({
        label: item.AdvanceType,
        value: item.Id,
      }));
  
      setAdvanceTypeData(mappedData);
    } catch (error) {
      console.log("Error fetching department")
    }
  };
  const handleSubmit = async () => {

  if (!EmployeeId || !VisitPlace || !ToDate || !FromDate || !VisitPurpose) {
    Alert.alert("Error", "Please fill all fields");
    return;
  }
  if (TravelTypes.length === 0) {
    Alert.alert("Error", "Please add at least one advance type");
    return;
  }
  if(!Token){
    Alert.alert("Error", "Authentication token is missing. Please log in again.");
    return;
  }

  const formattedFrom = DateFormat(FromDate);
  const formattedTo = DateFormat(ToDate);

  const payload = {
    TravelRequest: {
      EmployeeId: EmployeeId,
      VisitPurpose: VisitPurpose,
      VisitPlace: VisitPlace,
      FromDate: formattedFrom,
      ToDate: formattedTo
    },
    TravelTypes: TravelTypes
  };

  setIsloading(true);

  try {
    const response = await fetch("https://hrptc.tranzol.com/api/Travel/Create", {
      method: "POST",
      headers: { 
        Authorization: `Bearer ${Token}`,
        "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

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


  } catch (err) {
    Alert.alert("Error", "Something went wrong");
  } finally {
    setIsloading(false);
  }
};

  return (
    <ScrollView style={{ backgroundColor: '#e9e6eb'}}>
      <View style={styles.container}>
        <View style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginTop: 20
        }}>
          <TouchableOpacity style={styles.date} onPress={showStartDatePicker}>
            <AntDesign name="calendar" size={22} color={'gray'} />
            <Text style={styles.buttonText}>{FromDate}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.date} onPress={showEndDatePicker}>
            <AntDesign name="calendar" size={22} color={'gray'} />
            <Text style={styles.buttonText}>{ToDate}</Text>
          </TouchableOpacity>
        </View>

        <DateTimePickerModal
          isVisible={isStartDatePickerVisible}
          mode="date"
          onConfirm={handleStartDateConfirm}
          onCancel={hideStartDatePicker}
        />

        <DateTimePickerModal
          isVisible={isEndDatePickerVisible}
          mode="date"
          onConfirm={handleEndDateConfirm}
          onCancel={hideEndDatePicker}
        />

       


        
          <TextInput
          style={[styles.input, { marginTop: 20 }]}
          value={VisitPurpose}
          onChangeText={(text) => setVisitPurpose(text)}
          placeholder="Visit Purpose"
          placeholderTextColor={'gray'}
          
        />
    <TextInput
          style={[styles.input, { marginTop: 20 }]}
          value={VisitPlace}
          onChangeText={(text) => setVisitPlace(text)}
          placeholder="Visit Palace"
          placeholderTextColor={'gray'}
          multiline
        />
<TouchableOpacity
  style={styles.button}
  onPress={() => setModalVisible(true)}
>
  <Text style={styles.btntext}>
    ➕ Select Advance Type 
  </Text>
</TouchableOpacity>

<Modal visible={modalVisible} transparent animationType="slide">
  <View style={styles.modalContainer}>
    <View style={styles.modalBox}>

      <Text style={styles.modalTitle}>📝 Add Advance Type</Text>

      <Dropdown
        style={styles.dropdownInside}
        placeholderStyle={styles.placeholderStyle}
        selectedTextStyle={styles.selectedTextStyle}
        itemTextStyle={{ color: 'black' }}
        data={advanceTypeData}
        search
        maxHeight={450}
        labelField="label"
        valueField="value"
        placeholder="Select Advance Type"
        searchPlaceholder="Search..."
        value={AdvanceTypeId}
        onChange={item => {
          setSelectedAdvanceType(item.label);
          setAdvanceTypeId(item.value)
        }}
      />

      <TextInput
        style={styles.input}
        placeholder="Enter Amount 💰"
        placeholderTextColor="gray"
        keyboardType="numeric"
        value={amount}
        onChangeText={setAmount}
      />

      <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 20 }}>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            if (!selectedAdvanceType || !amount) {
              Alert.alert("Error", "Please select type & amount");
              return;
            }

            setTravelTypes([...TravelTypes, {
              AdvanceTypeId: AdvanceTypeId,
              Amount: Number(amount),
              selectedAdvanceType
            }]);
setAdvanceTypeId(null);
            setSelectedAdvanceType(null);
            setAmount("");
            setModalVisible(false);
          }}
        >
          <Text style={styles.addButtonText}>Save</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: "gray" }]}
          onPress={() => setModalVisible(false)}
        >
          <Text style={styles.addButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>

    </View>
  </View>
</Modal>
{TravelTypes.length > 0 && (
  <View style={{ marginTop: 20 }}>
    <Text style={{ fontWeight: "bold", fontSize: 16 }}>Selected Advances</Text>

    {TravelTypes.map((item, index) => (
      <View
        key={index}
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          backgroundColor: "#fff",
          padding: 12,
          marginTop: 10,
          borderRadius: 8
        }}
      >
        <Text style={styles.modalitem}>🧾 Type: {item.selectedAdvanceType} — 💰 ₹{item.Amount}</Text>

        <TouchableOpacity
          onPress={() => {
            const updated = TravelTypes.filter((_, i) => i !== index);
            setTravelTypes(updated);
          }}
        >
          <Text style={{ color: "red", fontSize: 18 }}>🗑️</Text>
        </TouchableOpacity>
      </View>
    ))}
  </View>
)}
        <TouchableOpacity style={styles.button} 
        onPress={handleSubmit}
        disabled={isloading}
        >
          { isloading ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
          <Text style={styles.btntext}>Submit Request</Text>
            )}
        </TouchableOpacity>
      </View>
    
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#e9e6eb',
    height:'100%'
  },
  input: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 10,
    // height:100,
    fontSize: 16,
    shadowColor: 'black',
    shadowOffset: {
      width: 1,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    // marginTop: 20,

  },
  dropdown: {
    height: 50,
    width: '100%',
    borderRadius: 8,
    paddingHorizontal: 10,
    alignSelf: 'center',
    backgroundColor: 'white',
    shadowColor: 'black',
    shadowOffset: {
      width: 1,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    marginTop: 20,

  },
  placeholderStyle: {
    fontSize: 15,
    color: '#6c6f73'
  },
  selectedTextStyle: {
    fontSize: 15,
    color: 'black'
  },

  date: {
    height: 50,
    width: '48%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    borderRadius: 8,
    shadowColor: 'black',
    shadowOffset: {
      width: 1,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    backgroundColor: 'white',
    flexDirection: 'row'
  },
  buttonText: {
    fontWeight: 'bold',
    color: 'gray',
    paddingLeft: 10
  },
  txt: {
    marginBottom: 5,
    color: 'gray',
    fontWeight: '700',
    marginLeft: 6,
    fontSize: 12
  },
  button: {
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0118D8',
    marginTop: 20,
    borderRadius: 8,
    shadowColor: 'black',
    shadowOffset: {
      width: 1,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  btntext: {
            fontWeight: 'bold',
            color: 'white',
            paddingLeft: 10
          },
  inputContainer: {
    height: 50,
    width: '100%',
    backgroundColor: 'white',
    flexDirection: 'row',
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
    alignSelf: 'center',
    shadowColor: 'black',
    shadowOffset: {
      width: 1,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    
  },
    modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalBox: {
    width: "88%",
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 20,
    elevation: 10,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
    textAlign: "center",
    marginBottom: 15,
  },

  dropdownInside: {
    height: 55,
    borderColor: "#b5b5b5",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: "#fafafa",
  },

  input: {
    height: 55,
    borderColor: "#b5b5b5",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    marginTop: 15,
    backgroundColor: "#fafafa",
    fontSize: 16,
    color: "#333",
  },

  addButton: {
    flex: 1,
    backgroundColor: "#4CAF50",
    paddingVertical: 12,
    marginHorizontal: 5,
    borderRadius: 10,
    alignItems: "center",
  },

  addButtonText: {
    color: "white",
    fontWeight: "700",
    fontSize: 15,
  },

  placeholderStyle: {
    color: "gray",
    fontSize: 16,
  },

  selectedTextStyle: {
    color: "black",
    fontSize: 16,
  },
  modalitem:{
    color :textcolor
  }
});

export default NewTravel;
