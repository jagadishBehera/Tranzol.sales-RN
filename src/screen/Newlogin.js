import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Image,
  Alert,
  ToastAndroid,
} from 'react-native';
import React, {useState, useEffect} from 'react';
import {primaryColor} from '../constants/color';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Loading from '../component/Loading';
import {useCustomBackHandler} from '../component/BackHandler';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {getFCMToken} from '../utiils/notifications';

const Newlogin = ({navigation}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  // const [EmployeeId, setEmployeeId] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const {ExitModal} = useCustomBackHandler();

  const [fcmToken, setFcmToken] = useState(null);

  useEffect(() => {
    const fetchToken = async () => {
      const token = await getFCMToken();
      if (token) {
        setFcmToken(token);
        console.log('FCM Token:', token);
        // You can now send token to your server or store it
      }
    };

    fetchToken();
  }, []);

  const login = async () => {
    if (!username) {
      Alert.alert('Failed', 'Please Enter Username');
      return;
    }

    if (!password) {
      Alert.alert('Failed', 'Please Enter Password');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch('https://sales.tranzol.com/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          Username: username,
          Password: password,
        }),
      });

      const data = await response.json();
      console.log('Login Response:', data);

      if (data?.success && data?.token) {
        // ✅ Save only what you need
        await AsyncStorage.setItem('Token', data.token);
        await AsyncStorage.setItem('Username', username);

        navigation.replace('DrawerNavigation');
      } else {
        Alert.alert('Login Failed', 'Invalid Username or Password');
      }
    } catch (error) {
      console.error('Login Error:', error);
      Alert.alert('Server Error', 'Something went wrong!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground
      style={{resizeMode: 'cover', flex: 1}}
      source={require('../assets/loginbg.jpg')}>
      {loading ? (
        <Loading />
      ) : (
        <>
          <View style={styles.container}>
            <Image
              style={styles.logo}
              source={require('../assets/ptc-removebg.png')}
            />
            <TextInput
              style={styles.input}
              placeholder="Enter Username"
              value={username}
              onChangeText={t => setUsername(t)}
            />
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Enter Password"
                value={password}
                onChangeText={t => setPassword(t)}
                secureTextEntry={!showPassword}
              />

              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? 'eye-off' : 'eye'}
                  size={22}
                  color="gray"
                  style={{marginRight: 10}}
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.loginbtn}
              onPress={login}>
              <Text style={styles.btntext}>LOG IN</Text>
            </TouchableOpacity>
          </View>
          <View
            style={{backgroundColor: primaryColor, height: 50, paddingTop: 10}}>
            <Text style={styles.tranzol}>POWERED BY TRANZOL</Text>
          </View>
        </>
      )}
      <ExitModal />
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  input: {
    width: '85%',
    backgroundColor: '#fff',
    elevation: 4,
    height: 45,
    borderRadius: 10,
    //borderWidth:0.1,
    borderColor: primaryColor,
    marginTop: 30,
    paddingHorizontal: 20,
    color: 'black',
  },
  logo: {
    width: 280,
    height: 120,
  },
  loginbtn: {
    backgroundColor: primaryColor,
    width: '85%',
    height: 50,
    borderRadius: 15,
    elevation: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 30,
  },
  btntext: {
    color: 'white',
    fontSize: 17,
    fontWeight: 'bold',
  },
  tranzol: {
    fontSize: 14,
    fontWeight: 'bold',
    alignSelf: 'center',
    color: 'white',
    elevation: 4,
    paddingBottom: 10,
  },
  passwordContainer: {
    width: '85%',
    backgroundColor: '#fff',
    elevation: 4,
    height: 45,
    borderRadius: 10,
    borderColor: primaryColor,
    marginTop: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 20,
  },

  passwordInput: {
    flex: 1,
    color: 'black',
  },
});

export default Newlogin;
