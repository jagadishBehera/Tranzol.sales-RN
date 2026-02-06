import React, {useState, useMemo, useCallback, useEffect, memo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';

/* ---------------- CONSTANTS ---------------- */

const TABS = ['ALL', 'Pending', 'Approved', 'Rejected'];

/* ---------------- SCREEN ---------------- */

export default function LeaveHomeScreen({navigation}) {
  const [activeTab, setActiveTab] = useState('ALL');
  const [holidays, setHolidays] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [leavesLoading, setLeavesLoading] = useState(false);

  /* ---------- FETCH HOLIDAYS ---------- */
  useEffect(() => {
    fetchHolidays();
    fetchLeaveHistory();
  }, []);

  const fetchHolidays = async () => {
    try {
      setLoading(true);

      const token = await AsyncStorage.getItem('token');

      if (!token) {
        console.warn('Token not found');
        setLoading(false);
        return;
      }

      const response = await fetch(
        'https://sales.tranzol.com/api/HR/Holiday/GetAll',
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: token,
          },
        },
      );

      const data = await response.json();

      if (data && data.holiday) {
        const formatted = data.holiday.map(item => ({
          id: `${item.HolidayName}-${item.FromDate}`, // unique key
          name: item.HolidayName,
          date:
            item.FromDate === item.ToDate
              ? item.FromDate
              : `${item.FromDate} to ${item.ToDate}`,
          isRestricted: item.IsRestricted,
          remarks: item.Remarks,
        }));

        setHolidays(formatted);
      }
    } catch (error) {
      console.error('Holiday API error:', error);
    } finally {
      setLoading(false);
    }
  };

  /* ---------- FETCH LEAVE HISTORY ---------- */
  const fetchLeaveHistory = async () => {
    try {
      setLeavesLoading(true);
      const employeeCode = await AsyncStorage.getItem('username');
      const token = await AsyncStorage.getItem('token');

      if (!token || !employeeCode) {
        console.warn('Token or employee code not found');
        return;
      }

      const response = await fetch(
        `https://sales.tranzol.com/api/HR/Leave?EmployeeCode=${employeeCode}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: token,
          },
        },
      );

      const data = await response.json();
      console.log('Leave API response:', data);

      if (data?.Success && data?.LeaveRequests) {
        const formattedLeaves = data.LeaveRequests.map((item, index) => ({
          id: `${item.EmployeeCode}-${item.FromDate}-${index}`,
          employeeName: item.EmployeeName,
          employeeCode: item.EmployeeCode,
          reason: item.Reason,
          leaveType: item.LeaveType,
          leaveFor: item.LeaveFor,
          leaveIn: item.LeaveIn,
          fromDate: item.FromDate,
          toDate: item.ToDate,
          createDate: item.CreateDate,
          totalDay: item.TotalDay,
          emergencyContactNumber: item.EmergencyContactNumber,
          emergencyContactName: item.EmergencyContactName,
          status: item.LeaveStatus || 'Pending',
        }));

        setLeaves(formattedLeaves);
      }
    } catch (error) {
      console.error('Leave History API error:', error);
    } finally {
      setLeavesLoading(false);
    }
  };


  /* ---------- FILTER LEAVES ---------- */
  const filteredLeaves = useMemo(() => {
    if (activeTab === 'ALL') return leaves;
    return leaves.filter(l => l.status === activeTab);
  }, [activeTab, leaves]);

  const keyExtractor = useCallback(item => item.id, []);

  /* ---------- HANDLE LEAVE CARD PRESS ---------- */
  const handleLeavePress = useCallback(
    leave => {
      navigation.navigate('LeaveSts', {leave});
    },
    [navigation],
  );

  const renderLeave = useCallback(
    ({item}) => (
      <TouchableOpacity
        activeOpacity={0.9}
        style={styles.leaveCard}
        onPress={() => handleLeavePress(item)}>
        <View style={styles.leaveHeader}>
          <View>
            <Text style={styles.primary}>{item.leaveType}</Text>
            <Text style={[styles.secondary, {marginTop: 4}]}>
              {item.reason}
            </Text>
            <View style={styles.dateContainer}>
              <Ionicons name="calendar-outline" size={14} color="#94a3b8" />
              <Text
                style={
                  styles.secondary
                }>{` ${item.fromDate} to ${item.toDate}`}</Text>
            </View>
          </View>
          <Status status={item.status} />
        </View>

        <View style={styles.leaveFooter}>
          <View style={styles.leaveDetails}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Duration:</Text>
              <Text style={styles.detailValue}>{item.totalDay} days</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Type:</Text>
              <Text style={styles.detailValue}>
                {item.leaveFor} - {item.leaveIn}
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
        </View>
      </TouchableOpacity>
    ),
    [handleLeavePress],
  );

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={filteredLeaves}
        keyExtractor={keyExtractor}
        renderItem={renderLeave}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <Header
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            holidays={holidays}
            loading={loading}
          />
        }
        ListEmptyComponent={
          leavesLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#0118D8" />
              <Text style={styles.loadingText}>Loading leave history...</Text>
            </View>
          ) : (
            <EmptyState />
          )
        }
        refreshing={leavesLoading}
        onRefresh={fetchLeaveHistory}
      />
    </SafeAreaView>
  );
}

/* ---------------- HEADER ---------------- */

const Header = memo(({activeTab, setActiveTab, holidays, loading}) => (
  <View>
    <Section title="Upcoming Holidays" />

    <View style={styles.sectionCard}>
      {loading ? (
        <ActivityIndicator size="small" />
      ) : holidays.length === 0 ? (
        <Text style={styles.secondary}>No holidays found</Text>
      ) : (
        holidays.map((item, index) => (
          <HolidayRow
            key={item.id}
            item={item}
            isLast={index === holidays.length - 1}
            highlight={index === 0}
          />
        ))
      )}
    </View>

    <Section title="Leave History" />

    <View style={styles.sectionCard}>
      <View style={styles.tabs}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}>
            <Text
              style={[
                styles.tabText,
                activeTab === tab && styles.tabTextActive,
              ]}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  </View>
));

/* ---------------- REUSABLE ---------------- */

const Section = ({title}) => (
  <View style={styles.sectionHeaderContainer}>
    <Text style={styles.sectionHeader}>{title}</Text>
    <TouchableOpacity>
      <Text style={styles.seeAllText}>See All</Text>
    </TouchableOpacity>
  </View>
);

const HolidayRow = memo(({item, isLast, highlight}) => (
  <>
    <View style={styles.row}>
      <View style={styles.holidayInfo}>
        <View style={[styles.dateBadge, highlight && styles.nextHolidayBadge]}>
          <Text style={styles.dateText}>{item.date}</Text>
        </View>
        <Text style={styles.primary}>{item.name}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#cbd5e1" />
    </View>
    {!isLast && <View style={styles.divider} />}
  </>
));

const Status = memo(({status}) => {
  // Map API status to display status
  const statusMap = {
    '': 'Pending',
    P: 'Pending',
    A: 'Approved',
    R: 'Rejected',
    Pending: 'Pending',
    Approved: 'Approved',
    Rejected: 'Rejected',
  };

  const displayStatus = statusMap[status] || 'Pending';

  const colors = {
    Approved: '#10b981',
    Rejected: '#ef4444',
    Pending: '#f59e0b',
  };
  const color = colors[displayStatus] || '#64748b';

  return (
    <View style={[styles.status]}>
      <View style={[styles.statusDot, {backgroundColor: color}]} />
      <Text style={[styles.statusText, {color}]}>{displayStatus}</Text>
    </View>
  );
});

const EmptyState = () => (
  <View style={styles.emptyContainer}>
    <Ionicons name="leaf-outline" size={64} color="#cbd5e1" />
    <Text style={styles.emptyText}>No leaves found</Text>
    <Text style={styles.emptySubtext}>
      Apply for a new leave to get started
    </Text>
  </View>
);

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: '#f8fafc'},
  listContent: {paddingHorizontal: 16, paddingBottom: 32},

  sectionHeaderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    marginBottom: 12,
  },
  sectionHeader: {fontSize: 18, fontWeight: '800', color: '#0f172a'},
  seeAllText: {fontSize: 13, fontWeight: '700', color: '#0118D8'},

  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 16,
    elevation: 3,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },

  holidayInfo: {flexDirection: 'row', alignItems: 'center'},
  dateBadge: {
    minWidth: 56,
    alignItems: 'center',
    backgroundColor: '#0118D8',
    borderRadius: 10,
    marginRight: 12,
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  nextHolidayBadge: {backgroundColor: '#0118D8'},
  dateText: {fontSize: 12, fontWeight: '800', color: '#fff'},
  divider: {height: 1, backgroundColor: '#f1f5f9'},

  primary: {fontSize: 15, fontWeight: '700', color: '#0f172a'},
  secondary: {fontSize: 13, color: '#64748b'},

  leaveCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    marginTop: 12,
    elevation: 2,
  },

  leaveHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  dateContainer: {flexDirection: 'row', marginTop: 6},

  leaveFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },

  leaveDetails: {
    flex: 1,
  },

  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },

  detailLabel: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '600',
    marginRight: 6,
  },

  detailValue: {
    fontSize: 13,
    color: '#0f172a',
    fontWeight: '700',
  },

  footerText: {fontSize: 13, fontWeight: '600', color: '#64748b'},

  status: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  statusDot: {width: 8, height: 8, borderRadius: 4, marginRight: 6},
  statusText: {fontSize: 12, fontWeight: '700'},

  tabs: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderRadius: 14,
    padding: 4,
  },
  tab: {flex: 1, paddingVertical: 10, alignItems: 'center'},
  tabActive: {backgroundColor: '#fff', borderRadius: 14},
  tabText: {fontSize: 13, color: '#64748b'},
  tabTextActive: {color: '#0f172a', fontWeight: '800'},

  emptyContainer: {alignItems: 'center', paddingVertical: 80},
  emptyText: {fontSize: 16, fontWeight: '700', color: '#94a3b8'},
  emptySubtext: {fontSize: 14, color: '#cbd5e1'},

  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 80,
  },
  loadingText: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 12,
  },
});
