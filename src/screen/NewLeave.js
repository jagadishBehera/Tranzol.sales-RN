import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import AntDesign from 'react-native-vector-icons/AntDesign';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Dropdown} from 'react-native-element-dropdown';
import Loading from '../component/Loading';

const NewLeave = ({navigation}) => {
  const [FromDate, setFromDate] = useState('Start Date');
  const [ToDate, setToDate] = useState('End Date');
  const [isStartDatePickerVisible, setStartDatePickerVisible] = useState(false);
  const [isEndDatePickerVisible, setEndDatePickerVisible] = useState(false);

  const [Reason, setReason] = useState('');
  const [TotalDay, setTotalDay] = useState('');
  const [EmployeeId, setEmployeeId] = useState('');
  const [LeaveTypeId, setLeaveTypeId] = useState('');
  const [leaveType, setLeaveType] = useState(null);
  const [fromLeaveDuration, setFromLeaveDuration] = useState(null);
  const [toLeaveDuration, setToLeaveDuration] = useState(null);
  const [isFocus, setIsFocus] = useState(false);
  const [isloading, setIsloading] = useState(false);
  const [leaveTypeData, setLeaveTypeData] = useState([]);
  const [leaveDurationOptions, setLeaveDurationOptions] = useState([]);
  const [EmployeeCode, setEmployeeCode] = useState('');

  // Dropdown data
  // const leaveTypeData = [
  //   { label: 'Causal Leave', value: '1' },
  //   { label: 'Sick Leave', value: '2' },
  //   { label: 'Earned Leave', value: '3' },
  //   { label: 'Maternity Leave', value: '4' },
  //   { label: 'Paternity Leave', value: '5' },
  //   { label: 'Marriage Leave', value: '6' },
  //   { label: 'Compensatory Leave', value: '7' },
  //   { label: 'Leave Without Pay', value: '8' },
  //   { label: 'On Duty', value: '10' },
  //   { label: 'Festival Leave', value: '11' },
  // ];

  // const leaveDurationOptions = [
  //   {label: 'Full Day', value: 'Full'},
  //   {label: 'Half Day', value: 'Half'},
  // ];

  useEffect(() => {
    const getLeaveTypes = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        const response = await fetch(
          'https://sales.tranzol.com/api/HR/LeaveType/GetDropdown',
          {
            method: 'GET',
            headers: {
              Authorization: token,
              'Content-Type': 'application/json',
            },
          },
        );

        const data = await response.json();
        console.log('Leave type API response:', data);

        const formattedData =
          data.leaveType?.map(item => ({
            label: item.LeaveType,
            value: item.Id.toString(),
          })) || [];

        setLeaveTypeData(formattedData);
      } catch (error) {
        console.error('Fetch leave types error:', error);
      }
    };

    const getLeaveDurations = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        const response = await fetch(
          'https://sales.tranzol.com/api/HR/LeaveFor/GetDropdown',
          {
            method: 'GET',
            headers: {
              Authorization: token,
              'Content-Type': 'application/json',
            },
          },
        );

        const data = await response.json();
        console.log('Leave duration API response:', data);

        const formattedData =
          data.leaveFor?.map(item => ({
            label: item.LeaveFor,
            value: item.Id,
          })) || [];

        setLeaveDurationOptions(formattedData);
      } catch (error) {
        console.error('Fetch leave durations error:', error);
      }
    };

    getLeaveTypes();
    getLeaveDurations();
  }, []);

  useEffect(() => {
    const getEmployeeDetails = async () => {
      try {
        const code = await AsyncStorage.getItem('username');
        if (code) setEmployeeCode(code);
      } catch (error) {
        console.log(error);
      }
    };
    getEmployeeDetails();
  }, []);

  const handleStartDateConfirm = date => {
    const formattedDate = date.toLocaleDateString('en-GB');
    setFromDate(formattedDate);
    setStartDatePickerVisible(false);

    if (ToDate !== 'End Date') calculateTotalDays(formattedDate, ToDate);
  };

  const handleEndDateConfirm = date => {
    const formattedDate = date.toLocaleDateString('en-GB');
    setToDate(formattedDate);
    setEndDatePickerVisible(false);

    if (FromDate !== 'Start Date') calculateTotalDays(FromDate, formattedDate);
  };

  const calculateTotalDays = (start, end) => {
    const startDate = new Date(start.split('/').reverse().join('/'));
    const endDate = new Date(end.split('/').reverse().join('/'));
    let diffDays = (endDate - startDate) / (1000 * 3600 * 24) + 1; // inclusive

    if (fromLeaveDuration === 'Half') diffDays -= 0.5;
    if (toLeaveDuration === 'Half') diffDays -= 0.5;

    if (diffDays < 0) diffDays = 0;
    setTotalDay(diffDays.toString());
  };

  const handleSubmit = async () => {
    if (
      !LeaveTypeId ||
      !EmployeeCode ||
      !Reason ||
      FromDate === 'Start Date' ||
      ToDate === 'End Date' ||
      !fromLeaveDuration ||
      !toLeaveDuration
    ) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    setIsloading(true);

    try {
      const token = await AsyncStorage.getItem('token');

      const payload = {
        EmployeeCode,
        LeaveTypeId: Number(LeaveTypeId),
        LeaveForId: fromLeaveDuration,
        LeaveInId: toLeaveDuration,
        FromDate: FromDate.split('/').reverse().join('-'),
        ToDate: ToDate.split('/').reverse().join('-'),
        Reason,
      };

      const response = await fetch(
        'https://sales.tranzol.com/api/HR/Leave/CreateById',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: token,
          },
          body: JSON.stringify(payload),
        },
      );

      const result = await response.json();
      console.log('Leave API response:', result);

      if (response.ok) {
        Alert.alert('Success', 'Leave request submitted');
        navigation.goBack();
      } else {
        Alert.alert('Error', result?.message || 'Something went wrong');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Something went wrong');
    } finally {
      setIsloading(false);
    }
  };

  return (
    <>
      {isloading ? (
        <Loading />
      ) : (
        <ScrollView style={{backgroundColor: '#e9e6eb'}}>
          <View style={styles.container}>
            {/* Leave Type */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Leave Type</Text>
              <Dropdown
                style={styles.dropdown}
                data={leaveTypeData}
                labelField="label"
                valueField="value"
                placeholder={!isFocus ? 'Select Leave Type' : '...'}
                value={leaveType}
                onFocus={() => setIsFocus(true)}
                onBlur={() => setIsFocus(false)}
                onChange={item => {
                  setLeaveType(item.value);
                  setLeaveTypeId(item.value);
                  setIsFocus(false);
                }}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                itemTextStyle={styles.itemTextStyle}
                containerStyle={styles.dropdownContainer}
              />
            </View>

            {/* Leave Duration */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Leave Duration</Text>
              <View style={styles.row}>
                {/* From Date */}
                <View style={{width: '48%'}}>
                  <TouchableOpacity
                    style={styles.date}
                    onPress={() => setStartDatePickerVisible(true)}>
                    <AntDesign name="calendar" size={20} color="gray" />
                    <Text style={styles.buttonText}>{FromDate}</Text>
                  </TouchableOpacity>

                  <Dropdown
                    style={[styles.dropdown, {marginTop: 10}]}
                    data={leaveDurationOptions}
                    labelField="label"
                    valueField="value"
                    placeholder="Half/Full"
                    value={fromLeaveDuration}
                    onFocus={() => setIsFocus(true)}
                    onBlur={() => setIsFocus(false)}
                    onChange={item => {
                      setFromLeaveDuration(item.value);
                      setIsFocus(false);
                      if (ToDate !== 'End Date')
                        calculateTotalDays(FromDate, ToDate);
                    }}
                    placeholderStyle={styles.placeholderStyle}
                    selectedTextStyle={styles.selectedTextStyle}
                    itemTextStyle={styles.itemTextStyle}
                    containerStyle={styles.dropdownContainer}
                  />
                </View>

                {/* To Date */}
                <View style={{width: '48%'}}>
                  <TouchableOpacity
                    style={styles.date}
                    onPress={() => setEndDatePickerVisible(true)}>
                    <AntDesign name="calendar" size={20} color="gray" />
                    <Text style={styles.buttonText}>{ToDate}</Text>
                  </TouchableOpacity>

                  <Dropdown
                    style={[styles.dropdown, {marginTop: 10}]}
                    data={leaveDurationOptions}
                    labelField="label"
                    valueField="value"
                    placeholder="Half/Full"
                    value={toLeaveDuration}
                    onFocus={() => setIsFocus(true)}
                    onBlur={() => setIsFocus(false)}
                    onChange={item => {
                      setToLeaveDuration(item.value);
                      setIsFocus(false);
                      if (FromDate !== 'Start Date')
                        calculateTotalDays(FromDate, ToDate);
                    }}
                    placeholderStyle={styles.placeholderStyle}
                    selectedTextStyle={styles.selectedTextStyle}
                    itemTextStyle={styles.itemTextStyle}
                    containerStyle={styles.dropdownContainer}
                  />
                </View>
              </View>
            </View>

            {/* Details */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Leave Details</Text>

              <TextInput
                style={styles.input}
                value={TotalDay}
                placeholder="Total Days"
                placeholderTextColor="#9E9E9E"
                editable={false} // auto-calculated
              />

              <TextInput
                style={[styles.input, {height: 100, marginTop: 15}]}
                value={Reason}
                onChangeText={setReason}
                placeholder="Enter reason"
                placeholderTextColor="#9E9E9E"
                multiline
              />
            </View>

            <TouchableOpacity style={styles.button} onPress={handleSubmit}>
              <Text style={styles.buttonLabel}>Submit Request</Text>
            </TouchableOpacity>
          </View>

          {/* Date Pickers */}
          <DateTimePickerModal
            isVisible={isStartDatePickerVisible}
            mode="date"
            onConfirm={handleStartDateConfirm}
            onCancel={() => setStartDatePickerVisible(false)}
          />

          <DateTimePickerModal
            isVisible={isEndDatePickerVisible}
            mode="date"
            onConfirm={handleEndDateConfirm}
            onCancel={() => setEndDatePickerVisible(false)}
          />
        </ScrollView>
      )}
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
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    color: '#000000',
    shadowColor: 'black',
    shadowOffset: {width: 1, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  dropdown: {
    height: 50,
    width: '100%',
    borderRadius: 8,
    paddingHorizontal: 10,
    alignSelf: 'center',
    backgroundColor: 'white',
    shadowColor: 'black',
    shadowOffset: {width: 1, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  placeholderStyle: {
    fontSize: 15,
    color: '#6c6f73',
  },
  selectedTextStyle: {
    fontSize: 15,
    color: 'black',
  },
  itemTextStyle: {
    fontSize: 15,
    color: 'black',
  },
  dropdownContainer: {
    backgroundColor: 'white',
  },
  date: {
    height: 50,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    borderRadius: 8,
    shadowColor: 'black',
    shadowOffset: {width: 1, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    flexDirection: 'row',
  },
  buttonText: {
    fontWeight: 'bold',
    color: 'gray',
    paddingLeft: 10,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#555',
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0118D8',
    marginTop: 20,
    borderRadius: 8,
    shadowColor: 'black',
    shadowOffset: {width: 1, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  buttonLabel: {
    fontWeight: 'bold',
    color: 'white',
    fontSize: 16,
  },
});

export default NewLeave;
