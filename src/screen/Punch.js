import React, {useEffect, useState, useRef, useCallback} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  PermissionsAndroid,
  Alert,
  ActivityIndicator,
  Platform,
  Animated,
  Easing,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from 'react-native';
import MapView, {PROVIDER_GOOGLE, Marker} from 'react-native-maps';
import Geolocation from 'react-native-geolocation-service';
import Sound from 'react-native-sound';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import successsound from '../assets/mixkit.wav';

const Punch = ({navigation}) => {
  const mapViewRef = useRef(null);
  const soundRef = useRef(null);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const buttonPulseAnim = useRef(new Animated.Value(1)).current;

  // State
  const [location, setLocation] = useState({latitude: 0, longitude: 0});
  const [employeeCode, setEmployeeCode] = useState('');
  const [token, setToken] = useState(null);
  const [punchLoading, setPunchLoading] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [loadingAddress, setLoadingAddress] = useState(false);
  const [currentAddress, setCurrentAddress] = useState('');
  const [isPunchedIn, setIsPunchedIn] = useState(false);
  const [lastPunchTime, setLastPunchTime] = useState(null);
  const [lastPunchDate, setLastPunchDate] = useState(null);
  const [canPunchIn, setCanPunchIn] = useState(true);

  // Sound setup
  useEffect(() => {
    Sound.setCategory('Playback');
    soundRef.current = new Sound(successsound, Sound.MAIN_BUNDLE, err => {
      if (err) console.error('Sound loading error:', err);
    });
    return () => soundRef.current?.release();
  }, []);

  const playSuccessSound = useCallback(() => {
    soundRef.current?.play(success => {
      if (!success) soundRef.current?.reset();
    });
  }, []);

  // Check if it's a new day (past midnight)
  const isNewDay = savedDate => {
    if (!savedDate) return true;

    const saved = new Date(savedDate);
    const now = new Date();

    // Reset date to midnight for comparison
    saved.setHours(0, 0, 0, 0);
    now.setHours(0, 0, 0, 0);

    return now.getTime() > saved.getTime();
  };

  // Get today's date string (YYYY-MM-DD format)
  const getTodayDateString = () => {
    const today = new Date();
    return today.toISOString().split('T')[0]; // Format: YYYY-MM-DD
  };

  // Load auth data and check punch status
  useEffect(() => {
    const loadAuth = async () => {
      try {
        const savedToken = await AsyncStorage.getItem('token');
        const savedEmpCode = await AsyncStorage.getItem('username');
        const savedPunchStatus = await AsyncStorage.getItem('isPunchedIn');
        const savedPunchTime = await AsyncStorage.getItem('lastPunchTime');
        const savedPunchDate = await AsyncStorage.getItem('lastPunchDate');

        if (!savedToken || !savedEmpCode) {
          Alert.alert('Session Expired', 'Please login again');
          navigation.replace('Login');
          return;
        }

        setToken(savedToken);
        setEmployeeCode(savedEmpCode);

        // Check if it's a new day
        if (isNewDay(savedPunchDate)) {
          // New day - reset punch status
          console.log('New day detected - resetting punch status');
          await AsyncStorage.removeItem('isPunchedIn');
          await AsyncStorage.removeItem('lastPunchTime');
          await AsyncStorage.removeItem('lastPunchDate');
          setIsPunchedIn(false);
          setCanPunchIn(true);
          setLastPunchTime(null);
          setLastPunchDate(null);
        } else {
          // Same day - restore previous state
          if (savedPunchStatus === 'true') {
            setIsPunchedIn(true);
            setCanPunchIn(false); // Already punched in today
          }
          if (savedPunchTime) {
            setLastPunchTime(savedPunchTime);
          }
          if (savedPunchDate) {
            setLastPunchDate(savedPunchDate);
          }
        }

        console.log('Loaded Employee Code:', savedEmpCode);
      } catch (error) {
        console.error('Auth loading error:', error);
      }
    };
    loadAuth();
  }, [navigation]);

  // Check for midnight reset every minute
  useEffect(() => {
    const checkMidnightReset = setInterval(() => {
      if (lastPunchDate && isNewDay(lastPunchDate)) {
        console.log('Midnight passed - resetting punch status');
        setIsPunchedIn(false);
        setCanPunchIn(true);
        setLastPunchTime(null);
        setLastPunchDate(null);
        AsyncStorage.removeItem('isPunchedIn');
        AsyncStorage.removeItem('lastPunchTime');
        AsyncStorage.removeItem('lastPunchDate');
      }
    }, 60000); // Check every minute

    return () => clearInterval(checkMidnightReset);
  }, [lastPunchDate]);

  // Animations
  const startEntranceAnimations = useCallback(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  const startButtonPulse = useCallback(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(buttonPulseAnim, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
        Animated.timing(buttonPulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
      ]),
    ).start();
  }, [buttonPulseAnim]);

  // Location permission
  const requestLocationPermission = async () => {
    if (Platform.OS !== 'android') return true;

    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission Required',
          message:
            'This app needs access to your location to record attendance.',
          buttonPositive: 'Allow',
          buttonNegative: 'Deny',
        },
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.error('Permission error:', err);
      return false;
    }
  };

  // Get current location
  const getLocation = useCallback(async () => {
    const hasPerm =
      Platform.OS === 'android' ? await requestLocationPermission() : true;

    if (!hasPerm) {
      Alert.alert(
        'Permission Required',
        'Location access is required to record attendance.',
        [{text: 'OK', onPress: () => navigation.goBack()}],
      );
      return;
    }

    setLoadingLocation(true);

    Geolocation.getCurrentPosition(
      pos => {
        const {latitude, longitude} = pos.coords;
        setLocation({latitude, longitude});
        setLoadingLocation(false);
        getAddressFromCoordinates(latitude, longitude);
      },
      err => {
        console.error('Location error:', err);
        Alert.alert(
          'Location Error',
          'Unable to get your location. Please check your GPS settings.',
        );
        setLoadingLocation(false);
      },
      {enableHighAccuracy: true, timeout: 20000, maximumAge: 10000},
    );
  }, [navigation]);

  // Reverse geocoding
  const getAddressFromCoordinates = async (latitude, longitude) => {
    try {
      setLoadingAddress(true);
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
        {headers: {'User-Agent': 'AttendanceApp/1.0'}},
      );

      const data = await response.json();
      setCurrentAddress(
        data.display_name || `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
      );
    } catch (err) {
      console.error('Geocoding error:', err);
      setCurrentAddress(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
    } finally {
      setLoadingAddress(false);
    }
  };

  // Initialize
  useEffect(() => {
    const init = async () => {
      await getLocation();
      startEntranceAnimations();
      startButtonPulse();
    };
    init();
  }, []);

  // Validation
  const validatePunchData = () => {
    if (!employeeCode) {
      Alert.alert(
        'Validation Failed',
        'Employee code is missing. Please login again.',
      );
      return false;
    }

    if (!location.latitude || !location.longitude) {
      Alert.alert(
        'Validation Failed',
        'Unable to get your location. Please try again.',
      );
      return false;
    }

    if (!currentAddress) {
      Alert.alert('Validation Failed', 'Please wait for address to load.');
      return false;
    }

    return true;
  };

  // Get time until midnight
  const getTimeUntilMidnight = () => {
    const now = new Date();
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0);

    const diff = midnight - now;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    return `${hours}h ${minutes}m`;
  };

  // Punch In/Out API call
  const postPunchData = async () => {
    // Check if trying to punch in when already punched in today
    if (!isPunchedIn && !canPunchIn) {
      Alert.alert(
        'Already Punched In Today',
        `You have already punched in today. You can punch in again after midnight.\n\nTime until reset: ${getTimeUntilMidnight()}`,
        [{text: 'OK'}],
      );
      return;
    }

    if (!validatePunchData()) return;
    if (!token) {
      Alert.alert('Session Expired', 'Please login again');
      navigation.replace('Login');
      return;
    }

    setPunchLoading(true);

    try {
      // Determine endpoint and body based on current state
      const endpoint = isPunchedIn ? 'PunchOut' : 'PunchIn';
      const url = `https://sales.tranzol.com/api/HR/PunchAttendance/${endpoint}`;

      const body = isPunchedIn
        ? {
            EmployeeCode: employeeCode,
            PunchOutAddress: currentAddress,
          }
        : {
            EmployeeCode: employeeCode,
            PunchInAddress: currentAddress,
          };

      console.log('Punch Request:', {
        url,
        body,
        token: token.substring(0, 20) + '...',
      });

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token,
        },
        body: JSON.stringify(body),
      });

      const resultText = await response.text();
      console.log('Response:', resultText);

      let result;
      try {
        result = JSON.parse(resultText);
      } catch (e) {
        // If response is not JSON, treat it as success if status is ok
        if (response.ok) {
          result = {success: true, message: resultText};
        } else {
          throw new Error(resultText || 'Punch failed');
        }
      }

      if (!response.ok || result.success === false) {
        throw new Error(result.message || 'Punch failed');
      }

      // Success - update state
      const now = new Date();
      const timeString = now.toLocaleString();
      const dateString = getTodayDateString();
      const action = isPunchedIn ? 'Punch Out' : 'Punch In';
      const newPunchState = !isPunchedIn;

      setIsPunchedIn(newPunchState);
      setLastPunchTime(timeString);
      setLastPunchDate(dateString);

      // If punching IN, disable further punch ins until midnight
      if (!isPunchedIn) {
        setCanPunchIn(false);
      }

      // Save punch state to AsyncStorage
      await AsyncStorage.setItem('isPunchedIn', newPunchState.toString());
      await AsyncStorage.setItem('lastPunchTime', timeString);
      await AsyncStorage.setItem('lastPunchDate', dateString);

      playSuccessSound();

      Alert.alert('✅ Success', `${action} successful at ${timeString}`);
    } catch (error) {
      console.error('Punch Error:', error);
      Alert.alert(
        'Error',
        error.message || 'Something went wrong. Please try again.',
      );
    } finally {
      setPunchLoading(false);
    }
  };

  // Determine button state
  const getButtonState = () => {
    if (punchLoading || loadingLocation || loadingAddress) {
      return 'loading';
    }
    if (isPunchedIn) {
      return 'punchOut'; // Can punch out
    }
    if (!canPunchIn) {
      return 'disabled'; // Already punched in today, waiting for midnight
    }
    return 'punchIn'; // Can punch in
  };

  const buttonState = getButtonState();

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />*/}

      <Animated.View
        style={[
          styles.container,
          {opacity: fadeAnim, transform: [{translateY: slideAnim}]},
        ]}>
        {/* Map */}
        <View style={styles.mapContainer}>
          <MapView
            ref={mapViewRef}
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            showsUserLocation
            showsMyLocationButton={false}
            region={{
              latitude: location.latitude || 0,
              longitude: location.longitude || 0,
              latitudeDelta: 0.005,
              longitudeDelta: 0.005,
            }}>
            {location.latitude !== 0 && (
              <Marker
                coordinate={location}
                title="Your Location"
                description={
                  isPunchedIn
                    ? 'Punched In'
                    : canPunchIn
                    ? 'Ready to Punch In'
                    : 'Already Punched In Today'
                }
              />
            )}
          </MapView>

          {/* Refresh Button */}
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={getLocation}
            disabled={loadingLocation}
            activeOpacity={0.7}>
            <LinearGradient
              colors={['#0118D8', '#3F51FF']}
              style={styles.refreshButtonGradient}>
              <Icon
                name={loadingLocation ? 'loading' : 'crosshairs-gps'}
                size={20}
                color="#fff"
              />
            </LinearGradient>
          </TouchableOpacity>

          {/* GPS Status Badge */}
          <View style={styles.locationBadge}>
            <View style={styles.locationBadgeContent}>
              <View
                style={[
                  styles.accuracyDot,
                  !loadingLocation && styles.accuracyDotActive,
                ]}
              />
              <Text style={styles.locationBadgeText}>
                {loadingLocation ? 'Locating...' : 'GPS Active'}
              </Text>
            </View>
          </View>
        </View>

        {/* Info Cards */}
        <ScrollView
          style={styles.infoContainer}
          showsVerticalScrollIndicator={false}>
          <View style={styles.infoCardsContainer}>
            {/* Status Card */}
            <InfoCard
              icon={
                isPunchedIn
                  ? 'clock-check'
                  : !canPunchIn
                  ? 'clock-alert'
                  : 'clock-outline'
              }
              iconColors={
                isPunchedIn
                  ? ['#10B981', '#059669']
                  : !canPunchIn
                  ? ['#F59E0B', '#D97706']
                  : ['#6B7280', '#4B5563']
              }
              title={
                isPunchedIn
                  ? 'Status: Punched In'
                  : !canPunchIn
                  ? 'Status: Completed'
                  : 'Status: Ready'
              }
              value={
                isPunchedIn
                  ? `Working since ${lastPunchTime || 'today'}`
                  : !canPunchIn
                  ? `Punched in today. Reset in ${getTimeUntilMidnight()}`
                  : 'Ready to start work session'
              }
              valueStyle={{fontSize: 14, lineHeight: 20}}
            />

            {/* Last Action Card */}
            {lastPunchTime && (
              <InfoCard
                icon="clock-time-eight"
                iconColors={['#3B82F6', '#2563EB']}
                title="Last Punch Time"
                value={lastPunchTime}
                valueStyle={{fontSize: 16}}
              />
            )}

            {/* Employee Code Card */}
            <InfoCard
              icon="badge-account"
              iconColors={['#3B82F6', '#2563EB']}
              title="Employee Code"
              value={employeeCode || 'Loading...'}
            />

            {/* Location Card */}
            <View style={styles.infoCard}>
              <LinearGradient
                colors={['#ffffff', '#fafafa']}
                style={styles.infoCardGradient}>
                <View style={styles.infoCardHeader}>
                  <View style={styles.infoCardIconContainer}>
                    <LinearGradient
                      colors={['#F59E0B', '#D97706']}
                      style={styles.infoCardIcon}>
                      <Icon name="map-marker" size={18} color="#fff" />
                    </LinearGradient>
                  </View>
                  <Text style={styles.infoCardTitle}>Current Location</Text>
                </View>
                {loadingAddress ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="small" color="#8B5CF6" />
                    <Text style={styles.loadingText}>Getting address...</Text>
                  </View>
                ) : (
                  <Text style={styles.infoCardValueAddress}>
                    {currentAddress || 'Waiting for location...'}
                  </Text>
                )}
              </LinearGradient>
            </View>

            {/* Coordinates Row */}
            <View style={styles.infoCardRow}>
              <SmallInfoCard
                icon="latitude"
                iconColors={['#10B981', '#059669']}
                title="Latitude"
                value={
                  loadingLocation ? (
                    <ActivityIndicator size="small" color="#3B82F6" />
                  ) : (
                    location.latitude.toFixed(6)
                  )
                }
              />
              <SmallInfoCard
                icon="longitude"
                iconColors={['#3B82F6', '#2563EB']}
                title="Longitude"
                value={
                  loadingLocation ? (
                    <ActivityIndicator size="small" color="#3B82F6" />
                  ) : (
                    location.longitude.toFixed(6)
                  )
                }
              />
            </View>
          </View>
        </ScrollView>

        {/* Punch Button */}
        <View style={styles.actionsContainer}>
          <Animated.View
            style={{
              transform: [
                {scale: buttonState === 'disabled' ? 1 : buttonPulseAnim},
              ],
            }}>
            <TouchableOpacity
              style={[
                styles.actionButton,
                buttonState === 'loading' && styles.buttonDisabled,
                buttonState === 'disabled' && styles.buttonDisabled,
              ]}
              onPress={postPunchData}
              disabled={buttonState === 'loading' || buttonState === 'disabled'}
              activeOpacity={0.9}>
              <LinearGradient
                colors={
                  buttonState === 'loading'
                    ? ['#D1D5DB', '#9CA3AF']
                    : buttonState === 'disabled'
                    ? ['#D1D5DB', '#9CA3AF']
                    : buttonState === 'punchOut'
                    ? ['#EF4444', '#DC2626', '#B91C1C']
                    : ['#10B981', '#059669', '#047857']
                }
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}
                style={styles.actionButtonGradient}>
                {buttonState === 'loading' ? (
                  <>
                    <ActivityIndicator size="small" color="#fff" />
                    <Text style={styles.actionButtonText}>Processing...</Text>
                  </>
                ) : buttonState === 'disabled' ? (
                  <>
                    <Icon name="clock-alert" size={24} color="#fff" />
                    <Text style={styles.actionButtonText}>
                      Come Back Tomorrow
                    </Text>
                  </>
                ) : (
                  <>
                    <Icon
                      name={buttonState === 'punchOut' ? 'logout' : 'login'}
                      size={24}
                      color="#fff"
                    />
                    <Text style={styles.actionButtonText}>
                      {buttonState === 'punchOut' ? 'Punch Out' : 'Punch In'}
                    </Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          <Text style={styles.infoText}>
            {buttonState === 'punchOut'
              ? 'Tap to end your work session'
              : buttonState === 'disabled'
              ? `Attendance marked for today. Reset at midnight.`
              : 'Tap to start your work session'}
          </Text>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
};

// Reusable Info Card Component
const InfoCard = ({icon, iconColors, title, value, valueStyle}) => (
  <View style={styles.infoCard}>
    <LinearGradient
      colors={['#ffffff', '#fafafa']}
      style={styles.infoCardGradient}>
      <View style={styles.infoCardHeader}>
        <View style={styles.infoCardIconContainer}>
          <LinearGradient colors={iconColors} style={styles.infoCardIcon}>
            <Icon name={icon} size={18} color="#fff" />
          </LinearGradient>
        </View>
        <Text style={styles.infoCardTitle}>{title}</Text>
      </View>
      <Text style={[styles.infoCardValue, valueStyle]}>{value}</Text>
    </LinearGradient>
  </View>
);

// Reusable Small Info Card Component
const SmallInfoCard = ({icon, iconColors, title, value}) => (
  <View style={[styles.infoCard, styles.smallInfoCard]}>
    <LinearGradient
      colors={['#ffffff', '#fafafa']}
      style={styles.infoCardGradient}>
      <View style={styles.infoCardHeader}>
        <View style={styles.infoCardIconContainer}>
          <LinearGradient
            colors={iconColors}
            style={[styles.infoCardIcon, styles.smallIcon]}>
            <Icon name={icon} size={14} color="#fff" />
          </LinearGradient>
        </View>
        <Text style={styles.infoCardTitleSmall}>{title}</Text>
      </View>
      <Text style={styles.infoCardValueSmall}>{value}</Text>
    </LinearGradient>
  </View>
);

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  container: {
    flex: 1,
  },
  mapContainer: {
    height: 280,
    margin: 16,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  map: {
    flex: 1,
  },
  refreshButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  refreshButtonGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationBadge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  locationBadgeContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  accuracyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#9CA3AF',
    marginRight: 8,
  },
  accuracyDotActive: {
    backgroundColor: '#10B981',
  },
  locationBadgeText: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '600',
  },
  infoContainer: {
    flex: 1,
  },
  infoCardsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  infoCard: {
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  infoCardGradient: {
    padding: 16,
  },
  infoCardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12,
  },
  smallInfoCard: {
    flex: 1,
  },
  infoCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoCardIconContainer: {
    marginRight: 10,
  },
  infoCardIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  smallIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  infoCardTitle: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '600',
  },
  infoCardTitleSmall: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  infoCardValue: {
    fontSize: 18,
    color: '#111827',
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  infoCardValueAddress: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
    lineHeight: 20,
  },
  infoCardValueSmall: {
    fontSize: 15,
    color: '#111827',
    fontWeight: '600',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loadingText: {
    fontSize: 14,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  actionsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    paddingTop: 12,
  },
  actionButton: {
    height: 56,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  actionButtonGradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  buttonDisabled: {
    shadowOpacity: 0.05,
    elevation: 2,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  infoText: {
    textAlign: 'center',
    marginTop: 12,
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: '500',
  },
});

export default Punch;
