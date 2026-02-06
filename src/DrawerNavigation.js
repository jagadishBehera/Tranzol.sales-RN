import React, {useState, useEffect} from 'react';
import {createDrawerNavigator} from '@react-navigation/drawer';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ICONS
import Ionicons from 'react-native-vector-icons/Ionicons'; 
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Entypo from 'react-native-vector-icons/Entypo'; 
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

// SCREENS
import Home from './screen/Home';
import CustomDrawer from './component/CustomDrawer';
import AttnHistory from './screen/AttnHistory';
import Leave from './screen/Leave';
import Reimbursement from './screen/Reimbursement';
import EProfile from './screen/EProfile';
import Salaryslip from './screen/Salaryslip';
import AdminPunch from './screen/AdminPunch';
import Loan from './screen/Loan';
import Travel from './screen/Travel';
import ManPower from './screen/ManPower';
import Requistion from './screen/Requistion';

// STYLES
import {drawerScreenOptions} from './screen/DrawerStyles';
import HolidayList from './screen/HolidayList';
import UserTask from './screen/UserTask';

const Drawer = createDrawerNavigator();

const DrawerNavigation = () => {
  const [EmployeeId, setEmployeeId] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const id = await AsyncStorage.getItem('EmployeeId');
        if (id) {
          setEmployeeId(id);
          setIsAdmin(id === '0');
        }
      } catch (error) {
        console.warn('Error retrieving EmployeeId:', error);
      }
    };
    loadData();
  }, []);

  return (
    <Drawer.Navigator
      drawerContent={props => <CustomDrawer {...props} />}
      screenOptions={drawerScreenOptions}>
      {/*************** ADMIN PANEL ***************/}
      {isAdmin ? (
        <>
          <Drawer.Screen
            name="Home"
            component={Home}
            options={{
              drawerIcon: ({color}) => (
                <Ionicons
                  style={{width: 20}}
                  name="home-outline"
                  size={23}
                  color={color}
                />
              ),
            }}
          />
          <Drawer.Screen
            name="Admin_Punch"
            component={AdminPunch}
            options={{
              drawerIcon: ({color}) => (
                <Entypo
                  style={{width: 20}}
                  name="user"
                  size={23}
                  color={color}
                />
              ),
            }}
          />
        </>
      ) : (
        /*************** EMPLOYEE PANEL ***************/
        <>
          <Drawer.Screen
            name="Home"
            component={Home}
            options={{
              drawerIcon: ({color}) => (
                <Ionicons
                  style={{width: 20}}
                  name="home-outline"
                  size={23}
                  color={color}
                />
              ),
            }}
          />

          <Drawer.Screen
            name="EProfile"
            component={EProfile}
            options={{
              headerShown: true,
              title: 'My Profile',
              drawerIcon: ({color}) => (
                <FontAwesome5
                  style={{width: 20}}
                  name="user-alt"
                  size={18}
                  color={color}
                />
              ),
              headerStyle: {
                backgroundColor: '#0118D8',
                height: 60,
                borderBottomRightRadius: 20,
                borderBottomLeftRadius: 20,
              },
              headerTintColor: '#fff',
            }}
          />

          <Drawer.Screen
            name="AttnHistory"
            component={AttnHistory}
            options={{
              headerShown: true,
              title: 'Attendance History',
              drawerIcon: ({color}) => (
                <Ionicons
                  style={{width: 20}}
                  name="calendar-sharp"
                  size={18}
                  color={color}
                />
              ),
              headerStyle: {
                backgroundColor: '#0118D8',
                height: 60,
                borderBottomRightRadius: 20,
                borderBottomLeftRadius: 20,
              },
              headerTintColor: '#fff',
            }}
          />

          <Drawer.Screen
            name="Leave"
            component={Leave}
            options={{
              headerShown: true,
              title: 'My Leaves',
              drawerIcon: ({color}) => (
                <Entypo
                  style={{width: 20}}
                  name="aircraft-take-off"
                  size={22}
                  color={color}
                />
              ),
              headerStyle: {
                backgroundColor: '#0118D8',
                height: 60,
                borderBottomRightRadius: 20,
                borderBottomLeftRadius: 20,
              },
              headerTintColor: '#fff',
            }}
          />

          <Drawer.Screen
            name="Reimbursement"
            component={Reimbursement}
            options={{
              headerShown: true,
              title: 'Reimbursement',
              drawerIcon: ({color}) => (
                <FontAwesome5
                  style={{width: 20}}
                  name="file-invoice-dollar"
                  size={23}
                  color={color}
                />
              ),
              headerStyle: {
                backgroundColor: '#0118D8',
                height: 60,
                borderBottomRightRadius: 20,
                borderBottomLeftRadius: 20,
              },
              headerTintColor: '#fff',
            }}
          />
          <Drawer.Screen
            name="UserTask"
            component={UserTask}
            options={{
              headerShown: true,
              title: 'User Task',
              drawerIcon: ({color}) => (
                <FontAwesome5
                  style={{width: 20}}
                  name="clipboard-list"
                  size={22}
                  color={color}
                />
              ),
              headerStyle: {
                backgroundColor: '#0118D8',
                height: 60,
                borderBottomRightRadius: 20,
                borderBottomLeftRadius: 20,
              },
              headerTintColor: '#fff',
            }}
          />
          <Drawer.Screen
            name="Requisition"
            component={Requistion}
            options={{
              headerShown: true,
              title: 'Requisition',
              drawerIcon: ({color}) => (
                <FontAwesome5
                  style={{width: 20}}
                  name="file-alt"
                  size={22}
                  color={color}
                />
              ),
              headerStyle: {
                backgroundColor: '#0118D8',
                height: 60,
                borderBottomRightRadius: 20,
                borderBottomLeftRadius: 20,
              },
              headerTintColor: '#fff',
            }}
          />

          <Drawer.Screen
            name="ManPower"
            component={ManPower}
            options={{
              headerShown: true,
              title: 'ManPower Request',
              drawerIcon: ({color}) => (
                <FontAwesome5
                  style={{width: 20}}
                  name="users"
                  size={18}
                  color={color}
                />
              ),
              headerStyle: {
                backgroundColor: '#0118D8',
                height: 60,
                borderBottomRightRadius: 20,
                borderBottomLeftRadius: 20,
              },
              headerTintColor: '#fff',
            }}
          />

          <Drawer.Screen
            name="travel"
            component={Travel}
            options={{
              headerShown: true,
              title: 'Travel Request',
              drawerIcon: ({color}) => (
                <FontAwesome5
                  style={{width: 20}}
                  name="plane"
                  size={18}
                  color={color}
                />
              ),
              headerStyle: {
                backgroundColor: '#0118D8',
                height: 60,
                borderBottomRightRadius: 20,
                borderBottomLeftRadius: 20,
              },
              headerTintColor: '#fff',
            }}
          />

          <Drawer.Screen
            name="Loan"
            component={Loan}
            options={{
              headerShown: true,
              title: 'Loan Request',
              drawerIcon: ({color}) => (
                <FontAwesome5
                  style={{width: 20}}
                  name="rupee-sign"
                  size={22}
                  color={color}
                />
              ),
              headerStyle: {
                backgroundColor: '#0118D8',
                height: 60,
                borderBottomRightRadius: 20,
                borderBottomLeftRadius: 20,
              },
              headerTintColor: '#fff',
            }}
          />
          <Drawer.Screen
            name="holidays"
            component={HolidayList}
            options={{
              headerShown: true,
              drawerIcon: ({color}) => (
                <MaterialCommunityIcons
                  name="calendar-star"
                  size={22}
                  color={color}
                />
              ),
              headerStyle: {
                backgroundColor: '#0118D8',
              },
              headerTintColor: 'white',
              title: 'My Holidays',
            }}
          />
          <Drawer.Screen
            name="Salaryslip"
            component={Salaryslip}
            options={{
              headerShown: true,
              title: 'My Salary Slip',
              drawerIcon: ({color}) => (
                <MaterialCommunityIcons
                  name="file-document-outline"
                  size={23}
                  color={color}
                />
              ),
              headerStyle: {backgroundColor: '#0118D8'},
              headerTintColor: '#fff',
            }}
          />
        </>
      )}
    </Drawer.Navigator>
  );
};

export default DrawerNavigation;
