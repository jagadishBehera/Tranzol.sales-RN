import {
  View,
  Text,
  ScrollView,
  Alert,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import React, {useState, useEffect} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import AntDesign from 'react-native-vector-icons/AntDesign';
import {Dropdown} from 'react-native-element-dropdown';
import {textcolor} from '../constants/color';

const NewUserTask = ({navigation}) => {
  const [Token, setToken] = useState('');

 useEffect(() => {
  const loadToken = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('Token');
      if (storedToken) {
        setToken(storedToken);
      } else {
        console.log("❌ No token found in storage");
      }
    } catch (e) {
      console.log("Error loading token:", e);
    }
  };

  loadToken();
}, []);


// 🔥 THIS WILL RUN ONLY WHEN TOKEN IS AVAILABLE
useEffect(() => {
  if (Token) {
    console.log("🔥 Token available, calling dropdown APIs...");
    fetchProcessId();
    fetchUsers();
    fetchGetStatus();
    fetchGetPriority();
  }
}, [Token]);


  const [Task, setTask] = useState('');
  const [ProcessId, setProcessId] = useState('');
  const [ProcessIdData, setProcessIdData] = useState([]);
  const [isProcessIdFocus, setIsProcessIdFocus] = useState(false);

  const [StartDate, setStartDate] = useState('Start Date');
  const [DueDate, setDueDate] = useState('Due Date');
  const [isStartDatePickerVisible, setStartDatePickerVisible] = useState(false);
  const [isEndDatePickerVisible, setEndDatePickerVisible] = useState(false);

  const [AssignedTo, setAssignedTo] = useState('');
  const [AssignedToData, setAssignedToData] = useState([]);
  const [isAssignedToFocus, setIsAssignedToFocus] = useState(false);

  const [Priority, setPriority] = useState(null);
  const [PriorityData, setPriorityData] = useState([]);
  const [isPriorityFocus, setIsPriorityFocus] = useState(false);

  const [Frequency, setFrequency] = useState(null);

  const [Status, setStatus] = useState(null);
  const [StatusData, setStatusData] = useState([]);
  const [isStatusFocus, setIsStatusFocus] = useState(false);

  const [Comments, setComments] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const showStartDatePicker = () => {
    setStartDatePickerVisible(true);
  };

  const hideStartDatePicker = () => {
    setStartDatePickerVisible(false);
  };

  const handleStartDateConfirm = date => {
    const formattedDate = date.toLocaleDateString('en-GB');
    setStartDate(formattedDate);
    hideStartDatePicker();
  };

  const showEndDatePicker = () => {
    setEndDatePickerVisible(true);
  };

  const hideEndDatePicker = () => {
    setEndDatePickerVisible(false);
  };

  const handleEndDateConfirm = date => {
    const formattedDate = date.toLocaleDateString('en-GB');
    setDueDate(formattedDate);
    hideEndDatePicker();
  };
  const DateFormat = inputDate => {
    const parts = inputDate.split('/');
    return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(
      2,
      '0',
    )}`;
  };
 
  const fetchProcessId = async () => {
    try {
      const response = await fetch(
        'https://hrptc.tranzol.com/MobileAppAPI/GetUserProcess',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${Token}`,
            'Content-Type': 'application/json',
          },
        },
      );

      const json = await response.json();
      // console.log("fetchProcessId data:", json);
      // Convert API response to dropdown-friendly format
      const mappedData =
        json?.result?.map(item => ({
          label: item.ProcessName,
          value: item.Id,
        })) || [];

      setProcessIdData(mappedData);
    } catch (error) {
      console.log('Error fetching fetchProcessId:', error);
    }
  };

  const fetchUsers = async () => {
  try {
    const response = await fetch(
      'https://hrptc.tranzol.com/api/UserTaskAllocation/GetUsers',
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${Token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    // Get raw response to debug
    const raw = await response.text();
    console.log("RAW USER API RESPONSE >>>", raw);

    // Check if response is empty
    if (!raw || raw.trim() === "") {
      console.log("❌ Empty response from GetUsers API");
      return;
    }

    // Parse JSON safely
    let json;
    try {
      json = JSON.parse(raw);
    } catch (e) {
      console.log("❌ Invalid JSON from GetUsers API:", e);
      console.log("Response Received:", raw);
      return;
    }

    // If API returns object with "data" key
    let userList = [];

    if (Array.isArray(json)) {
      userList = json;
    } else if (json?.data) {
      userList = json.data;
    } else if (json?.Result) {
      userList = json.Result;
    } else {
      console.log("⚠ Unexpected JSON structure:", json);
      return;
    }

    // Convert API response to dropdown-friendly format
    const mappedData = userList.map(item => ({
      label: item.Username,
      value: item.UserId,
    }));

   // console.log("Mapped Users:", mappedData);

    setAssignedToData(mappedData);

  } catch (error) {
    console.log('Error fetching assigned:', error);
  }
};


  const fetchGetStatus = async () => {
    try {
      const response = await fetch(
        'https://hrptc.tranzol.com/MobileAppAPI/GetStatus',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${Token}`,
            'Content-Type': 'application/json',
          },
        },
      );

      const json = await response.json();
      //console.log("fetchGetStatus data:", json);
      // Convert API response to dropdown-friendly format
      const mappedData = json.map(item => ({
        label: item.Value,
        value: item.Id,
      }));

      setStatusData(mappedData);
    } catch (error) {
      console.log('Error fetching fetchGetStatus:', error);
    }
  };

  const fetchGetPriority = async () => {
    try {
      const response = await fetch(
        'https://hrptc.tranzol.com/MobileAppAPI/GetPriority',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${Token}`,
            'Content-Type': 'application/json',
          },
        },
      );

      const json = await response.json();
      //console.log("GetPriority data:", json);
      // Convert API response to dropdown-friendly format
      const mappedData = json.map(item => ({
        label: item.Value,
        value: item.Id,
      }));

      setPriorityData(mappedData);
    } catch (error) {
      console.log('Error fetching GetPriority:', error);
    }
  };

  

  const PostUserTask = async () => {
     const EmployeeId = await AsyncStorage.getItem('newemployeeId');
    if (!Token) {
      Alert.alert(
        'Error',
        'Authentication token is missing. Please log in again.',
      );
      return;
    }
    // Validate required fields
    if (
      !ProcessId ||
      !StartDate ||
      !DueDate ||
      !AssignedTo ||
      !Priority ||
      !Status
    ) {
      Alert.alert('Please fill in all required fields.');
      return;
    }
    if (FromDate === 'Start Date' || ToDate === 'End Date') {
      Alert.alert('Please select date range');
      return;
    }

    if (!Comments) {
      Alert.alert('Please enter comments.');
      return;
    }
    try {
        console.log("PostUserTask button clicked");

      setIsLoading(true);
      const formattedFrom = DateFormat(StartDate);
      const formattedTo = DateFormat(DueDate);
      const payload = {
        EmployeeId: EmployeeId,
        Task: Task,
        ProcessId: ProcessId,
        StartDate: formattedFrom,
        DueDate: formattedTo,
        Assigned: AssignedTo,
        Priority: Priority,
        Frequency: Frequency,
        Status: Status,
        Comments: Comments,
      };
      const response = await fetch(
        'https://hrptc.tranzol.com/api/UserTaskAllocation/Create',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${Token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        },
      );
      const resText = await response.text();
      const cleanText = resText.trim();

      console.log('Server Text:', cleanText);

      // Detect success message from server
      if (response.ok && cleanText.toLowerCase().includes('success')) {
        Alert.alert('Success', cleanText);
      } else {
        Alert.alert('Failed', cleanText || 'Something went wrong');
      }
    } catch (error) {
      console.log('Error in PostUserTask:', error);
      Alert.alert('Error submitting task. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
    <ScrollView style={{flex: 1}}>
      <View style={styles.container}>
        <Text style={styles.label}>
          📅 Select Dates<Text style={styles.mandatorylabel}> *</Text>
        </Text>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginTop: 10,
            marginBottom: 10,
          }}>
          <TouchableOpacity style={styles.date} onPress={showStartDatePicker}>
            <AntDesign name="calendar" size={22} color={'gray'} />
            <Text style={styles.buttonText}>{StartDate}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.date} onPress={showEndDatePicker}>
            <AntDesign name="calendar" size={22} color={'gray'} />
            <Text style={styles.buttonText}>{DueDate}</Text>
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
        <Text style={styles.label}>
          🔄 Process <Text style={styles.mandatorylabel}> *</Text>
        </Text>
        <Dropdown
          style={styles.dropdown}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          itemTextStyle={{color: 'black'}}
          data={ProcessIdData}
          search
          maxHeight={450}
          labelField="label"
          valueField="value"
          placeholder={!isProcessIdFocus ? 'Select Process' : '...'}
          searchPlaceholder="Search..."
          value={ProcessId}
          onFocus={() => setIsProcessIdFocus(true)}
          onBlur={() => setIsProcessIdFocus(false)}
          onChange={item => {
            setProcessId(item.value);
            setIsProcessIdFocus(false);
          }}
        />
        <Text style={styles.label}>
          👤 Assigned To<Text style={styles.mandatorylabel}> *</Text>
        </Text>
        <Dropdown
          style={styles.dropdown}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          itemTextStyle={{color: 'black'}}
          data={AssignedToData}
          search
          maxHeight={450}
          labelField="label"
          valueField="value"
          placeholder={!isAssignedToFocus ? 'Select AssignedTo' : '...'}
          searchPlaceholder="Search..."
          value={AssignedTo}
          onFocus={() => setIsAssignedToFocus(true)}
          onBlur={() => setIsAssignedToFocus(false)}
          onChange={item => {
            setAssignedTo(item.value);
            setIsAssignedToFocus(false);
          }}
        />
        <Text style={styles.label}>
          🚨 Priority<Text style={styles.mandatorylabel}> *</Text>
        </Text>
        <Dropdown
          style={styles.dropdown}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          itemTextStyle={{color: 'black'}}
          data={PriorityData}
          search
          maxHeight={450}
          labelField="label"
          valueField="value"
          placeholder={!isPriorityFocus ? 'Select Priority' : '...'}
          searchPlaceholder="Search..."
          value={Priority}
          onFocus={() => setIsPriorityFocus(true)}
          onBlur={() => setIsPriorityFocus(false)}
          onChange={item => {
            setPriority(item.value);
            setIsPriorityFocus(false);
          }}
        />
        <Text style={styles.label}>
          📌 Status<Text style={styles.mandatorylabel}> *</Text>
        </Text>
        <Dropdown
          style={styles.dropdown}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          itemTextStyle={{color: 'black'}}
          data={StatusData}
          search
          maxHeight={450}
          labelField="label"
          valueField="value"
          placeholder={!isStatusFocus ? 'Select Status' : '...'}
          searchPlaceholder="Search..."
          value={Status}
          onFocus={() => setIsStatusFocus(true)}
          onBlur={() => setIsStatusFocus(false)}
          onChange={item => {
            setStatus(item.value);
            setIsStatusFocus(false);
          }}
        />

        <Text style={styles.label}>
          📝 Task<Text style={styles.mandatorylabel}> *</Text>
        </Text>

        <TextInput
          style={styles.input}
          value={Task}
          onChangeText={text => setTask(text)}
          placeholder="Task"
          placeholderTextColor={'gray'}
        />
        <Text style={styles.label}>
          🔁 Frequency<Text style={styles.mandatorylabel}> *</Text>
        </Text>

        <TextInput
          style={styles.input}
          value={Frequency}
          onChangeText={text => setFrequency(text)}
          placeholder="Frequency"
          placeholderTextColor={'gray'}
          keyboardType='numeric'
        />
        <Text style={styles.label}>
          💬 Comments<Text style={styles.mandatorylabel}> *</Text>
        </Text>

        <TextInput
          style={styles.comment}
          value={Comments}
          onChangeText={text => setComments(text)}
          placeholder="Comments"
          placeholderTextColor={'gray'}
          multiline
        />


      </View>
    </ScrollView>
         <TouchableOpacity style={styles.button} onPress={() => PostUserTask()}>
  {isLoading ? (
    <ActivityIndicator size="small" color="#ffffff" />
  ) : (
    <Text style={{ fontWeight: 'bold', color: 'white', paddingLeft: 10 }}>
      Submit Request
    </Text>
  )}
