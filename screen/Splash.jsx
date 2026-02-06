import { View, Text, StyleSheet, Image, StatusBar } from 'react-native';
import React, { useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Splash = () => {
  const navigation = useNavigation();

  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        const token = await AsyncStorage.getItem('token'); // Check for token
        console.log('Token found in splash:', token);
        
        if (token) {
          // Token exists, navigate to app
          navigation.replace('DrawerNavigation');
        } else {
          // No token, go to login
          navigation.replace('Login'); // Update screen name if different
        }
      } catch (error) {
        console.error('Error reading token from AsyncStorage:', error);
        navigation.replace('Login'); // Fallback to login
      }
    };

    // Splash screen delay
    const timer = setTimeout(checkLoginStatus, 3000);

    return () => clearTimeout(timer); // Cleanup on unmount
  }, [navigation]);

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" />
      <View style={styles.upper}>
        <Image
          style={{ width: 100, height: 100 }}
          source={require('../src/assets/tranzol-removebg-preview.png')}
        />
      </View>
      <View style={styles.lower}>
        <Text style={styles.tranzol}>Powered By Tranzol</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: StatusBar.currentHeight || 0,
  },
  upper: {
    flex: 25,
    marginTop: '10%',
    marginHorizontal: '5%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lower: {
    flex: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tranzol: {
    fontSize: 10,
    position: 'absolute',
    bottom: 30,
    letterSpacing: 1,
    textAlign: 'center',
    fontFamily: 'PoppinsExtraBold',
    color: 'gray',
  },
});

export default Splash;
