import React, { useState, useEffect, useCallback } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
  FlatList,
  ActivityIndicator,
  Dimensions,
  SafeAreaView,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Feather from 'react-native-vector-icons/Feather';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Constants
const API_ENDPOINTS = {
  TODAY_DETAILS: 'https://hrptc.tranzol.com/MobileAppAPI/TodayPunchInOutDetails',
  DATE_DETAILS: 'https://hrptc.tranzol.com/MobileAppAPI/PunchInOutDetails',
  MONTHWISE_DETAILS: 'https://hrptc.tranzol.com/MobileAppAPI/PunchMonthWiseDetails',
};

const STORAGE_KEYS = {
  EMPLOYEE_ID: 'EmployeeId',
};

const COLORS = {
  primary: '#2563EB',
  primaryLight: '#3B82F6',
  secondary: '#10B981',
  danger: '#EF4444',
  warning: '#F59E0B',
  light: '#F8FAFC',
  dark: '#1F2937',
  gray: '#6B7280',
  grayLight: '#E5E7EB',
  grayLighter: '#F3F4F6',
  white: '#FFFFFF',
  background: '#F9FAFB',
  border: '#D1D5DB',
};

const AttnHistory = () => {
  // State Management
  const [selectedDate, setSelectedDate] = useState('');
  const [latestReport, setLatestReport] = useState({});
  const [selectedData, setSelectedData] = useState({});
  const [monthwiseData, setMonthwiseData] = useState([]);
  
  // Loading States
  const [loading, setLoading] = useState(false);
  const [monthWiseLoading, setMonthWiseLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  
  // Date Picker States
  const [isStartDatePickerVisible, setStartDatePickerVisible] = useState(false);
  const [isEndDatePickerVisible, setEndDatePickerVisible] = useState(false);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Helper Functions
  const formatDate = useCallback((date) => {
    if (!date) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, []);

  const formatDisplayDate = useCallback((dateString) => {
    if (!dateString) return '';
    const [year, month, day] = dateString.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${day} ${months[parseInt(month) - 1]} ${year}`;
  }, []);

  const formatTimeDisplay = useCallback((timeString) => {
    if (!timeString) return '';
    return timeString.substring(0, 5); 
  }, []);

  const formatDateForAPI = useCallback((dateString) => {
    if (!dateString) return '';
    return `${dateString}-01`;
  }, []);

  // API Call Functions
  const getEmployeeId = async () => {
    try {
      const employeeId = await AsyncStorage.getItem(STORAGE_KEYS.EMPLOYEE_ID);
      if (!employeeId) throw new Error('Employee ID not found');
      return employeeId;
    } catch (error) {
      console.error('Error retrieving Employee ID:', error);
      throw error;
    }
  };

  const fetchLatestReport = async () => {
    try {
      const employeeId = await getEmployeeId();
      const url = `${API_ENDPOINTS.TODAY_DETAILS}?EmployeeId=${employeeId}`;
      const response = await fetch(url);
      const data = await response.json();
      setLatestReport(data.result?.[0] || {});
    } catch (error) {
      console.error('Failed to fetch latest report:', error);
      setLatestReport({});
    }
  };

  const fetchEmployeeDetails = async (date) => {
    if (!date) return;
    try {
      const employeeId = await getEmployeeId();
      const url = `${API_ENDPOINTS.DATE_DETAILS}?EmployeeId=${employeeId}&Date=${date}`;
      const response = await fetch(url);
      const data = await response.json();
      setSelectedData(data.result?.[0] || {});
    } catch (error) {
      console.error('Failed to fetch employee details:', error);
    }
  };

  const fetchMonthwiseAttendance = async () => {
    if (!fromDate || !toDate) {
      Alert.alert('Select Dates', 'Please select both start and end dates');
      return;
    }
    
    if (fromDate > toDate) {
      Alert.alert('Invalid Range', 'Start date must be before end date');
      return;
    }
    
    setMonthWiseLoading(true);
    try {
      const employeeId = await getEmployeeId();
      const startDateParam = formatDateForAPI(fromDate);
      const url = `${API_ENDPOINTS.MONTHWISE_DETAILS}?EmployeeId=${employeeId}&StartDate=${startDateParam}&EndDate=${toDate}`;
      const response = await fetch(url);
      const data = await response.json();
      setMonthwiseData(Array.isArray(data.result) ? data.result : []);
    } catch (error) {
      Alert.alert('Error', 'Failed to load attendance records');
      setMonthwiseData([]);
    } finally {
      setMonthWiseLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchLatestReport();
    setRefreshing(false);
  }, []);

  // Effects
  useEffect(() => {
    fetchLatestReport();
  }, []);

  useEffect(() => {
    if (selectedDate) {
      fetchEmployeeDetails(selectedDate);
    }
  }, [selectedDate]);

  // Date Handlers
  const handleStartDateConfirm = useCallback((date) => {
    const formattedDate = formatDate(date);
    setFromDate(formattedDate);
    setStartDatePickerVisible(false);
  }, [formatDate]);

  const handleEndDateConfirm = useCallback((date) => {
    const formattedDate = formatDate(date);
    setToDate(formattedDate);
    setEndDatePickerVisible(false);
  }, [formatDate]);

  const handleDateSelection = useCallback((dateString) => {
    setSelectedDate(dateString);
  }, []);

  const clearDateRange = useCallback(() => {
    setFromDate('');
    setToDate('');
    setMonthwiseData([]);
  }, []);

  // Component Render Functions
  const PunchTimeCard = ({ title, value, icon, color }) => (
    <View style={styles.timeCard}>
      <View style={[styles.timeCardIcon, { backgroundColor: color }]}>
        <MaterialIcons name={icon} size={20} color={COLORS.white} />
      </View>
      <View style={styles.timeCardContent}>
        <Text style={styles.timeLabel}>{title}</Text>
        <Text style={styles.timeValue}>{value}</Text>
      </View>
    </View>
  );

  const renderMonthItem = ({ item, index }) => (
    <View style={styles.monthItem}>
      <View style={styles.monthItemHeader}>
        <MaterialIcons name="event" size={16} color={COLORS.primary} />
        <Text style={styles.monthItemDate}>
          {item.LogInDate ? formatDisplayDate(item.LogInDate.split(' ')[0]) : 'No Date'}
        </Text>
      </View>
      
      <View style={styles.monthItemTimes}>
        <View style={styles.timeBlock}>
          <View style={styles.timeLabelRow}>
            <View style={[styles.statusDot, { backgroundColor: COLORS.secondary }]} />
            <Text style={styles.timeBlockLabel}>Check In</Text>
          </View>
          <Text style={styles.timeBlockValue}>{formatTimeDisplay(item.LogInTime)}</Text>
        </View>
        
        <View style={styles.timeSeparator} />
        
        <View style={styles.timeBlock}>
          <View style={styles.timeLabelRow}>
            <View style={[styles.statusDot, { backgroundColor: COLORS.danger }]} />
            <Text style={styles.timeBlockLabel}>Check Out</Text>
          </View>
          <Text style={styles.timeBlockValue}>{formatTimeDisplay(item.LogOutTime)}</Text>
        </View>
      </View>
    </View>
  );

  const DateSelectorButton = ({ label, value, onPress }) => (
    <TouchableOpacity 
      style={styles.dateSelectorButton}
      onPress={onPress}
      activeOpacity={0.6}
    >
      <Feather name="calendar" size={16} color={COLORS.primary} />
      <View style={styles.dateSelectorText}>
        <Text style={styles.dateSelectorLabel}>{label}</Text>
        <Text style={[
          styles.dateSelectorValue,
          !value && styles.placeholderText
        ]}>
          {value ? formatDisplayDate(value) : 'Select Date'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} /> */}
      
      <ScrollView 
        style={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
      >


        {/* Today's Attendance */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MaterialIcons name="today" size={20} color={COLORS.dark} />
            <Text style={styles.sectionTitle}>Today's Attendance</Text>
          </View>
          
          <View style={styles.todayCards}>
            <PunchTimeCard
              title="Check In"
              value={formatTimeDisplay(latestReport.LogInTime)}
              icon="login"
              color={COLORS.secondary}
            />
            <PunchTimeCard
              title="Check Out"
              value={formatTimeDisplay(latestReport.LogOutTime)}
              icon="logout"
              color={COLORS.danger}
            />
          </View>
        </View>

        {/* Date Range Selector */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MaterialIcons name="date-range" size={20} color={COLORS.dark} />
            <Text style={styles.sectionTitle}>Select Date Range</Text>
          </View>
          
          <View style={styles.dateRangeCard}>
            <View style={styles.dateRangeInputs}>
              <DateSelectorButton
                label="From Date"
                value={fromDate}
                onPress={() => setStartDatePickerVisible(true)}
              />
              
              <Feather name="arrow-right" size={16} color={COLORS.gray} style={styles.dateArrow} />
              
              <DateSelectorButton
                label="To Date"
                value={toDate}
                onPress={() => setEndDatePickerVisible(true)}
              />
            </View>
            
            <View style={styles.buttonRow}>
              <TouchableOpacity 
                style={[styles.actionButton, styles.clearButton]}
                onPress={clearDateRange}
              >
                <Feather name="x" size={16} color={COLORS.gray} />
                <Text style={styles.clearButtonText}>Clear</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.actionButton, styles.fetchButton]}
                onPress={fetchMonthwiseAttendance}
                disabled={monthWiseLoading}
              >
                {monthWiseLoading ? (
                  <ActivityIndicator size="small" color={COLORS.white} />
                ) : (
                  <>
                    <Feather name="download" size={16} color={COLORS.white} />
                    <Text style={styles.fetchButtonText}>Get Records</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Monthwise Data */}
        {monthwiseData.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <MaterialIcons name="list-alt" size={20} color={COLORS.dark} />
              <Text style={styles.sectionTitle}>Attendance Records</Text>
              <View style={styles.countBadge}>
                <Text style={styles.countText}>{monthwiseData.length}</Text>
              </View>
            </View>
            
            <View style={styles.recordsList}>
              <FlatList
                data={monthwiseData}
                renderItem={renderMonthItem}
                keyExtractor={(_, index) => `record-${index}`}
                scrollEnabled={false}
                showsVerticalScrollIndicator={false}
              />
            </View>
          </View>
        )}

        {/* Calendar */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MaterialIcons name="calendar-today" size={20} color={COLORS.dark} />
            <Text style={styles.sectionTitle}>Select Date</Text>
          </View>
          
          <View style={styles.calendarContainer}>
            <Calendar
              onDayPress={(day) => handleDateSelection(day.dateString)}
              markedDates={{
                [selectedDate]: {
                  selected: true,
                  selectedColor: COLORS.primary,
                  selectedTextColor: COLORS.white,
                },
              }}
              theme={{
                backgroundColor: COLORS.white,
                calendarBackground: COLORS.white,
                textSectionTitleColor: COLORS.gray,
                selectedDayBackgroundColor: COLORS.primary,
                selectedDayTextColor: COLORS.white,
                todayTextColor: COLORS.primary,
                dayTextColor: COLORS.dark,
                textDisabledColor: COLORS.grayLight,
                arrowColor: COLORS.primary,
                monthTextColor: COLORS.dark,
                textDayFontSize: 14,
                textMonthFontSize: 16,
                textDayHeaderFontSize: 13,
              }}
            />
          </View>
        </View>

        {/* Selected Date Details */}
        {selectedDate && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <MaterialIcons name="history" size={20} color={COLORS.dark} />
              <Text style={styles.sectionTitle}>
                {formatDisplayDate(selectedDate)}
              </Text>
            </View>
            
            <View style={styles.todayCards}>
              <PunchTimeCard
                title="Check In"
                value={formatTimeDisplay(selectedData.LogInTime)}
                icon="login"
                color={COLORS.secondary}
              />
              <PunchTimeCard
                title="Check Out"
                value={formatTimeDisplay(selectedData.LogOutTime)}
                icon="logout"
                color={COLORS.danger}
              />
            </View>
          </View>
        )}

        <View style={styles.footer} />
      </ScrollView>

      {/* Date Pickers */}
      <DateTimePickerModal
        isVisible={isStartDatePickerVisible}
        mode="date"
        onConfirm={handleStartDateConfirm}
        onCancel={() => setStartDatePickerVisible(false)}
        maximumDate={new Date()}
      />
      
      <DateTimePickerModal
        isVisible={isEndDatePickerVisible}
        mode="date"
        onConfirm={handleEndDateConfirm}
        onCancel={() => setEndDatePickerVisible(false)}
        maximumDate={new Date()}
        minimumDate={fromDate ? new Date(fromDate) : undefined}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
  },   
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.dark,
  },
  countBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 'auto',
  },
  countText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.white,
  },
  todayCards: {
    flexDirection: 'row',
    gap: 12,
  },
  timeCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  timeCardIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  timeCardContent: {
    alignItems: 'center',
  },
  timeLabel: {
    fontSize: 12,
    color: COLORS.gray,
    fontWeight: '500',
    marginBottom: 4,
  },
  timeValue: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.dark,
  },
  dateRangeCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dateRangeInputs: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  dateSelectorButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.grayLighter,
    borderRadius: 8,
    padding: 12,
    gap: 8,
  },
  dateSelectorText: {
    flex: 1,
  },
  dateSelectorLabel: {
    fontSize: 11,
    color: COLORS.gray,
    fontWeight: '500',
    marginBottom: 2,
  },
  dateSelectorValue: {
    fontSize: 14,
    color: COLORS.dark,
    fontWeight: '600',
  },
  placeholderText: {
    color: COLORS.gray,
    fontWeight: '400',
  },
  dateArrow: {
    marginHorizontal: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    paddingVertical: 12,
    gap: 8,
  },
  clearButton: {
    backgroundColor: COLORS.grayLighter,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray,
  },
  fetchButton: {
    backgroundColor: COLORS.primary,
  },
  fetchButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
  },
  calendarContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  recordsList: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 8,
  },
  monthItem: {
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grayLighter,
  },
  monthItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 6,
  },
  monthItemDate: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.dark,
  },
  monthItemTimes: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeBlock: {
    flex: 1,
  },
  timeLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  timeBlockLabel: {
    fontSize: 12,
    color: COLORS.gray,
    fontWeight: '500',
  },
  timeBlockValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.dark,
  },
  timeSeparator: {
    width: 1,
    height: 32,
    backgroundColor: COLORS.grayLighter,
    marginHorizontal: 16,
  },
  footer: {
    height: 40,
  },
});

export default AttnHistory;