</TouchableOpacity>
</>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#e9e6eb',
    height: '100%',
  },
  label: {
    marginTop: 5,
    marginBottom: 6,
    fontSize: 17,
    fontWeight: '600',
    color: '#333',
    paddingLeft: 4,
    letterSpacing: 0.3,
  },
  mandatorylabel: {
    color: 'red',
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
    marginTop: -5,
    color: textcolor,
  },
  comment: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 10,
    height: 100,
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
    color: textcolor,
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
    marginTop: 10,
    marginBottom: 7,
  },
  placeholderStyle: {
    fontSize: 15,
    color: '#6c6f73',
  },
  selectedTextStyle: {
    fontSize: 15,
    color: 'black',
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
    flexDirection: 'row',
  },
  buttonText: {
    fontWeight: 'bold',
    color: textcolor,
    paddingLeft: 10,
  },
  txt: {
    marginBottom: 5,
    color: 'gray',
    fontWeight: '700',
    marginLeft: 6,
    fontSize: 12,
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
    paddingLeft: 10,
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

  dropdownInside: {
    height: 55,
    borderColor: '#b5b5b5',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: '#fafafa',
  },

  input: {
    height: 55,
    borderColor: '#b5b5b5',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    marginTop: 15,
    backgroundColor: '#fafafa',
    fontSize: 16,
    color: '#333',
  },

  placeholderStyle: {
    color: 'gray',
    fontSize: 16,
  },

  selectedTextStyle: {
    color: 'black',
    fontSize: 16,
  },
});
export default NewUserTask;
