import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const LeaveDetailsScreen = ({ route, navigation }) => {
  const { leave } = route.params;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#0f172a" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Leave Details</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.detailsCard}>
          {/* Status Badge */}
          <View style={[styles.statusContainer, getStatusStyle(leave.status)]}>
            <Text style={styles.statusText}>
              {leave.status === 'P' ? 'Pending' : 
               leave.status === 'A' ? 'Approved' : 
               leave.status === 'R' ? 'Rejected' : leave.status}
            </Text>
          </View>

          {/* Leave Type */}
          <View style={styles.section}>
            <Text style={styles.label}>Leave Type</Text>
            <Text style={styles.value}>{leave.leaveType}</Text>
          </View>

          {/* Reason */}
          <View style={styles.section}>
            <Text style={styles.label}>Reason</Text>
            <Text style={styles.value}>{leave.reason}</Text>
          </View>

          {/* Duration */}
          <View style={styles.rowSection}>
            <View style={styles.rowItem}>
              <Text style={styles.label}>From Date</Text>
              <Text style={styles.value}>{leave.fromDate}</Text>
            </View>
            <View style={styles.rowItem}>
              <Text style={styles.label}>To Date</Text>
              <Text style={styles.value}>{leave.toDate}</Text>
            </View>
            <View style={styles.rowItem}>
              <Text style={styles.label}>Total Days</Text>
              <Text style={styles.value}>{leave.totalDay}</Text>
            </View>
          </View>

          {/* Leave Details */}
          <View style={styles.rowSection}>
            <View style={styles.rowItem}>
              <Text style={styles.label}>Leave For</Text>
              <Text style={styles.value}>{leave.leaveFor}</Text>
            </View>
            <View style={styles.rowItem}>
              <Text style={styles.label}>Leave In</Text>
              <Text style={styles.value}>{leave.leaveIn}</Text>
            </View>
          </View>

          {/* Dates */}
          <View style={styles.rowSection}>
            <View style={styles.rowItem}>
              <Text style={styles.label}>Applied On</Text>
              <Text style={styles.value}>{leave.createDate}</Text>
            </View>
          </View>

          {/* Emergency Contact */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Emergency Contact</Text>
            <View style={styles.contactInfo}>
              <Text style={styles.value}>{leave.emergencyContactName}</Text>
              <Text style={styles.secondary}>{leave.emergencyContactNumber}</Text>
            </View>
          </View>

          {/* Approval Details */}
          {(leave.status === 'A' || leave.status === 'R' || leave.status === 'Approved' || leave.status === 'Rejected') && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {leave.status === 'A' || leave.status === 'Approved' ? 'Approval Details' : 'Rejection Details'}
              </Text>
              {leave.approvedBy && (
                <View style={styles.detailRow}>
                  <Text style={styles.label}>
                    {leave.status === 'A' || leave.status === 'Approved' ? 'Approved By' : 'Rejected By'}
                  </Text>
                  <Text style={styles.value}>{leave.approvedBy}</Text>
                </View>
              )}
              {leave.approvedDate && (
                <View style={styles.detailRow}>
                  <Text style={styles.label}>
                    {leave.status === 'A' || leave.status === 'Approved' ? 'Approved On' : 'Rejected On'}
                  </Text>
                  <Text style={styles.value}>{leave.approvedDate}</Text>
                </View>
              )}
              {leave.approverRemarks && (
                <View style={styles.detailRow}>
                  <Text style={styles.label}>Remarks</Text>
                  <Text style={styles.value}>{leave.approverRemarks}</Text>
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const getStatusStyle = (status) => {
  const statusMap = {
    '': { backgroundColor: '#fef3c7', color: '#d97706' },
    'P': { backgroundColor: '#fef3c7', color: '#d97706' },
    'A': { backgroundColor: '#d1fae5', color: '#059669' },
    'R': { backgroundColor: '#fee2e2', color: '#dc2626' },
    'Pending': { backgroundColor: '#fef3c7', color: '#d97706' },
    'Approved': { backgroundColor: '#d1fae5', color: '#059669' },
    'Rejected': { backgroundColor: '#fee2e2', color: '#dc2626' },
  };
  
  return statusMap[status] || statusMap['Pending'];
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  detailsCard: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 18,
    padding: 20,
    elevation: 3,
  },
  statusContainer: {
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    marginBottom: 24,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '700',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 12,
  },
  rowSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  rowItem: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 4,
    fontWeight: '600',
  },
  value: {
    fontSize: 16,
    color: '#0f172a',
    fontWeight: '700',
  },
  secondary: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 2,
  },
  contactInfo: {
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 12,
  },
  detailRow: {
    marginBottom: 12,
  },
});

export default LeaveDetailsScreen;