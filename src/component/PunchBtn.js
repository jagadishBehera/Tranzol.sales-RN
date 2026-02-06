import {View, Text, TouchableOpacity, Image, StyleSheet} from 'react-native';
import React from 'react';
import {useNavigation} from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';

const PunchBtn = ({isScrolliing}) => {
  const navigation = useNavigation();
  return (
    <View
      style={{
        position: 'absolute',
        bottom: 20,
        zIndex: 1,
        alignSelf: 'center',
      }}>
      {isScrolliing ? (
        <TouchableOpacity
          onPress={() => navigation.navigate('Punch')}
          activeOpacity={0.8}>
          <LinearGradient
            colors={['#6a11cb', '#2575fc']}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
            style={styles.ScrollbtnContainer}>
            <Image
              source={require('../assets/selfie.png')}
              style={styles.btnImg}
            />
          </LinearGradient>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          onPress={() => navigation.navigate('Punch')}
          activeOpacity={0.8}>
          <LinearGradient
            colors={['#0118D8', '#3F51FF']}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
            style={styles.btnContainer}>
            <Image
              source={require('../assets/selfie.png')}
              style={styles.btnImg}
            />
            <Text style={styles.btnText}>Punch</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  ScrollbtnContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 65,
    width: 70,
    // backgroundColor: '#0118D8',
    borderRadius: 40,
    alignSelf: 'center',
    shadowColor: 'black',
    shadowOffset: {
      width: 1,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  btnContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 65,
    width: 150,
    // backgroundColor: '#0118D8',
    borderRadius: 40,
    alignSelf: 'center',
    shadowColor: 'black',
    shadowOffset: {
      width: 1,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  btnText: {
    color: 'white',
    fontSize: 20,
  },
  btnImg: {
    height: 35,
    width: 35,
    tintColor: 'white',
  },
});

export default PunchBtn;
