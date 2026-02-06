import {
  View,
  Text,
  StyleSheet,
  Image,
  ImageBackground,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
} from 'react-native';
import React, {useState, useEffect, useRef} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {LinearGradient} from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Fontisto from 'react-native-vector-icons/Fontisto';
import Insurance from '../component/Insurance';

const EProfile = () => {
  const [employeeDetails, setEmployeeDetails] = useState(null);
  const [photoEmployee, setPhotoEmployee] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    general: true,
    official: false,
    insurance: false,
    communication: false,
    bank: false,
  });

  useEffect(() => {
    fetchEmployeeDetails();
  }, []);

  const fetchEmployeeDetails = async () => {
    try {
      setIsLoading(true);
      const token = await AsyncStorage.getItem('token');
      const username = await AsyncStorage.getItem('username');

      if (!token || !username) {
        console.warn('Token or username not found');
        return;
      }

      const url = `https://sales.tranzol.com/api/HR/Employee?EmployeeCode=${username}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: token,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Server responded with status ${response.status}`);
      }

      const result = await response.json();
      setEmployeeDetails(result);
      setPhotoEmployee(result?.Photo || '');
    } catch (error) {
      console.error('Error fetching employee data:', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSection = section => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0118D8" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  const emp = employeeDetails?.employee;

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}>
      {/* Header Card */}
      <ImageBackground
        source={require('../assets/myProfile-1.jpg')}
        style={styles.headerCard}
        imageStyle={{borderRadius: 24}}>
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            <Image
              source={
                photoEmployee
                  ? {uri: photoEmployee}
                  : require('../assets/avatar-profile.png')
              }
              style={styles.avatar}
              onError={() => setPhotoEmployee('')}
            />
            <View style={styles.statusBadge}>
              <View style={styles.statusDot} />
            </View>
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.employeeName}>{emp?.LedgerName}</Text>
            <Text style={styles.employeeRole}>{emp?.Designation}</Text>
            <View style={styles.badgeRow}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{emp?.Division}</Text>
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>ID: {emp?.EmployeeCode}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.quickStats}>
          <QuickStatItem
            label="Department"
            value={employeeDetails?.Department}
            iconName="briefcase"
            iconFamily="Ionicons"
          />
          <QuickStatItem
            label="Blood Group"
            value={employeeDetails?.BloodGroup}
            iconName="blood-drop"
            iconFamily="Fontisto"
          />
          <QuickStatItem
            label="Grade"
            value={employeeDetails?.Grade}
            iconName="star"
            iconFamily="Ionicons"
          />
        </View>
      </ImageBackground>

      {/* ID Cards Section */}
      <View style={styles.cardsSection}>
        <Text style={styles.sectionTitle}>Official Documents</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cardsScroll}>
          <ModernPanCard employee={emp} photo={photoEmployee} />
          <ModernAadhaarCard employee={emp} photo={photoEmployee} />
        </ScrollView>
      </View>

      {/* Expandable Sections */}
      <View style={styles.sectionsContainer}>
        <AccordionSection
          title="General Information"
          iconName="person"
          iconFamily="Ionicons"
          isExpanded={expandedSections.general}
          onToggle={() => toggleSection('general')}>
          <GeneralDetails employeeDetails={employeeDetails} />
        </AccordionSection>

        <AccordionSection
          title="Official Details"
          iconName="document-text"
          iconFamily="Ionicons"
          isExpanded={expandedSections.official}
          onToggle={() => toggleSection('official')}>
          <OfficialDetails employeeDetails={employeeDetails} />
        </AccordionSection>

        <AccordionSection
          title="Insurance Details"
          iconName="shield-checkmark"
          iconFamily="Ionicons"
          isExpanded={expandedSections.insurance}
          onToggle={() => toggleSection('insurance')}>
          <Insurance employeeDetails={employeeDetails} />
        </AccordionSection>

        <AccordionSection
          title="Communication"
          iconName="call"
          iconFamily="Ionicons"
          isExpanded={expandedSections.communication}
          onToggle={() => toggleSection('communication')}>
          <CommunicationDetails employeeDetails={employeeDetails} />
        </AccordionSection>

        <AccordionSection
          title="Bank Details"
          iconName="card"
          iconFamily="Ionicons"
          isExpanded={expandedSections.bank}
          onToggle={() => toggleSection('bank')}>
          <BankDetails employeeDetails={employeeDetails} />
        </AccordionSection>
      </View>
    </ScrollView>
  );
};

/* ==================== REUSABLE COMPONENTS ==================== */

const QuickStatItem = ({label, value, iconName, iconFamily = 'Ionicons'}) => {
  const IconComponent =
    iconFamily === 'MaterialIcons'
      ? MaterialIcons
      : iconFamily === 'FontAwesome5'
      ? FontAwesome5
      : iconFamily === 'Fontisto'
      ? Fontisto
      : Icon;

  return (
    <View style={styles.statItem}>
      <IconComponent
        name={iconName}
        size={24}
        color="#FFF"
        style={styles.statIcon}
      />
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value || 'N/A'}</Text>
    </View>
  );
};

