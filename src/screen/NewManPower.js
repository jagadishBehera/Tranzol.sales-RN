import { View, Text ,TouchableOpacity, StyleSheet, ScrollView ,TextInput,Alert,
  LogBox,ActivityIndicator
} from 'react-native'
import React,{useState, useEffect} from 'react'
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { textcolor } from '../constants/color';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Dropdown } from 'react-native-element-dropdown';
LogBox.ignoreAllLogs();
import RNFetchBlob from 'rn-fetch-blob';
import CustomFilePicker from '../component/CustomFilePicker';
import ManpowerJobDetails from './ManpowerJobDetails';
import ManpowerSkills from './ManpowerSkills';
const NewManPower = ({navigation ,route}) => {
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

useEffect(()=>{
    getToken()
},[])
const [RequestDate,setRequestDate]=useState('Request Date');
const [StartDate,setStartDate]=useState('Start Date');
const [isStartDatePickerVisible, setStartDatePickerVisible] = useState(false);
  const [isEndDatePickerVisible, setEndDatePickerVisible] = useState(false);

const [RequestingManager,setRequestingManager]=useState('');
const [JobTitle,setJobTitle]=useState('');
const [JobTitleData,setJobTitleData]=useState([]);
const [isFocus, setIsFocus] = useState(false);

const [DepartmentId,setDepartmentId]=useState('');
const [DepartmentData, setDepartmentData]=useState([]);
    const [isDepartmentFocus, setIsDepartmentFocus] = useState(false); 

const [JobCategory,setJobCategory]=useState(null);
const [JobCategoryData,setJobCategoryData]=useState([]);
const [isJobCategoryFocus, setIsJobCategoryFocus] = useState(false);
 
const [ContactInfo,setContactInfo]=useState('');
const [RequirementReason,setRequirementReason]=useState('');
const [NoofPositions,setNoofPositions]=useState('');
const [NoofEmpBranch,setNoofEmpBranch]=useState('');
const [JobLocation,setJobLocation]=useState('');
const [SalaryRange,setSalaryRange]=useState('');
const [GrossSalary,setGrossSalary]=useState('');
const [TakeHome,setTakeHome]=useState('');
const [AddBenefit,setAddBenefit]=useState('');
 const [ApproverRemark,setApproverRemark]=useState('');
 const [manpowerJobDetails,setManpowerJobDetails]=useState([]);
 const [modalVisible, setModalVisible] = useState(false);
  const [jobDescription, setJobDescription] = useState("");

 const [ManpowerJobSkills,setManpowerJobSkills]=useState([]);
 const  [Attachments,setAttachments]=useState(null);
 const [selectedDocuments, setSelectedDocuments] = useState([]);
   const [selectedFiles, setSelectedFiles] = useState([]);

   const showStartDatePicker = () => {
    setStartDatePickerVisible(true);
  };

  const hideStartDatePicker = () => {
    setStartDatePickerVisible(false);
  };

  const handleStartDateConfirm = (date) => {
    const formattedDate = date.toLocaleDateString('en-GB');
    setRequestDate(formattedDate);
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
    setStartDate(formattedDate);
    hideEndDatePicker();
  };

  
    useEffect(() => {
    fetchDesignation();
    fetchDepartment();
    fetchJobCategory();
    
  }, [Token]);
  
  
  const fetchDesignation = async () => {
   
    try {
         const response = await fetch("https://hrptc.tranzol.com/api/Employee/GetDesignation", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${Token}`,
          "Content-Type": "application/json"
        }
      });
  
      const json = await response.json();
  //console.log("Designation data:", json);
      // Convert API response to dropdown-friendly format
      const mappedData = json.map(item => ({
        label: item.Designation,
        value: item.Id,
      }));
  
      setJobTitleData(mappedData);
    } catch (error) {
      console.log("Error fetching designation:", error);
    }
  };
  
  const fetchDepartment = async () => {
   
    try {
         const response = await fetch("https://hrptc.tranzol.com/api/Employee/GetDepartment", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${Token}`,
          "Content-Type": "application/json"
        }
      });
  
      const json = await response.json();
  //console.log("departmentn);
      // Convert API response to dropdown-friendly format
      const mappedData = json.map(item => ({
        label: item.Department,
        value: item.Id,
      }));
  
      setDepartmentData(mappedData);
    } catch (error) {
      console.log("Error fetching department")
    }
  };

  const fetchJobCategory = async () => {
   
    try {
         const response = await fetch("https://hrptc.tranzol.com/MobileAppAPI/GetJobCategoryTypes", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${Token}`,
          "Content-Type": "application/json"
        }
      });
  
      const json = await response.json();
  //console.log("departmentn);
      // Convert API response to dropdown-friendly format
      const mappedData = json.map(item => ({
        label: item.Value,
        value: item.Id,
      }));
  
      setJobCategoryData(mappedData);
    } catch (error) {
      console.log("Error fetching department")
    }
  };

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
const [loading, setLoading]=useState(false);
  const PostManPowerRequest=async()=>{
try{
if (!JobTitle) {
  Alert.alert('Validation Error', 'Please select Job Title.');
  return;
}
if (!DepartmentId) {
  Alert.alert('Validation Error', 'Please select Department.');
  return;
}
if (!JobCategory) {
  Alert.alert('Validation Error', 'Please select Job Category.');
  return;
}
if (!RequestDate) {
  Alert.alert('Validation Error', 'Please select Request Date.');
  return;
}
if (!StartDate) {
  Alert.alert('Validation Error', 'Please select Start Date.');
  return;
}
if (!ContactInfo || ContactInfo.length !== 10) {
  Alert.alert('Validation Error', 'Contact Info must be 10 digits.');
  return;
}

if (!RequirementReason) {
  Alert.alert('Validation Error', 'Please enter Requirement Reason.');
  return;
}
if (!NoofPositions) {
  Alert.alert('Validation Error', 'Please enter No. of Positions.');
  return;
}
if (!NoofEmpBranch) {
  Alert.alert('Validation Error', 'Please enter No of Emp Branch.');
  return;
}
if (!JobLocation) {
  Alert.alert('Validation Error', 'Please enter Job Location.');
  return;
}
if (!SalaryRange) {
  Alert.alert('Validation Error', 'Please enter Salary Range.');
  return;
}
if (!GrossSalary) {
  Alert.alert('Validation Error', 'Please enter Gross Salary.');
  return;
}
if (!TakeHome) {
  Alert.alert('Validation Error', 'Please enter Take Home.');
  return;
}
if (!AddBenefit) {
  Alert.alert('Validation Error', 'Please enter Add Benefit.');
  return;
}
if (!ApproverRemark) {
  Alert.alert('Validation Error', 'Please enter Approver Remark.');
  return;
}
if (!manpowerJobDetails) {
  Alert.alert('Validation Error', 'Please enter Manpower Job Details.');
  return;
}
if (!ManpowerJobSkills) {
  Alert.alert('Validation Error', 'Please enter Manpower Job Skills.');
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
      const formattedRequestDate = DateFormat(RequestDate);
      const formattedStartDate = DateFormat(StartDate);
      const formData= [
        {name : 'RequestingManager', data : EmployeeId.toString()},
        {name : 'JobTitle', data : JobTitle.toString()},
        {name : 'DepartmentId', data : DepartmentId.toString()},
        {name : 'JobCategory', data : JobCategory.toString()},
        {name : 'RequestDate', data : formattedRequestDate.toString()},
        {name : 'StartDate', data : formattedStartDate.toString()},
        {name : 'ContactInfo', data : ContactInfo.toString()},
        {name : 'RequirementReason', data : RequirementReason.toString()},
        {name : 'NoofPosition', data : NoofPositions.toString()},
        {name : 'NoofEmpBranch', data : NoofEmpBranch.toString()},
        {name : 'JobLocation', data : JobLocation.toString()},
        {name : 'SalaryRange', data : SalaryRange.toString()},
        {name : 'GrossSalary', data : GrossSalary.toString()},
        {name : 'TakeHome', data : TakeHome.toString()},
        {name : 'AddBenefit', data : AddBenefit.toString()},
        {name : 'ApproverRemark', data : ApproverRemark.toString()},
     {
  name: 'ManpowerJobDetails',
  data: JSON.stringify(manpowerJobDetails)
},

       {name: 'ManpowerJobSkills', data: JSON.stringify(ManpowerJobSkills)},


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
         const response = await RNFetchBlob.fetch(
          'POST',
          'https://hrptc.tranzol.com/api/Manpower/AddManpowerRequirement',{
            Authorization: `Bearer ${token}`,
            
          },
          formData,
         )  ;
         const responseText = response.text();
          console.log('Response from server:', responseText);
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
}catch(error){
  console.log("Error submitting manpower request:", error);
  Alert.alert('Error','Failed to submit manpower request. Please try again later.');
  }finally{
    setLoading(false);
  }
}

const addJobDetail = () => {
    if (!jobDescription.trim()) {
      Alert.alert("Please enter job description");
      return;
    }

    setManpowerJobDetails((prev) => [
      ...prev,
      { JobDescription: jobDescription.trim(), id: Date.now() },
    ]);

    setJobDescription("");
    setModalVisible(false);
  };

  const deleteJobDetail = (id) => {
    setManpowerJobDetails((prev) => prev.filter((item) => item.id !== id));
  };


  return (
       <ScrollView style={{ backgroundColor: '#e9e6eb'}}>

        
        

    <View style={styles.container}>

     <Text style={styles.label}>💼 Job Title<Text style={styles.mandatorylabel}> *</Text></Text>
   <Dropdown
  style={styles.dropdown}
  placeholderStyle={styles.placeholderStyle}
  selectedTextStyle={styles.selectedTextStyle}
  itemTextStyle={{ color: 'black' }}
  data={JobTitleData}
  search
  maxHeight={450}
  labelField="label"
  valueField="value"
  placeholder={!isFocus ? "Select Designation" : "..."}
  searchPlaceholder="Search..."
  value={JobTitle}
  onFocus={() => setIsFocus(true)}
  onBlur={() => setIsFocus(false)}
  onChange={item => {
    setJobTitle(item.value);
    setIsFocus(false);
  }}
/>

   <Text style={styles.label}>🏬 Department<Text style={styles.mandatorylabel}> *</Text></Text>

   <Dropdown
  style={styles.dropdown}
  placeholderStyle={styles.placeholderStyle}
  selectedTextStyle={styles.selectedTextStyle}
  itemTextStyle={{ color: 'black' }}
  data={DepartmentData}
  search
  maxHeight={450}
  labelField="label"
  valueField="value"
  placeholder={!isDepartmentFocus ? "Select Department" : "..."}
  searchPlaceholder="Search..."
  value={DepartmentId}
  onFocus={() => setIsDepartmentFocus(true)}
  onBlur={() => setIsDepartmentFocus(false)}
  onChange={item => {
    setDepartmentId(item.value);
    setIsDepartmentFocus(false);
  }}
/>

     <Text style={styles.label}>📂 Job Category<Text style={styles.mandatorylabel}> *</Text></Text>

   <Dropdown
  style={styles.dropdown}
  placeholderStyle={styles.placeholderStyle}
  selectedTextStyle={styles.selectedTextStyle}
  itemTextStyle={{ color: 'black' }}
  data={JobCategoryData}
  search
  maxHeight={450}
  labelField="label"
  valueField="value"
  placeholder={!isFocus ? "Select Job Category" : "..."}
  searchPlaceholder="Search..."
  value={JobCategory}
  onFocus={() => setIsJobCategoryFocus(true)}
  onBlur={() => setIsJobCategoryFocus(false)}
  onChange={item => {
    setJobCategory(item.value);
    setIsFocus(false);
  }}
/>
<Text style={styles.label}>📅 Select Dates<Text style={styles.mandatorylabel}> *</Text></Text>
              <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginTop: 20
              }}>
                
   <TouchableOpacity style={styles.date} onPress={showStartDatePicker}>
              
               <Text style={styles.buttonText}>📅  {RequestDate}</Text>
             </TouchableOpacity>
             <TouchableOpacity style={styles.date} onPress={showEndDatePicker}>
             
               <Text style={styles.buttonText}>📅  {StartDate}</Text>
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

            <Text style={styles.label}>📞 Contact Info<Text style={styles.mandatorylabel}> *</Text></Text>
                    <TextInput
                             style={styles.input}
                             value={ContactInfo}
                             onChangeText={(text) => setContactInfo(text)}
                             placeholder="Contact Info"
                             placeholderTextColor={'gray'}
                             keyboardType='numeric'
                             maxLength={10}
                           />

                         <Text style={styles.label}>📝 Requirement Reason<Text style={styles.mandatorylabel}> *</Text></Text>
                    <TextInput
                             style={styles.input}
                             value={RequirementReason}
                             onChangeText={(text) => setRequirementReason(text)}
                             placeholder="Requirement Reason"
                             placeholderTextColor={'gray'}
                             multiline
                           />
<Text style={styles.label}>👥 No of Positions<Text style={styles.mandatorylabel}> *</Text></Text>
                    <TextInput
                             style={styles.input}
                             value={NoofPositions}
                             onChangeText={(text) => setNoofPositions(text)}
                             placeholder="No of Positions"
                             placeholderTextColor={'gray'}
                             keyboardType='numeric'
                           />

                           <Text style={styles.label}>🏢 No of Emp Branch<Text style={styles.mandatorylabel}> *</Text></Text>
                    <TextInput
                             style={styles.input}
                             value={NoofEmpBranch}
                             onChangeText={(text) => setNoofEmpBranch(text)}
                             placeholder="No of Emp Branch"
                             placeholderTextColor={'gray'}
                             keyboardType='numeric'
                           />

  <Text style={styles.label}>📍 Job Location<Text style={styles.mandatorylabel}> *</Text></Text>
                    <TextInput
                             style={styles.input}
                             value={JobLocation}
                             onChangeText={(text) => setJobLocation(text)}
                             placeholder="Job Location"
                             placeholderTextColor={'gray'}
                           />

                   <Text style={styles.label}>💰 Salary Range<Text style={styles.mandatorylabel}> *</Text></Text>

                    <TextInput
                             style={styles.input}
                             value={SalaryRange}
                             onChangeText={(text) => setSalaryRange(text)}
                             placeholder="Salary Range"
                             placeholderTextColor={'gray'}
                             keyboardType='numeric'
                           />

                          <Text style={styles.label}>💳 Gross Salary<Text style={styles.mandatorylabel}> *</Text></Text>
                    <TextInput
                             style={styles.input}
                             value={GrossSalary}
                             onChangeText={(text) => setGrossSalary(text)}
                             placeholder="Gross Salary"
                             placeholderTextColor={'gray'}
                              keyboardType='numeric'
                           />

<Text style={styles.label}>🏦 Take Home<Text style={styles.mandatorylabel}> *</Text></Text>
                    <TextInput
                             style={styles.input}
                             value={TakeHome}
                             onChangeText={(text) => setTakeHome(text)}
                             placeholder="Take Home"
                             placeholderTextColor={'gray'}
                              keyboardType='numeric'

                           />

                           <Text style={styles.label}>🎁 Add Benefit<Text style={styles.mandatorylabel}> *</Text></Text>
                    <TextInput
                             style={styles.input}
                             value={AddBenefit}
                             onChangeText={(text) => setAddBenefit(text)}
                             placeholder="Add Benefit"
                             placeholderTextColor={'gray'}
                             multiline
                           />

                           <Text style={styles.label}>🗒️ Approver Remark<Text style={styles.mandatorylabel}> *</Text></Text>
                    <TextInput
                             style={styles.input}
                             value={ApproverRemark}
                             onChangeText={(text) => setApproverRemark(text)}
                             placeholder="Approvel Remark"
                             placeholderTextColor={'gray'}
                             multiline
                           />
<View>
<Text style={styles.label}>🛠️ Manpower Job Details<Text style={styles.mandatorylabel}> *</Text></Text>
                          <ManpowerJobDetails
        data={manpowerJobDetails}
        modalVisible={modalVisible}
        setModalVisible={setModalVisible}
        jobDescription={jobDescription}
        setJobDescription={setJobDescription}
        addJobDetail={addJobDetail}
        deleteJobDetail={deleteJobDetail}
      />
</View>
                            <Text style={styles.label}>🎯 Manpower Job Skills<Text style={styles.mandatorylabel}> *</Text></Text>
                          <ManpowerSkills
  ManpowerJobSkills={ManpowerJobSkills}
  setManpowerJobSkills={setManpowerJobSkills}
/>


                             <CustomFilePicker onFileSelected={handleFileSelected} />

                          
                              <TouchableOpacity style={styles.button} 
                                   onPress={PostManPowerRequest}
                                   >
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
                           
    </View>
 
    </ScrollView>
  )
}

const styles = StyleSheet.create({
 container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#e9e6eb',
    height:'100%'
  },
    label: {
  paddingLeft: 4,
  marginBottom: 6,
  fontSize: 15,
  fontWeight: '600',
  color: textcolor,
  letterSpacing: 0.5,
},
 mandatorylabel: {
    color: 'red',
  },
input: {
  backgroundColor: '#fff',
  borderRadius: 12,
  paddingVertical: 12,
  paddingHorizontal: 14,
  fontSize: 16,
  borderWidth: 1,
  borderColor: '#e5e7eb',       // subtle border
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 3 },
  shadowOpacity: 0.15,
  shadowRadius: 6,
  elevation: 4,
  marginBottom: 14,

  // Smooth transition-like feel
  // (works visually when changing border on focus)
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
    marginBottom: 10,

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
    flexDirection: 'row',
    marginBottom: 14,
  },
    buttonText: {
    fontWeight: 'bold',
    color: 'gray',
    paddingLeft: 10,
    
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
   buttonText: {
    fontWeight: 'bold',
    color: 'gray',
    paddingLeft: 10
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
    marginBottom: 30
  },
})
export default NewManPower