import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  PermissionsAndroid,
  Alert,
  ActivityIndicator,
  StyleSheet,
  Animated,
  Easing,
  Dimensions,
  Platform
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AntDesign from 'react-native-vector-icons/AntDesign';
import LinearGradient from 'react-native-linear-gradient';
import LottieView from 'lottie-react-native';

import Header from '../component/Header';
import PunchBtn from '../component/PunchBtn';
import HomeCards from '../component/HomeCards';

const { width, height } = Dimensions.get('window');
const isIOS = Platform.OS === 'ios';

const Home = (route) => {
  const [lastActionData, setLastActionData] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const [lastUpdateTime, setLastUpdateTime] = useState('');
  const navigation = useNavigation();
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const refreshAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Pulse animation for last action indicator
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // Fade in animation
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Request location permission
  useEffect(() => {
    const requestLocationPermission = async () => {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: '📍 Location Access',
            message: 'Enable location access for accurate attendance tracking',
            buttonNeutral: 'Later',
            buttonNegative: 'Deny',
            buttonPositive: 'Allow',
          }
        );

        if (granted === 'granted') {
          console.log('Location permission granted');
        } else {
          console.log('Location permission denied');
          Alert.alert(
            'Location Required',
            'Please enable location access in settings for full functionality.',
            [{ text: 'OK', style: 'default' }]
          );
        }
      } catch (err) {
        console.error('Permission error:', err);
      }
    };

    if (Platform.OS === 'android') {
      requestLocationPermission();
    }
    
    RefreshLastAction();
  }, []);

  // Update on focus
  useFocusEffect(
    React.useCallback(() => {
      RefreshLastAction();
    }, [])
  );

  // Update from route params
  useEffect(() => {
    if (route.params?.lastPunchIn) {
      setLastActionData(route.params.lastPunchIn);
      setLastUpdateTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }
  }, [route.params?.lastPunchIn]);

  const handleScroll = (event) => {
    const { contentOffset } = event.nativeEvent;
    setIsScrolling(contentOffset.y > 10);
  };

  const RefreshLastAction = async () => {
    try {
      setIsLoading(true);
      
      // Animate refresh button
      Animated.sequence([
        Animated.timing(refreshAnim, {
          toValue: 0.8,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.spring(refreshAnim, {
          toValue: 1,
          friction: 3,
          tension: 40,
          useNativeDriver: true,
        }),
      ]).start();

      const data = await AsyncStorage.getItem('lastPunchIn');
      const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      if (data) {
        console.log('Retrieved Last Punch Data:', data);
        
        try {
          const [actionType, dateTime] = data.split(': ');
          
          if (actionType && dateTime) {
            const date = new Date(dateTime);
            const now = new Date();
            const diffMs = now - date;
            const diffMins = Math.floor(diffMs / 60000);
            
            let timeString;
            if (diffMins < 1) {
              timeString = 'Just now';
            } else if (diffMins < 60) {
              timeString = `${diffMins} min ago`;
            } else if (diffMins < 1440) {
              const hours = Math.floor(diffMins / 60);
              timeString = `${hours} hour${hours > 1 ? 's' : ''} ago`;
            } else {
              timeString = date.toLocaleDateString();
            }
            
            const formattedTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            setLastActionData(`${actionType} at ${formattedTime}`);
          } else {
            setLastActionData('No attendance record found');
          }
        } catch (parseError) {
          console.error('Parse error:', parseError);
          setLastActionData('Data format error');
        }
      } else {
        setLastActionData('No attendance record yet');
      }
      
      setLastUpdateTime(currentTime);
      
    } catch (error) {
      console.error('Error fetching data:', error);
      setLastActionData('Error loading data');
      Alert.alert(
        'Connection Error',
        'Unable to fetch latest data. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

  return (
    <LinearGradient
      colors={['#f8f5ff', '#f0e9ff']}
      style={styles.container}
    >
      {/* Animated Header Section */}
      <Animated.View 
        style={[
          styles.headerContainer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <Header />
        
        {/* Welcome Banner */}
        <View style={styles.welcomeBanner}>
          <View style={styles.welcomeTextContainer}>
            <Text style={styles.welcomeText}>Welcome Back!</Text>
            <Text style={styles.welcomeSubtext}>Ready for another productive day?</Text>
          </View>
          <View style={styles.dateBadge}>
            <Text style={styles.dateText}>
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'short', 
                day: 'numeric', 
                month: 'short' 
              })}
            </Text>
          </View>
        </View>
      </Animated.View>

      {/* Last Action Card */}
      <Animated.View 
        style={[
          styles.lastActionCard,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <LinearGradient
          colors={['#0118D8', '#3F51FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientBackground}
        >
          {/* Card Header */}
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleContainer}>
              <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                <AntDesign name="clockcircle" size={20} color="#ffffff" />
              </Animated.View>
              <Text style={styles.cardTitle}>LAST ACTION</Text>
            </View>
            
            <View style={styles.timeIndicator}>
              <AntDesign name="checkcircle" size={14} color="#a8e6cf" />
              <Text style={styles.updateTime}>
                {lastUpdateTime ? `Updated ${lastUpdateTime}` : ''}
              </Text>
            </View>
          </View>

          {/* Action Display */}
          <View style={styles.actionDisplay}>
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color="#ffffff" />
                <Text style={styles.loadingText}>Updating...</Text>
              </View>
            ) : (
              <View style={styles.actionContent}>
                <AntDesign 
                  name="checkcircleo" 
                  size={22} 
                  color="#ffffff" 
                  style={styles.actionIcon}
                />
                <Text style={styles.actionText} numberOfLines={2}>
                  {lastActionData || 'No attendance record yet'}
                </Text>
              </View>
            )}
          </View>

          {/* Refresh Button */}
          <View style={styles.cardFooter}>
            <AnimatedTouchableOpacity
              onPress={RefreshLastAction}
              style={[
                styles.refreshButton,
                {
                  transform: [{ scale: refreshAnim }]
                }
              ]}
              activeOpacity={0.6}
            >
              <LinearGradient
                colors={['#ffffff', '#f8f9fa']}
                style={styles.refreshGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <AntDesign name="reload1" size={20} color="#0118D8" />
                <Text style={styles.refreshText}>REFRESH</Text>
              </LinearGradient>
            </AnimatedTouchableOpacity>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Scrollable Content */}
      <Animated.View 
        style={[
          styles.scrollContainer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <Text style={styles.quickAccessTitle}>Quick Access</Text>
        <Text style={styles.quickAccessSubtitle}>Everything you need in one place</Text>
        
        <ScrollView
          onScroll={handleScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
        >
          <HomeCards />
          


        </ScrollView>
      </Animated.View>

      {/* Punch Button */}
      <PunchBtn isScrolling={isScrolling} />
    </LinearGradient>
  );
};

// Enhanced Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    backgroundColor: 'transparent',
    // paddingTop: isIOS ? 50 : 30,
    // paddingHorizontal: 20,
  },
  welcomeBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 10,
    paddingHorizontal: 20,
  },
  welcomeTextContainer: {
    flex: 1,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: '800',
    color: '#2d3436',
    letterSpacing: -0.5,
  },
  welcomeSubtext: {
    fontSize: 16,
    color: '#636e72',
    marginTop: 4,
    fontWeight: '500',
  },
  dateBadge: {
    backgroundColor: 'rgba(255,255,255,0.85)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(106, 17, 203, 0.2)',
  },
  dateText: {
    color: '#0118D8',
    fontWeight: '600',
    fontSize: 14,
  },
  lastActionCard: {
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 20,
    borderRadius: 24,
    shadowColor: '#0118D8',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  gradientBackground: {
    borderRadius: 24,
    padding: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  cardTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
    marginLeft: 10,
    letterSpacing: 0.5,
  },
  timeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  updateTime: {
    fontSize: 12,
    color: '#dfe6e9',
    marginLeft: 6,
    fontWeight: '500',
  },
  actionDisplay: {
    minHeight: 50,
    justifyContent: 'center',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingText: {
    color: '#ffffff',
    marginLeft: 10,
    fontSize: 14,
    fontWeight: '500',
  },
  actionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionIcon: {
    marginRight: 12,
  },
  actionText: {
    fontSize: 18,
    color: '#ffffff',
    fontWeight: '600',
    flex: 1,
    lineHeight: 24,
  },
  cardFooter: {
    marginTop: 20,
  },
  refreshButton: {
    alignSelf: 'flex-end',
  },
  refreshGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  refreshText: {
    color: '#0118D8',
    fontWeight: '700',
    fontSize: 14,
    marginLeft: 8,
    letterSpacing: 0.5,
  },
  scrollContainer: {
    flex: 1,
    backgroundColor: '#f8f5ff',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingTop: 25,
    paddingHorizontal: 20,
  },
  quickAccessTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#2d3436',
    marginBottom: 4,
  },
  quickAccessSubtitle: {
    fontSize: 14,
    color: '#636e72',
    marginBottom: 20,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  statsCard: {
    marginTop: 20,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#667eea',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  statsGradient: {
    padding: 20,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 15,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
});

export default Home;