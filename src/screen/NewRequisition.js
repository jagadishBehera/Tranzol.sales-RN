import {
  View,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
  TextInput,
  ScrollView,
  LogBox,
  ActivityIndicator,
} from 'react-native';
import React, {useState, useEffect} from 'react';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import AntDesign from 'react-native-vector-icons/AntDesign';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Dropdown} from 'react-native-element-dropdown';
import {textcolor} from '../constants/color';
import CustomFilePicker from '../component/CustomFilePicker';
LogBox.ignoreAllLogs();
import RNFetchBlob from 'rn-fetch-blob';

const NewRequisition = ({navigation, route}) => {
  const [EmployeeId, setEmployeeId] = useState('');
  const [isStartDatePickerVisible, setStartDatePickerVisible] = useState(false);
  const [BranchId, setBranchId] = useState(null);
  const [BranchData, setBranchData] = useState([]);
  const [isBranchFocus, setIsBranchFocus] = useState(false);

  const [DesignationId, setDesignationId] = useState(null);
  const [DesignationData, setDesignationData] = useState([]);
  const [isFocus, setIsFocus] = useState(false);

  const [DepartmentId, setDepartmentId] = useState(null);
  const [DepartmentData, setDepartmentData] = useState([]);
  const [isDepartmentFocus, setIsDepartmentFocus] = useState(false);

  const [PhoneNo, setPhoneNo] = useState('');
  const [RequirementReason, setRequirementReason] = useState('');
  const [Remarks, setRemarks] = useState('');
  const [RequisitionDate, setRequisitionDate] = useState('Requisition Date');
  const [Attachment, setAttachment] = useState([]);
  const [RequisitionDetail, setRequisitionDetail] = useState([]);

  const [selectedDocuments, setSelectedDocuments] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);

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
  const showStartDatePicker = () => {
    setStartDatePickerVisible(true);
  };

  const hideStartDatePicker = () => {
    setStartDatePickerVisible(false);
  };

  const handleStartDateConfirm = date => {
    const formattedDate = date.toLocaleDateString('en-GB');
    setRequisitionDate(formattedDate);
    hideStartDatePicker();
  };
