import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DrawerContentScrollView,
  DrawerItemList,
} from '@react-navigation/drawer';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';

const CustomDrawer = props => {
  const navigation = useNavigation();
  const [username, setUsername] = useState('');

  useEffect(() => {
    loadUsername();
  }, []);

  const loadUsername = async () => {
    try {
      const storedUsername = await AsyncStorage.getItem('username');
      if (storedUsername) {
        setUsername(storedUsername);
      }
    } catch (error) {
      console.error('Error loading username:', error);
    }
  };

  const HandleSignOut = async () => {
    try {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('username');
      navigation.replace('Login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.profileContainer}>
          <Image
            source={require('../assets/tranzol.webp')}
            style={styles.logo}
          />
          <View style={styles.profileInfo}>
            <Text style={styles.company}>Tranzol</Text>
            <Text style={styles.welcome}>
              {username ? `Hello, ${username}` : 'Welcome!'}
            </Text>
          </View>
        </View>
      </View>

      {/* Menu Items */}
      <DrawerContentScrollView 
        {...props} 
        contentContainerStyle={styles.menuContainer}
        showsVerticalScrollIndicator={false}
      >
        <DrawerItemList 
          {...props} 
          activeTintColor="#0118D8"
          inactiveTintColor="#666"
          labelStyle={styles.menuLabel}
        />
      </DrawerContentScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        {/* Sign Out Button */}
        <TouchableOpacity 
          onPress={HandleSignOut} 
          style={styles.signOutButton}
          activeOpacity={0.8}
        >
          <Ionicons name="log-out-outline" size={22} color="#fff" />
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        {/* Company Info */}
        <View style={styles.companyInfo}>
          <Text style={styles.poweredBy}>Powered by TRANZOL</Text>
          <Text style={styles.version}>Version 0.1.0</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    backgroundColor: '#0118D8',
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomRightRadius: 20,
  },
  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: '#fff',
    marginRight: 15,
  },
  profileInfo: {
    flex: 1,
  },
  company: {
    color: '#fff',
    fontSize: 20,
    fontFamily: 'Roboto-Bold',
    marginBottom: 4,
  },
  welcome: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
    fontFamily: 'Roboto-Regular',
  },
  menuContainer: {
    paddingTop: 15,
    paddingBottom: 20,
  },
  menuLabel: {
    fontSize: 15,
    fontFamily: 'Roboto-Medium',
    marginLeft: -16,
    marginVertical: 2,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    backgroundColor: '#fafafa',
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ff0000',
    padding: 15,
    borderRadius: 10,
    justifyContent: 'center',
    marginBottom: 20,
  },
  signOutText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Roboto-Medium',
    marginLeft: 10,
  },
  companyInfo: {
    alignItems: 'center',
  },
  poweredBy: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'Roboto-Regular',
    marginBottom: 4,
  },
  version: {
    fontSize: 11,
    color: '#888',
    fontFamily: 'Roboto-Regular',
  },
});

export default CustomDrawer;