const AccordionSection = ({
  title,
  iconName,
  iconFamily = 'Ionicons',
  isExpanded,
  onToggle,
  children,
}) => {
  const animatedHeight = useRef(new Animated.Value(0)).current;

  const IconComponent =
    iconFamily === 'MaterialIcons'
      ? MaterialIcons
      : iconFamily === 'FontAwesome5'
      ? FontAwesome5
      : iconFamily === 'Fontisto'
      ? Fontisto
      : Icon;

  useEffect(() => {
    Animated.timing(animatedHeight, {
      toValue: isExpanded ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [isExpanded]);

  return (
    <View style={styles.accordionContainer}>
      <TouchableOpacity
        style={styles.accordionHeader}
        onPress={onToggle}
        activeOpacity={0.7}>
        <View style={styles.accordionTitleContainer}>
          <IconComponent
            name={iconName}
            size={22}
            color="#0118D8"
            style={styles.accordionIconStyle}
          />
          <Text style={styles.accordionTitle}>{title}</Text>
        </View>
        <Icon
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color="#0118D8"
        />
      </TouchableOpacity>

      {isExpanded && <View style={styles.accordionContent}>{children}</View>}
    </View>
  );
};

const InfoRow = ({label, value}) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue}>{value || 'N/A'}</Text>
  </View>
);

/* ==================== DETAIL SECTIONS ==================== */

const GeneralDetails = ({employeeDetails}) => {
  const emp = employeeDetails?.employee;
  if (!emp) return null;

  return (
    <View style={styles.detailsGrid}>
      <InfoRow label="Mother's Name" value={emp.MotherName} />
      <InfoRow
        label="Joining Date"
        value={employeeDetails?.JoiningDate?.split('T')[0]}
      />
      <InfoRow label="Company" value={emp.CompanyName} />
      <InfoRow label="Division" value={emp.Division} />
      <InfoRow label="Department" value={employeeDetails?.Department} />
      <InfoRow label="Designation" value={emp.Designation} />
      <InfoRow label="Blood Group" value={employeeDetails?.BloodGroup} />
      <InfoRow label="Grade" value={employeeDetails?.Grade} />
    </View>
  );
};

const OfficialDetails = ({employeeDetails}) => {
  const emp = employeeDetails?.employee;
  if (!emp) return null;

  return (
    <View style={styles.detailsGrid}>
      <InfoRow label="PF Number" value={employeeDetails?.PFNo} />
      <InfoRow label="UAN" value={employeeDetails?.UAN} />
      <InfoRow
        label="ESIC Date"
        value={employeeDetails?.EsicDate?.split('T')[0]}
      />
      <InfoRow label="ESIC Number" value={employeeDetails?.ESICNo} />
      <InfoRow
        label="Profession Tax"
        value={employeeDetails?.IsProfessionTax ? 'Yes' : 'No'}
      />
      <InfoRow
        label="PF Applicable"
        value={employeeDetails?.IsPFApplicable ? 'Yes' : 'No'}
      />
    </View>
  );
};

const CommunicationDetails = ({employeeDetails}) => {
  const emp = employeeDetails?.employee;
  if (!emp) return null;

  return (
    <View style={styles.detailsGrid}>
      <InfoRow label="Telephone" value={emp.Telephone} />
      <InfoRow
        label="Personal Mobile"
        value={employeeDetails?.PersonalMobile}
      />
      <InfoRow label="Official Mobile" value={employeeDetails?.OfficalMobile} />
      <InfoRow label="Personal Email" value={emp.Email} />
      <InfoRow label="Emergency Contact Name" value={emp.EmergencyContactNo} />
      <InfoRow
        label="Emergency Contact Number"
        value={employeeDetails?.EmergencyContact}
      />
    </View>
  );
};

const BankDetails = ({employeeDetails}) => {
  const emp = employeeDetails?.employee;
  if (!emp) return null;

  return (
    <View style={styles.detailsGrid}>
      <InfoRow label="Bank Name" value={emp.Bank} />
      <InfoRow label="Branch" value={emp.BankBranch} />
      <InfoRow label="Account Number" value={emp.AccountNo} />
      <InfoRow label="Account Holder" value={emp.AccountName} />
      <InfoRow label="IFSC Code" value={emp.IfscCode} />
      <InfoRow label="MICR Code" value={employeeDetails?.MICRCode} />
      <InfoRow label="Nominee" value={employeeDetails?.Nominee} />
    </View>
  );
};

/* ==================== ID CARDS ==================== */

const ModernPanCard = ({employee, photo}) => {
  const [imageError, setImageError] = useState(false);
  if (!employee) return null;

  return (
    <View style={styles.modernCard}>
      <ImageBackground
        source={require('../assets/pan-card.png')}
        style={styles.cardBackground}
        imageStyle={{borderRadius: 16}}>
        <View style={{marginTop: 50, marginLeft: 16}}>
          <Text style={styles.panLabel}>Permanent Account Number:</Text>
          <Text
            style={[
              styles.panValue,
              {marginTop: 2, fontSize: 14, fontWeight: 'bold'},
            ]}>
            {employee.PanNo}
          </Text>
        </View>
        <View style={{marginTop: 4, marginLeft: 16}}>
          <Text style={styles.panLabel}>Name:</Text>
          <Text style={styles.panValue}>{employee.FirstName}</Text>
        </View>
        <View style={{marginTop: 6, marginLeft: 16}}>
          <Text style={styles.panLabel}>Father's Name:</Text>
          <Text style={styles.panValue}>{employee.FatherName}</Text>
        </View>
        <View
          style={{
            marginTop: 6,
            marginLeft: 16,
            flexDirection: 'row',
            alignItems: 'center',
          }}>
          <Text style={styles.panLabel}>Date of Birth:</Text>
          <Text style={[styles.panValue, {marginLeft: 6}]}>
            {employee.BirthDate?.split('T')[0]}
          </Text>
        </View>

        {photo && !imageError && (
          <Image
            source={{uri: photo}}
            style={{
              width: 55,
              height: 65,
              position: 'absolute',
              bottom: 16,
              right: 20,
              borderRadius: 4,
            }}
            onError={() => setImageError(true)}
          />
        )}
      </ImageBackground>
    </View>
  );
};

const ModernAadhaarCard = ({employee, photo}) => {
  const [imageError, setImageError] = useState(false);
  if (!employee) return null;

  return (
    <View style={styles.modernCard}>
      <ImageBackground
        source={require('../assets/aadhaar.png')}
        style={styles.cardBackground}
        imageStyle={{borderRadius: 16}}>
        <View style={{marginTop: 50, marginLeft: 95}}>
          <Text style={styles.aadhaarLabel}>Name:</Text>
          <Text style={styles.aadhaarValue}>{employee.FirstName}</Text>
        </View>
        <View style={{marginTop: 4, marginLeft: 95}}>
          <Text style={styles.aadhaarLabel}>DOB:</Text>
          <Text style={styles.aadhaarValue}>
            {employee.BirthDate?.split('T')[0]}
          </Text>
        </View>
        <View style={{marginTop: 4, marginLeft: 95}}>
          <Text style={styles.aadhaarLabel}>Address:</Text>
          <Text
            style={[
              styles.aadhaarValue,
              {width: 130, marginLeft: 55, marginTop: -20, height: 80},
            ]}
            numberOfLines={4}>
            {employee.PermanentAddress || 'N/A'}
          </Text>
        </View>
        <Text
          style={{
            color: 'black',
            position: 'absolute',
            bottom: 13,
            left: 80,
            fontSize: 14,
            fontWeight: '700',
          }}>
          {employee.AadharNo}
        </Text>

        {photo && !imageError && (
          <Image
            source={{uri: photo}}
            style={{
              width: 75,
              height: 94,
              position: 'absolute',
              top: 58,
              left: 12,
              borderRadius: 4,
            }}
            onError={() => setImageError(true)}
          />
        )}
      </ImageBackground>
    </View>
  );
};

/* ==================== STYLES ==================== */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollContent: {
    paddingBottom: 30,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#0118D8',
    fontWeight: '500',
  },

  /* Header Card */
  headerCard: {
    margin: 16,
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: '#FFF',
  },
  statusBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 3,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#00D9A5',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
  },
  employeeName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 4,
  },
  employeeRole: {
    fontSize: 14,
    color: '#FFF',
    opacity: 0.9,
    marginBottom: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  badge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFF',
  },
  headerCard: {
    margin: 16,
    borderRadius: 24,
    padding: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },

  /* Quick Stats */
  quickStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 16,
    padding: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statIcon: {
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#FFF',
    opacity: 0.9,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFF',
  },

  /* Cards Section */
  cardsSection: {
    marginTop: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3436',
    marginLeft: 16,
    marginBottom: 12,
  },
  cardsScroll: {
    paddingHorizontal: 16,
    gap: 12,
  },
  modernCard: {
    width: 320,
    height: 200,
    borderRadius: 16,
    overflow: 'hidden',
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  cardBackground: {
    width: 320,
    height: 200,
  },

  /* PAN Card Styles */
  panLabel: {
    color: 'blue',
    fontSize: 10,
    fontWeight: '500',
  },
  panValue: {
    color: 'black',
    fontSize: 10,
    fontWeight: '600',
  },

  /* Aadhaar Card Styles */
  aadhaarLabel: {
    color: 'gray',
    fontSize: 10,
    fontWeight: '500',
    marginRight: 6,
  },
  aadhaarValue: {
    color: 'black',
    fontSize: 10,
    fontWeight: '600',
  },

  /* Accordion Sections */
  sectionsContainer: {
    paddingHorizontal: 16,
  },
  accordionContainer: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFF',
  },
  accordionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  accordionIconStyle: {
    marginRight: 12,
  },
  accordionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
  },
  accordionContent: {
    padding: 16,
    paddingTop: 0,
    backgroundColor: '#FAFBFC',
  },

  /* Details Grid */
  detailsGrid: {
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  infoLabel: {
    fontSize: 13,
    color: '#636E72',
    fontWeight: '500',
    flex: 1,
  },
  infoValue: {
    fontSize: 13,
    color: '#2D3436',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
});

export default EProfile;