useEffect(() => {
  const newItem = route.params?.newItem;

  // 1️⃣ Do nothing if newItem does NOT exist
  if (!newItem) return;

  // 2️⃣ Prevent adding blank objects
  if (
    !newItem.ItemName &&
    !newItem.Quantity &&
    !newItem.UnitPrice &&
    !newItem.Total &&
    !newItem.Description
  ) {
    return; // skip blank data
  }

  setRequisitionDetail(prev => [...prev, newItem]);
  console.log('New item added:', newItem);
}, [route.params?.newItem]);


  useEffect(() => {
    fetchDesignation();
    fetchDepartment();
    fetchallbranch();
  }, [Token]);

  const fetchallbranch = async () => {
    try {
      const response = await fetch(
        'https://hrptc.tranzol.com//MobileAppAPI/GetAllBranch',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${Token}`,
            'Content-Type': 'application/json',
          },
        },
      );

      const json = await response.json();
      // console.log("Branch data:", json);
      const data = json.result || [];
      // Convert API response to dropdown-friendly format
      const mappedData = data.map(item => ({
        label: item.BranchName,
        value: item.Id,
      }));

      setBranchData(mappedData);
    } catch (error) {
      console.log('Error fetching department');
    }
  };
  const fetchDesignation = async () => {
    try {
      const response = await fetch(
        'https://hrptc.tranzol.com/api/Employee/GetDesignation',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${Token}`,
            'Content-Type': 'application/json',
          },
        },
      );

      const json = await response.json();
      //console.log("Designation data:", json);
      // Convert API response to dropdown-friendly format
      const mappedData = json.map(item => ({
        label: item.Designation,
        value: item.Id,
      }));

      setDesignationData(mappedData);
    } catch (error) {
      console.log('Error fetching designation:', error);
    }
  };

  const fetchDepartment = async () => {
    try {
      const response = await fetch(
        'https://hrptc.tranzol.com/api/Employee/GetDepartment',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${Token}`,
            'Content-Type': 'application/json',
          },
        },
      );

      const json = await response.json();
      //console.log("departmentn);
      // Convert API response to dropdown-friendly format
      const mappedData = json.map(item => ({
        label: item.Department,
        value: item.Id,
      }));

      setDepartmentData(mappedData);
    } catch (error) {
      console.log('Error fetching department');
    }
  };
  useEffect(() => {
    // Simulating file upload progress
    const interval = setInterval(() => {
      setSelectedDocuments(prevDocuments => {
        const updatedDocuments = prevDocuments.map(document => ({
          ...document,
          progress: document.progress + 0.1, // Increase progress by 0.1
        }));

        return updatedDocuments;
      });
    }, 200);

    return () => {
      clearInterval(interval);
    };
  }, []);
  const handleFileSelected = files => {
    // console.log('Selected files:', files);

    setSelectedFiles(files);

    // files.forEach((file, index) => {
    //   // console.log(`File ${index + 1}:`);
    //   // console.log('Name:', file.name);
    //   // console.log('Type:', file.type);
    //   // console.log('URI:', file.uri);
    // });
  };

  const [loading, setLoading] = useState(false);

  const PostRequisiton = async () => {
    try {
      if (
        !BranchId ||
        !DepartmentId ||
        !DesignationId ||
        !PhoneNo ||
        !RequirementReason ||
        !RequisitionDetail
      ) {
        Alert.alert('Validation Error', 'Please fill all mandatory fields');
        return;
      }
      const token = await AsyncStorage.getItem('Token');
      const EmployeeId = await AsyncStorage.getItem('newemployeeId');
      if (!token || !EmployeeId) {
        Alert.alert(
          'Authentication Error',
          'User token not found. Please login again.',
        );
        return;
      }
      setLoading(true);
      const DateFormat = RequisitionDate => {
        const parts = RequisitionDate.split('/');
        return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(
          2,
          '0',
        )}`;
      };
      const formattedDate = DateFormat(RequisitionDate);

      const formData = [
        {name: 'EmployeeId', data: EmployeeId?.toString()},
        {name: 'BranchId', data: BranchId.toString()},
        {name: 'DepartmentId', data: DepartmentId.toString()},
        {name: 'DesignationId', data: DesignationId.toString()},
        {name: 'RequisitionDate', data: formattedDate},
        {name: 'PhoneNo', data: PhoneNo.toString()},
        {name: 'RequirementReason', data: RequirementReason.toString()},
     {name : "RequisitionDetail", data : JSON.stringify(RequisitionDetail) },

        {name: 'Remarks', data: Remarks.toString()},
      ];

   selectedFiles.forEach((file, index) => {
          formData.push({
            name: `Attachment`,
            filename: file.name,
            type: file.type,
            data: RNFetchBlob.wrap(file.uri.replace('file://', '')),
          });
        });

      console.log('Sending formData:', formData);

      const responst = await RNFetchBlob.fetch(
        'POST',
        `https://hrptc.tranzol.com/api/RequisitionRequest/AddRequisition`,
        {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        formData,
      );

      const responseText = await responst.text();
      console.log('Raw Response:', responseText);

      let responseJson = {};
      try {
        responseJson = JSON.parse(responseText);
      } catch (e) {
        console.log('Response was not JSON, likely server error');
      }

      if (
        responseJson.Success === true &&
        responseJson.Message.includes('Added Successfully')
      ) {
        Alert.alert('Success', responseJson.Message);
        navigation.goBack();
      } else {
        Alert.alert('Error', responseJson.Message || 'Submission failed');
      }
    } catch (e) {
      console.log('Error while submitting requisition', e);
      Alert.alert('Error', 'Requisition submission failed');
    } finally {
      setLoading(false);
    }
  };
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.label}>
        🏢 Branch<Text style={styles.mandatorylabel}> *</Text>
      </Text>

      <Dropdown
        style={styles.dropdown}
        placeholderStyle={styles.placeholderStyle}
        selectedTextStyle={styles.selectedTextStyle}
        itemTextStyle={{color: 'black'}}
        data={BranchData}
        search
        maxHeight={450}
        labelField="label"
        valueField="value"
        placeholder={!isBranchFocus ? 'Select Branch' : '...'}
        searchPlaceholder="Search..."
        value={BranchId}
        onFocus={() => setIsBranchFocus(true)}
        onBlur={() => setIsBranchFocus(false)}
        onChange={item => {
          setBranchId(item.value);
          setIsBranchFocus(false);
        }}
      />

      <Text style={styles.label}>
        📂 Department<Text style={styles.mandatorylabel}> *</Text>
      </Text>

      <Dropdown
        style={styles.dropdown}
        placeholderStyle={styles.placeholderStyle}
        selectedTextStyle={styles.selectedTextStyle}
        itemTextStyle={{color: 'black'}}
        data={DepartmentData}
        search
        maxHeight={450}
        labelField="label"
        valueField="value"
        placeholder={!isDepartmentFocus ? 'Select Department' : '...'}
        searchPlaceholder="Search..."
        value={DepartmentId}
        onFocus={() => setIsDepartmentFocus(true)}
        onBlur={() => setIsDepartmentFocus(false)}
        onChange={item => {
          setDepartmentId(item.value);
          setIsDepartmentFocus(false);
        }}
      />

      <Text style={styles.label}>
        👔 Designation<Text style={styles.mandatorylabel}> *</Text>
      </Text>
      <Dropdown
        style={styles.dropdown}
        placeholderStyle={styles.placeholderStyle}
        selectedTextStyle={styles.selectedTextStyle}
        itemTextStyle={{color: 'black'}}
        data={DesignationData}
        search
        maxHeight={450}
        labelField="label"
        valueField="value"
        placeholder={!isFocus ? 'Select Designation' : '...'}
        searchPlaceholder="Search..."
        value={DesignationId}
        onFocus={() => setIsFocus(true)}
        onBlur={() => setIsFocus(false)}
        onChange={item => {
          setDesignationId(item.value);
          setIsFocus(false);
        }}
      />
      {/* Add select date */}
      <Text style={styles.label}>
        📅 Requisition Date<Text style={styles.mandatorylabel}> *</Text>
      </Text>
      <TouchableOpacity style={styles.date} onPress={showStartDatePicker}>
        
        <Text style={styles.buttonText}>{RequisitionDate}</Text>
      </TouchableOpacity>
      <DateTimePickerModal
        isVisible={isStartDatePickerVisible}
        mode="date"
        onConfirm={handleStartDateConfirm}
        onCancel={hideStartDatePicker}
      />
      <Text style={styles.label}>
        📱 Mobile No.<Text style={styles.mandatorylabel}> *</Text>
      </Text>
      <TextInput
        style={styles.input}
        value={PhoneNo}
        onChangeText={text => setPhoneNo(text)}
        placeholder="Mobile No."
        placeholderTextColor={'gray'}
        keyboardType="numeric"
        maxLength={10}
      />

      <Text style={styles.label}>
        📝 Requirement Reason<Text style={styles.mandatorylabel}> *</Text>
      </Text>
      <TextInput
        style={styles.input}
        value={RequirementReason}
        onChangeText={text => setRequirementReason(text)}
        placeholder="Requirement Reason"
        placeholderTextColor={'gray'}
      />
     
      <Text style={styles.label}>
        💬 Remarks<Text style={styles.mandatorylabel}> *</Text>
      </Text>
      <TextInput
        style={styles.input}
        value={Remarks}
        onChangeText={text => setRemarks(text)}
        placeholder="Remarks"
        placeholderTextColor={'gray'}
      />
      <Text style={styles.label}>
        📎 Attachment <Text style={styles.mandatorylabel}>*</Text>
      </Text>
      <CustomFilePicker onFileSelected={handleFileSelected} />
  

