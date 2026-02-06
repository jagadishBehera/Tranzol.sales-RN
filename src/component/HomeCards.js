import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { useNavigation } from '@react-navigation/native';

const deviceWidth = Dimensions.get('window').width;

/* ---------- THEME COLORS ---------- */
const PRIMARY = '#0118D8';

const HomeCards = () => {
  const cards = [
    {
      id: 1,
      image: require('../assets/atthhome.png'),
      label: 'Attendance History',
      navigationValue: 'AttnHistory',
      bgColor: '#E8EBFF',
      iconColor: PRIMARY,
    },
    {
      id: 2,
      image: require('../assets/profile2home.webp'),
      label: 'My Profile',
      navigationValue: 'EProfile',
      bgColor: '#F1F3FF',
      iconColor: '#3D5AFE',
    },
    {
      id: 3,
      image: require('../assets/leavehome.webp'),
      label: 'Leave',
      navigationValue: 'Leave',
      bgColor: '#EDF1FF',
      iconColor: '#3949AB',
    },
    {
      id: 4,
      image: require('../assets/newleavehome.png'),
      label: 'Apply Leave',
      navigationValue: 'NewLeave',
      bgColor: '#E3E8FF',
      iconColor: '#1A237E',
    },
    {
      id: 5,
      image: require('../assets/reimbursementhome.png'),
      label: 'Reimbursement',
      navigationValue: 'Reimbursement',
      bgColor: '#F4F6FF',
      iconColor: '#283593',
    },
    {
      id: 6,
      image: require('../assets/newreimbursementhome.png'),
      label: 'Apply Reimbursement',
      navigationValue: 'NewReimbursementRequest',
      bgColor: '#EEF1FF',
      iconColor: '#303F9F',
    },
    {
      id: 7,
      image: require('../assets/travel.webp'),
      label: 'Travel Request',
      navigationValue: 'travel',
      bgColor: '#E9EDFF',
      iconColor: '#1E2DBE',
    },
    {
      id: 8,
      image: require('../assets/salaryhome.png'),
      label: 'Salary Slip',
      navigationValue: 'Salaryslip',
      bgColor: '#F5F7FF',
      iconColor: '#0D1EDB',
    },
  ];

  return (
    <View style={styles.container}>
      {cards.map((card, index) => (
        <Card key={card.id} card={card} index={index} />
      ))}
    </View>
  );
};

const Card = ({ card, index }) => {
  const navigation = useNavigation();

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => navigation.navigate(card.navigationValue)}
      style={[
        styles.cardContainer,
        {
          marginRight: index % 2 === 0 ? 12 : 0,
          backgroundColor: card.bgColor,
        },
      ]}
    >
      <View style={styles.cardContent}>
        {/* Icon */}
        <View style={styles.iconContainer}>
          <Image
            source={card.image}
            style={[styles.cardImage, { tintColor: card.iconColor }]}
          />
        </View>

        {/* Label */}
        <Text style={styles.cardLabel} numberOfLines={2}>
          {card.label}
        </Text>

        {/* Arrow */}
        <Text style={[styles.arrow, { color: card.iconColor }]}>→</Text>
      </View>
    </TouchableOpacity>
  );
};

/* ---------- STYLES ---------- */
const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingBottom: 20,
  },
  cardContainer: {
    width: (deviceWidth - 52) / 2,
    height: 140,
    marginBottom: 12,
    borderRadius: 18,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  cardContent: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E4FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardImage: {
    width: 30,
    height: 30,
    resizeMode: 'contain',
  },
  cardLabel: {
    color: '#1C1E21',
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
  },
  arrow: {
    alignSelf: 'flex-end',
    fontSize: 20,
    fontWeight: '700',
  },
});

export default HomeCards;
