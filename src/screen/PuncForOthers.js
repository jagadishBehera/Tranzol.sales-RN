import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  PermissionsAndroid,
  Alert,
  ActivityIndicator
} from 'react-native';
import MapView, { PROVIDER_GOOGLE, Marker } from 'react-native-maps';
import Geolocation from 'react-native-geolocation-service';
import { styles } from './PunchStyle';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RNFetchBlob from 'rn-fetch-blob';
import successsound from '../assets/mixkit.wav'
import Sound from 'react-native-sound'; 
import { Dropdown } from 'react-native-element-dropdown'; 
const PunchForOthers = ({ navigation }) => {
 
  const [latitude, setLatitude] = useState(0);
  const [longitude, setLongitude] = useState(0);
  const [EmployeeId, setEmployeeId] = useState('');
  const [punchloading, setPunchLoading] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(false);
const [employeeName,setEmployeeName]=useState('');
  const [isFocus, setIsFocus] = useState(false);
const [data,setData]=useState([])
const [userEmployeeId, setUserEmployeeId] = useState('');
  const mapViewRef = React.useRef(null);
    useEffect(() => {
    // Check if developer mode is enabled
    

    const getEmployeeId = async () => {
      try {
        const id = await AsyncStorage.getItem("EmployeeId");
        if (id !== null) {
          setUserEmployeeId(id);
        }
      } catch (error) {
        console.error('Error retrieving EmployeeId:', error);
      }
    };

    getEmployeeId();  
  }, []);
  const getLocation = async () => {
    const requestLocationPermission = async () => {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Geolocation Permission',
            message: 'Can we access your location?',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        return false;
      }
    };

    const checkPermission = async () => {
      try {
        const granted = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
        return granted;
      } catch (err) {
        return false;
      }
    };

    let hasPermission = await checkPermission();

    if (!hasPermission) {
      hasPermission = await requestLocationPermission();
    }

    if (hasPermission) {
      setLoadingLocation(true);
      Geolocation.getCurrentPosition(
        position => {
          setLatitude(position.coords.latitude);
          setLongitude(position.coords.longitude);
          setLoadingLocation(false);
        },
        error => {
          Alert.alert('Geolocation Error', error.message);
          console.error('Geolocation error:', error);
          setLoadingLocation(false);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
      );
    } else {
      Alert.alert('Geolocation Permission', 'Please allow access to location for Punch.', [{ text: 'OK' }]);
      navigation.goBack();
    }
  };


  const fetchEmployeeDetails = async () => {
    const url = `https://hrptc.tranzol.com/MobileAppAPI/Employees?EmployeeId=${userEmployeeId}`;
    console.log(url)
    try {
      const response = await fetch(url);
      if (response.ok) {
        const result = await response.json();
       // console.log('Fetched Data:', result); // Debugging
  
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
  

  useEffect(() => {
    getLocation();
    fetchEmployeeDetails();
  }, []);

 
 

 



  const successSound = new Sound(successsound, Sound.MAIN_BUNDLE, (error) => {
    if (error) {
      console.log('Failed to load the sound', error);
      return;
    }
    console.log('Sound loaded successfully');
    console.log('Sound duration: ', successSound.getDuration());
  });
  const playSuccessSound = () => {
    successSound.play((success) => {
      if (success) {
        console.log('Sound played successfully');
      } else {
        console.log('Playback failed due to audio decoding errors');
        successSound.reset()  // Reset to avoid playback issues on next attempt
      }
    });
  }
  

  


 // Validation function
 const validatePunchData = (EmployeeId, latitude, longitude, photoUri, serverLatitude, serverLongitude) => {


  if (!EmployeeId ) {
    Alert.alert("Validation Failed", "EmployeeId  is missing. Pls Choose It");
 ;
    return false;
  }

  if (!latitude || !longitude) {
    Alert.alert("Validation Failed", "Latitude or longitude is missing.");
  
    return false;
  }

  //console.log("Validation passed.");
  return true;
};



// const postPunchData = async (EmployeeId, latitude, longitude, setPunchLoading,) => {


//   const isValid = validatePunchData(EmployeeId, latitude, longitude);
//   console.log("Validation Result:", isValid);

//   if (!isValid) {
//     console.log("Validation failed. Exiting function.");
//     return;
//   }

//   console.log("Validation passed. Proceeding to API call...");
//   setPunchLoading(true);

//   try {
//     console.log("Preparing form data...");
//     const formData = [
//       { name: 'EmployeeId', data: EmployeeId.toString() },
//       { name: 'Latitude', data: latitude.toString() },
//       { name: 'Langitude', data: longitude.toString() },
     
//     ];

//     console.log("Sending network request...");
//     const response = await RNFetchBlob.fetch(
//       'POST',
//       'https://hrptc.tranzol.com/MobileAppAPI/PutAttandenceRequest?',
//       {
//         'Content-Type': 'multipart/form-data',
//       },
//       formData
//     );

//     console.log("Network response received:", response);
//     const responseText = response.data;
//     console.log("Response Text:", responseText);

//     if (response.respInfo.status === 200 && responseText.trim() === '"Data Added Successfully"') {
//       Alert.alert('Punch In Success', `Your punch In was successful.`);
//       playSuccessSound();
//       navigation.goBack();
//     } else {
//       Alert.alert('Punch Failed', `Failed to post punch data: ${responseText}`);
//     }
//   } catch (error) {
//     console.error("Error posting punch data:", error);
//     Alert.alert('Error', `An error occurred while posting punch data: ${error.message}`);
//   } finally {
//     console.log("Resetting punchloading state...");
//     setPunchLoading(false);
//   }
// };





const postPunchOutData = async (EmployeeId, latitude, longitude, photoUri, setPunchLoading, serverLatitude, serverLongitude) => {

  const isValid = validatePunchData(EmployeeId, latitude, longitude, photoUri, serverLatitude, serverLongitude);
  if (!isValid) return;

  console.log("Posting punch data...");
  setPunchLoading(true); // Show loading indicator

  try {
    // Prepare the form data
    const formData = [
      { name: 'EmployeeId', data: EmployeeId.toString() },
      { name: 'Latitude', data: latitude.toString() },
      { name: 'Longitude', data: longitude.toString() },
      {name: 'MapUrl',data :`https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`},
      // {
      //   name: 'Photo',
      //   filename: 'photo.jpg',
      //   type: 'image/jpeg', // Adjust type based on the image format
      //   data: RNFetchBlob.wrap(photoUri), // Wrap the file path for RNFetchBlob
      // },
    ];

    // Make the POST request using RNFetchBlob
    const response = await RNFetchBlob.fetch(
      'POST',
      'http://hrptc.tranzol.com/MobileAppAPI/EmployeeAttendance',
      {
        'Content-Type': 'multipart/form-data',
      },
      formData
    );

    // Parse the response
   // console.log("Response Status:", response);
    const responseText = response.data;
    //console.log("Response Text:", responseText);

    if ( responseText.includes('Attendance Uploaded Successfully')) {
      Alert.alert('Punch In Success', 'Your punch was successful.');
      const currentDateTime = `Punch Out: ${new Date().toISOString()}`;
      await AsyncStorage.setItem('lastPunchIn', currentDateTime);
      //console.log('data',currentDateTime)
      playSuccessSound();  
      navigation.replace('DrawerNavigation', { lastPunchIn: currentDateTime });
    } else {
      Alert.alert('Punch Failed', `Failed to post punch data: ${responseText}`);
    }
  } catch (error) {
    // Handle errors
    console.error('Error posting punch data:', error);
    Alert.alert('Error', `An error occurred while posting punch data: ${error.message}`);
  } finally {
    setPunchLoading(false); // Hide loading indicator
  }
};
  
useEffect(() => {
  console.log('Dropdown Data:', data);
  console.log('Selected EmployeeId:', EmployeeId);
}, [data, EmployeeId]);


  return (
    <View style={styles.container}>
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
  placeholder={!isFocus ? 'Select Employee' : '...'}
  searchPlaceholder="Search..."
  value={EmployeeId} // Must match one of the values in data
  onFocus={() => setIsFocus(true)}
  onBlur={() => setIsFocus(false)}
  onChange={item => {
    console.log('Selected Item:', item); // Debugging
    setEmployeeId(item.value); // Ensure this matches the value field
    setIsFocus(false);
  }}
/>


      <View style={[styles.mapcontainer,{height:'70%'}]}>
        <MapView
          ref={mapViewRef}
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          showsUserLocation={true}
          region={{
            latitude: latitude,
            longitude: longitude,
                     latitudeDelta: 0.005,
    longitudeDelta: 0.005,

          }}
        >
          <Marker coordinate={{ latitude, longitude }} />
        </MapView>
        <View>
      
        </View>
      </View>
      <View style={{ marginTop: 50 }}>
      
      </View>
      <View style={styles.btnView}>
        <View>
        <Text style={styles.text}>
          Longitude    : {loadingLocation ? <ActivityIndicator size="small" color="#0000ff" /> : longitude}
        </Text>
        <Text style={styles.text}>
          Latitude       : {loadingLocation ? <ActivityIndicator size="small" color="#0000ff" /> : latitude}
        </Text>
        <Text style={[styles.text,{marginBottom:10}]}>EmployeeId : {EmployeeId}</Text>
  
        </View>
     
        <View style={{flexDirection:'colum',gap:15}}>
        {/* <TouchableOpacity style={[styles.btn,{backgroundColor: '#90EE90',
}]}  onPress={() =>
  postPunchData(EmployeeId, latitude, longitude, setPunchLoading)
  } disabled={punchloading}>
          {punchloading ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Text style={styles.txt}>Punch In</Text>
          )}
        </TouchableOpacity> */}
        <TouchableOpacity style={styles.btn}  onPress={() =>
   postPunchOutData(EmployeeId, latitude, longitude, setPunchLoading)
  } disabled={punchloading}>
          {punchloading ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Text style={styles.txt}>Punch Out</Text>
          )}
        </TouchableOpacity>
        </View>
      </View>
    
    </View>
  );

};

export default PunchForOthers;
