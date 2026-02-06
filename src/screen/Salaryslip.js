import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  Modal,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {generateSalaryPdf} from '../component/pdfGenerator';

const SalarySlip = ({navigation}) => {
  const [salaryData, setSalaryData] = useState([]);
  const [selectedSalary, setSelectedSalary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);

  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const years = Array.from({length: 6}, (_, i) => new Date().getFullYear() - i);

  useEffect(() => {
    fetchSalaryData();
  }, [selectedMonth, selectedYear]);

  const fetchSalaryData = async () => {
    setLoading(true);
    try {
      const mobileNo = await AsyncStorage.getItem('mobileNo');
      const token = await AsyncStorage.getItem('token');
      const empCode = await AsyncStorage.getItem('username');

      if ((!empCode && !mobileNo) || !token) {
        Alert.alert('Session Expired', 'Please login again', [
          {text: 'OK', onPress: () => navigation.replace('newlogin')},
        ]);
        return;
      }

      const response = await fetch(
        `https://sales.tranzol.com/api/HR/EmployeeSalary/GetSalary?EmpCode=${
          empCode || mobileNo
        }&Month=${selectedMonth}&Year=${selectedYear}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: token,
          },
        },
      );

      const result = await response.json();

      if (result.Success && result.Data?.length > 0) {
        const sortedData = result.Data.sort(
          (a, b) =>
            new Date(b.Date.split(' ')[0].split('-').reverse().join('-')) -
            new Date(a.Date.split(' ')[0].split('-').reverse().join('-')),
        );
        setSalaryData(sortedData);
        setSelectedSalary(sortedData[0]);
      } else {
        setSalaryData([]);
        setSelectedSalary(null);
        Alert.alert('No Data', 'No salary data found for selected period');
      }
    } catch (error) {
      Alert.alert('Error', `Failed to fetch salary data: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  console.log("Salary +++++++++++++++++++++++++++++++++++", salaryData);

  const handleDownload = async () => {
    if (!selectedSalary) return;
    setDownloading(true);
    try {
      const result = await generateSalaryPdf(selectedSalary);
      if (result.success) {
        Alert.alert('Success', 'Salary slip downloaded successfully!');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to generate PDF');
    } finally {
      setDownloading(false);
    }
  };

  const formatCurrency = amount => {
    return `₹${parseFloat(amount || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const PickerModal = ({
    visible,
    onClose,
    items,
    selectedValue,
    onSelect,
    title,
  }) => (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}>
        <View style={styles.pickerModal}>
          <View style={styles.pickerHeader}>
            <Text style={styles.pickerTitle}>{title}</Text>
            <TouchableOpacity onPress={onClose}>
              <Icon name="close" size={24} color="#64748b" />
            </TouchableOpacity>
          </View>
          <ScrollView>
            {items.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.pickerItem,
                  selectedValue === item && styles.pickerItemSelected,
                ]}
                onPress={() => {
                  onSelect(item);
                  onClose();
                }}>
                <Text
                  style={[
                    styles.pickerText,
                    selectedValue === item && styles.pickerTextSelected,
                  ]}>
                  {item}
                </Text>
                {selectedValue === item && (
                  <Icon name="check" size={20} color="#0118D8" />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </TouchableOpacity>
    </Modal>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0118D8" />
          <Text style={styles.loadingText}>Loading Salary Details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Period Selector */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Select Period</Text>
          <View style={styles.selectorRow}>
            <TouchableOpacity
              style={styles.selector}
              onPress={() => setShowMonthPicker(true)}>
              <Icon name="calendar-month" size={18} color="#0118D8" />
              <Text style={styles.selectorText}>
                {months[selectedMonth - 1] || 'Month'}
              </Text>
              <Icon name="chevron-down" size={18} color="#94a3b8" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.selector}
              onPress={() => setShowYearPicker(true)}>
              <Icon name="calendar-blank" size={18} color="#0118D8" />
              <Text style={styles.selectorText}>{selectedYear}</Text>
              <Icon name="chevron-down" size={18} color="#94a3b8" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Horizontal Month Cards */}
        {salaryData.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.monthScroll}>
            {salaryData.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.monthCard,
                  selectedSalary?.MonthName === item.MonthName &&
                    styles.monthCardActive,
                ]}
                onPress={() => setSelectedSalary(item)}>
                <Text
                  style={[
                    styles.monthCardTitle,
                    selectedSalary?.MonthName === item.MonthName &&
                      styles.activeText,
                  ]}>
                  {item.MonthName}
                </Text>
                <Text
                  style={[
                    styles.monthCardAmount,
                    selectedSalary?.MonthName === item.MonthName &&
                      styles.activeText,
                  ]}>
                  {formatCurrency(item.NetAmount)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {selectedSalary ? (
          <>
            {/* Net Pay Card */}
            <View style={styles.netPayCard}>
              <View style={styles.netPayHeader}>
                <Icon name="wallet-outline" size={28} color="#fff" />
                <Text style={styles.netPayLabel}>NET PAY</Text>
              </View>
              <Text style={styles.netPayAmount}>
                {formatCurrency(selectedSalary.NetAmount)}
              </Text>
              <View style={styles.netPayFooter}>
                <View style={styles.footerItem}>
                  <Text style={styles.footerLabel}>Gross</Text>
                  <Text style={styles.footerValue}>
                    {formatCurrency(selectedSalary.GrossAmount)}
                  </Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.footerItem}>
                  <Text style={styles.footerLabel}>Deductions</Text>
                  <Text style={styles.footerValue}>
                    {formatCurrency(selectedSalary.Deduction || 0)}
                  </Text>
                </View>
              </View>
            </View>

            {/* Employee Info */}
            <View style={styles.card}>
              <InfoItem
                icon="account"
                label="Employee"
                value={selectedSalary.EmployeeName}
              />
              <InfoItem
                icon="id-card"
                label="Code"
                value={selectedSalary.EmployeeCode}
              />
              <InfoItem
                icon="calendar-clock"
                label="Period"
                value={`${selectedSalary.DateFrom.split(' ')[0]} - ${
                  selectedSalary.DateTo.split(' ')[0]
                }`}
              />
            </View>

            {/* Earnings & Deductions */}
            <View style={styles.card}>
              <SectionHeader
                icon="trending-up"
                title="Earnings"
                color="#10b981"
              />
              <AmountItem
                label="Basic Salary"
                amount={selectedSalary.BasicAmount}
              />
              {parseFloat(selectedSalary.ExpeAmount || 0) > 0 && (
                <AmountItem
                  label="Expense Amount"
                  amount={selectedSalary.ExpeAmount}
                />
              )}
              {parseFloat(selectedSalary.Arrear || 0) > 0 && (
                <AmountItem label="Arrear" amount={selectedSalary.Arrear} />
              )}
              {parseFloat(selectedSalary.ProjectIncentive || 0) > 0 && (
                <AmountItem
                  label="Incentive"
                  amount={selectedSalary.ProjectIncentive}
                />
              )}
            </View>

            <View style={styles.card}>
              <SectionHeader
                icon="trending-down"
                title="Deductions"
                color="#ef4444"
              />
              {parseFloat(selectedSalary.Deduction || 0) > 0 ? (
                <AmountItem
                  label="Total Deductions"
                  amount={selectedSalary.Deduction}
                  isDeduction
                />
              ) : (
                <Text style={styles.noDeductions}>No Deductions</Text>
              )}
            </View>

            {/* Attendance */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Attendance</Text>
              <View style={styles.attendanceRow}>
                <AttendanceItem
                  icon="calendar-blank"
                  label="Working Days"
                  value={selectedSalary.WorkingDays}
                  color="#0118D8"
                />
                <AttendanceItem
                  icon="check-circle"
                  label="Present"
                  value={selectedSalary.TotalAttandance}
                  color="#10b981"
                />
                <AttendanceItem
                  icon="percent"
                  label="Attendance"
                  value={`${Math.round(
                    (selectedSalary.TotalAttandance /
                      selectedSalary.WorkingDays) *
                      100,
                  )}%`}
                  color="#0118D8"
                />
              </View>
            </View>

            {/* Summary */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Summary</Text>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Gross Earnings</Text>
                <Text style={[styles.summaryValue, {color: '#10b981'}]}>
                  {formatCurrency(selectedSalary.GrossAmount)}
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total Deductions</Text>
                <Text style={[styles.summaryValue, {color: '#ef4444'}]}>
                  - {formatCurrency(selectedSalary.Deduction || 0)}
                </Text>
              </View>
              <View style={styles.netPaySummary}>
                <Text style={styles.netPaySummaryLabel}>NET PAYABLE</Text>
                <Text style={styles.netPaySummaryAmount}>
                  {formatCurrency(selectedSalary.NetAmount)}
                </Text>
              </View>
            </View>

            {/* Actions */}
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.downloadBtn}
                onPress={handleDownload}
                disabled={downloading}>
                {downloading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Icon name="file-pdf-box" size={22} color="#fff" />
                    <Text style={styles.downloadText}>Download PDF</Text>
                  </>
                )}
              </TouchableOpacity>
              <TouchableOpacity style={styles.shareBtn}>
                <Icon name="share-variant" size={22} color="#0118D8" />
              </TouchableOpacity>
            </View>

            {selectedSalary.Remarks && (
              <View style={styles.remarksCard}>
                <Icon name="information" size={24} color="#f59e0b" />
                <View style={styles.remarksContent}>
                  <Text style={styles.remarksTitle}>Important Note</Text>
                  <Text style={styles.remarksText}>
                    {selectedSalary.Remarks}
                  </Text>
                </View>
              </View>
            )}
          </>
        ) : (
          <View style={styles.emptyState}>
            <Icon name="file-document-outline" size={60} color="#cbd5e1" />
            <Text style={styles.emptyTitle}>No Salary Data</Text>
            <Text style={styles.emptyText}>
              No data found for selected period
            </Text>
            <TouchableOpacity
              style={styles.refreshBtn}
              onPress={fetchSalaryData}>
              <Text style={styles.refreshText}>Refresh</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      <PickerModal
        visible={showMonthPicker}
        onClose={() => setShowMonthPicker(false)}
        items={months}
        selectedValue={months[selectedMonth - 1]}
        onSelect={month => setSelectedMonth(months.indexOf(month) + 1)}
        title="Select Month"
      />

      <PickerModal
        visible={showYearPicker}
        onClose={() => setShowYearPicker(false)}
        items={years}
        selectedValue={selectedYear}
        onSelect={setSelectedYear}
        title="Select Year"
      />
    </SafeAreaView>
  );
};

// Helper Components
const InfoItem = ({icon, label, value}) => (
  <View style={styles.infoItem}>
    <Icon name={icon} size={18} color="#0118D8" />
    <View style={styles.infoContent}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  </View>
);

const SectionHeader = ({icon, title, color}) => (
  <View style={styles.sectionHeader}>
    <Icon name={icon} size={20} color={color} />
    <Text style={styles.sectionTitle}>{title}</Text>
  </View>
);

const AmountItem = ({label, amount, isDeduction}) => (
  <View style={styles.amountItem}>
    <Text style={styles.amountLabel}>{label}</Text>
    <Text
      style={[
        styles.amountValue,
        {color: isDeduction ? '#ef4444' : '#10b981'},
      ]}>
      {`₹${parseFloat(amount || 0).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
      })}`}
    </Text>
  </View>
);

const AttendanceItem = ({icon, label, value, color}) => (
  <View style={styles.attendanceItem}>
    <View style={[styles.attendanceIcon, {backgroundColor: color}]}>
      <Icon name={icon} size={20} color="#fff" />
    </View>
    <Text style={styles.attendanceValue}>{value}</Text>
    <Text style={styles.attendanceLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f8fafc'},
  loadingContainer: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  loadingText: {marginTop: 16, fontSize: 16, color: '#64748b'},
  card: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 16,
  },
  selectorRow: {flexDirection: 'row', gap: 12},
  selector: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
  },
  selectorText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a1a',
    textAlign: 'center',
  },
  monthScroll: {paddingHorizontal: 16, marginBottom: 16},
  monthCard: {
    width: 140,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  monthCardActive: {backgroundColor: '#0118D8'},
  monthCardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 8,
  },
  monthCardAmount: {fontSize: 16, fontWeight: '700', color: '#1a1a1a'},
  activeText: {color: '#fff'},
  netPayCard: {
    backgroundColor: '#0118D8',
    margin: 16,
    padding: 24,
    borderRadius: 20,
  },
  netPayHeader: {flexDirection: 'row', alignItems: 'center', marginBottom: 16},
  netPayLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
    marginLeft: 12,
    letterSpacing: 1,
  },
  netPayAmount: {
    fontSize: 36,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 20,
  },
  netPayFooter: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 16,
    borderRadius: 12,
  },
  footerItem: {flex: 1, alignItems: 'center'},
  footerLabel: {fontSize: 12, color: 'rgba(255,255,255,0.8)', marginBottom: 4},
  footerValue: {fontSize: 16, fontWeight: '700', color: '#fff'},
  divider: {width: 1, backgroundColor: 'rgba(255,255,255,0.2)'},
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  infoContent: {marginLeft: 12, flex: 1},
  infoLabel: {fontSize: 12, color: '#64748b', marginBottom: 4},
  infoValue: {fontSize: 14, fontWeight: '600', color: '#1a1a1a'},
  sectionHeader: {flexDirection: 'row', alignItems: 'center', marginBottom: 16},
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    marginLeft: 10,
  },
  amountItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  amountLabel: {fontSize: 14, color: '#64748b'},
  amountValue: {fontSize: 15, fontWeight: '600'},
  noDeductions: {
    fontSize: 14,
    color: '#94a3b8',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 12,
  },
  attendanceRow: {flexDirection: 'row', justifyContent: 'space-between'},
  attendanceItem: {flex: 1, alignItems: 'center'},
  attendanceIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  attendanceValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  attendanceLabel: {fontSize: 11, color: '#64748b', textAlign: 'center'},
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  summaryLabel: {fontSize: 15, color: '#64748b'},
  summaryValue: {fontSize: 15, fontWeight: '600'},
  netPaySummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    marginTop: 16,
  },
  netPaySummaryLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748b',
    letterSpacing: 1,
  },
  netPaySummaryAmount: {fontSize: 22, fontWeight: '800', color: '#10b981'},
  actionRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 16,
    gap: 12,
  },
  downloadBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#0118D8',
    borderRadius: 12,
  },
  downloadText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  shareBtn: {padding: 16, backgroundColor: '#f1f5f9', borderRadius: 12},
  remarksCard: {
    flexDirection: 'row',
    backgroundColor: '#fffbeb',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#fde68a',
  },
  remarksContent: {marginLeft: 12, flex: 1},
  remarksTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#92400e',
    marginBottom: 6,
  },
  remarksText: {fontSize: 14, color: '#92400e', lineHeight: 20},
  emptyState: {alignItems: 'center', padding: 60},
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 8,
    textAlign: 'center',
  },
  refreshBtn: {
    marginTop: 24,
    paddingHorizontal: 32,
    paddingVertical: 12,
    backgroundColor: '#0118D8',
    borderRadius: 12,
  },
  refreshText: {color: '#fff', fontSize: 15, fontWeight: '600'},
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerModal: {
    width: '85%',
    maxHeight: '70%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  pickerTitle: {fontSize: 18, fontWeight: '700', color: '#1a1a1a'},
  pickerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginVertical: 2,
  },
  pickerItemSelected: {backgroundColor: '#f1f5f9'},
  pickerText: {fontSize: 16, color: '#1a1a1a'},
  pickerTextSelected: {color: '#0118D8', fontWeight: '600'},
});

export default SalarySlip;