<RequisitionList
  RequisitionDetail={RequisitionDetail}
  setRequisitionDetail={setRequisitionDetail}
  styles={styles}
/>


        <TouchableOpacity style={[styles.button, { marginTop: 20,  }]}
                onPress={()=>navigation.navigate('RequisitionDetail')} >
                <Text style={[styles.buttonText,{color: '#fff'}]}>
                    Add Requisition Details
                </Text>
            </TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={PostRequisiton}>
        {loading ? (
          <ActivityIndicator size="small" color="#ffffff" />
        ) : (
          <Text
            style={{
              fontWeight: 'bold',
              color: 'white',
              paddingLeft: 10,
            }}>
            Submit Request
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

const RequisitionList = ({ RequisitionDetail, setRequisitionDetail, styles }) => {
  return (
    <ScrollView>
      {Array.isArray(RequisitionDetail) && RequisitionDetail.length > 0 ? (
        RequisitionDetail.map((item, index) => (
          <View
            key={index}
            style={{
              padding: 12,
              backgroundColor: "white",
              marginTop: 12,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: "#e3e3e3",
              shadowColor: "#000",
              shadowOpacity: 0.1,
              shadowRadius: 3,
              elevation: 3,
            }}
          >
            {/* ❌ Delete Button */}
            <TouchableOpacity
              style={{
                position: "absolute",
                top: 8,
                right: 8,
                zIndex: 10,
              }}
              onPress={() => {
                Alert.alert(
                  "Confirm Delete",
                  "Are you sure you want to delete this item?",
                  [
                    { text: "No", style: "cancel" },
                    {
                      text: "Yes",
                      onPress: () => {
                        setRequisitionDetail((prev) =>
                          Array.isArray(prev)
                            ? prev.filter((_, i) => i !== index)
                            : []
                        );
                      },
                    },
                  ]
                );
              }}
            >
              <Text style={{ fontSize: 20 }}>❌</Text>
            </TouchableOpacity>

            <Text style={styles.item}>📦 Item: {item.ItemName}</Text>
            <Text style={styles.item}>🔢 Qty: {item.Quantity}</Text>
            <Text style={styles.item}>💰 Unit Price: {item.UnitPrice}</Text>
            <Text style={styles.item}>📊 Total: {item.Total}</Text>
            <Text style={styles.item}>📝 {item.Description}</Text>
          </View>
        ))
      ) : (
        <View style={{ marginTop: 20, alignItems: "center" }}>
          <Text style={{ color: "gray", fontSize: 16 }}>
            No requisition items added yet.
          </Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#F4F4F8',
  },

  label: {
    marginTop: 15,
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
  dropdown: {
    height: 52,
    width: '100%',
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },

  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 10,
    color: textcolor,
  },

  date: {
    marginTop: 8,
    height: 52,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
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
    marginBottom: 30,
  },
  buttonText:{
    fontWeight: 'bold',
    color :textcolor,
    paddingLeft: 10,

  },
  item :{
    fontSize:16,
    marginBottom:4,
    color: textcolor,
  },
  selectedTextStyle:{
    color : textcolor
  },
  placeholderStyle:{
  color: 'gray',
}
});

export default NewRequisition;
