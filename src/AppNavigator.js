import React from 'react';
// import Onboarding from './screen/Onboarding';
import Home from './screen/Home';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import Login from './screen/Login';
import DrawerNavigation from './DrawerNavigation';
import Punch from './screen/Punch';
import NewLeave from './screen/NewLeave';
import LeaveSts from './screen/LeaveSts';
import NewReimbursementRequest from './screen/NewReimbursementRequest';
import NewExpense from './screen/NewExpense';
import ReimbursementSts from './screen/ReimbursementSts';
import Newlogin from './screen/Newlogin';
import Splash from '../screen/Splash';
import PunchForOthers from './screen/PuncForOthers';
import NewLoanRequest from './screen/NewLoanRequest';
import NewTravel from './screen/NewTravel';
import NewRequisition from './screen/NewRequisition';
import NewManPower from './screen/NewManPower';
import NotificationScreen from './screen/NotificationScreen';
import NotificationDetailScreen from './screen/NotificationDetailScreen';
import RequisitionDetail from './screen/RequisitionDetail';
import HolidayList from './screen/HolidayList';
import NewUserTask from './screen/NewUserTask';
const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      {/* <Stack.Screen
                    name="Onboarding"
                    component={Onboarding}
                    options={{ headerShown: false }}
                /> */}

      <Stack.Screen
        name="splash"
        component={Splash}
        options={{headerShown: false}}
      />

      <Stack.Screen name="newlogin" component={Newlogin} />

      <Stack.Screen
        name="Login"
        component={Login}
        options={{headerShown: false}}
      />

      <Stack.Screen
        name="DrawerNavigation"
        component={DrawerNavigation}
        options={{headerShown: false}}
      />

      <Stack.Screen
        name="Home"
        component={Home}
        options={{headerShown: false}}
      />

      <Stack.Screen
        name="Punch"
        component={Punch}
        options={{
          headerShown: true,
          headerStyle: {
            backgroundColor: '#0118D8',
          },
          title: 'Punch Attendance',
          headerTintColor: 'white',
        }}
      />
      <Stack.Screen
        name="PunchForOthers"
        component={PunchForOthers}
        options={{
          headerShown: true,
          headerStyle: {
            backgroundColor: '#0118D8',
          },
          title: 'Punch Attendance For Others',
          headerTintColor: 'white',
        }}
      />
      <Stack.Screen
        name="NewLeave"
        component={NewLeave}
        options={{
          headerShown: true,
          headerStyle: {
            backgroundColor: '#0118D8',
            borderBottomLeftRadius: 20,
            borderBottomRightRadius: 20,
          },
          title: 'Request New Leave',
          headerTintColor: 'white',
        }}
      />
      <Stack.Screen
        name="LeaveSts"
        component={LeaveSts}
        options={{
          headerShown: true,
          headerStyle: {
            backgroundColor: '#0118D8',
          },
          title: 'Leave Status',
          headerTintColor: 'white',
        }}
      />
      <Stack.Screen
        name="NewReimbursementRequest"
        component={NewReimbursementRequest}
        options={{
          headerShown: true,
          headerStyle: {
            backgroundColor: '#0118D8',
          },
          title: 'New Reimbursement Request',
          headerTintColor: 'white',
        }}
      />
      <Stack.Screen
        name="NewExpense"
        component={NewExpense}
        options={{
          headerShown: true,
          headerStyle: {
            backgroundColor: '#0118D8',
          },
          title: 'Add New Expense',
          headerTintColor: 'white',
        }}
      />
      <Stack.Screen
        name="ReimbursementSts"
        component={ReimbursementSts}
        options={{
          headerShown: true,
          headerStyle: {
            backgroundColor: '#0118D8',
          },
          title: 'Reimbursement Status',
          headerTintColor: 'white',
        }}
      />

      <Stack.Screen
        name="NewLoan"
        component={NewLoanRequest}
        options={{
          headerShown: true,
          headerStyle: {
            backgroundColor: '#0118D8',
          },
          title: 'New Loan Request',
          headerTintColor: 'white',
        }}
      />

      <Stack.Screen
        name="NewTravel"
        component={NewTravel}
        options={{
          headerShown: true,
          headerStyle: {
            backgroundColor: '#0118D8',
          },
          title: 'New Travel Request',
          headerTintColor: 'white',
        }}
      />

      <Stack.Screen
        name="NewRequisition"
        component={NewRequisition}
        options={{
          headerShown: true,
          headerStyle: {
            backgroundColor: '#0118D8',
          },
          title: 'New Requisition Request',
          headerTintColor: 'white',
        }}
      />
      <Stack.Screen
        name="RequisitionDetail"
        component={RequisitionDetail}
        options={{
          headerShown: true,
          headerStyle: {
            backgroundColor: '#0118D8',
          },
          title: 'Requisition Detail',
          headerTintColor: 'white',
        }}
      />

      <Stack.Screen
        name="NewManPower"
        component={NewManPower}
        options={{
          headerShown: true,
          headerStyle: {
            backgroundColor: '#0118D8',
          },
          title: 'New ManPower Request',
          headerTintColor: 'white',
        }}
      />
      <Stack.Screen
        name="notifiction"
        component={NotificationScreen}
        options={{
          headerShown: true,
          drawerIcon: ({color}) => (
            <MaterialCommunityIcons
              name="bell-outline"
              size={22}
              color={color}
            />
          ),
          headerStyle: {
            backgroundColor: '#0118D8',
          },
          headerTintColor: 'white',
          title: 'Notifications',
        }}
      />
      <Stack.Screen
        name="NotificationDetail"
        component={NotificationDetailScreen}
        options={{
          headerShown: true,
          drawerIcon: ({color}) => (
            <MaterialCommunityIcons
              name="bell-outline"
              size={22}
              color={color}
            />
          ),
          headerStyle: {
            backgroundColor: '#0118D8',
          },
          headerTintColor: 'white',
          title: 'Notification Detail',
        }}
      />

      <Stack.Screen
        name="holidays"
        component={HolidayList}
        options={{
          headerShown: true,
          drawerIcon: ({color}) => (
            <MaterialCommunityIcons
              name="file-document-outline"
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

      <Stack.Screen
        name="newusertask"
        component={NewUserTask}
        options={{
          headerShown: true,

          headerStyle: {
            backgroundColor: '#0118D8',
          },
          headerTintColor: 'white',
          title: 'New Task',
        }}
      />
    </Stack.Navigator>
  );
};

export default AppNavigator;
