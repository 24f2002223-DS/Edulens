import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';

import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import TeacherDashboard from './screens/TeacherDashboard';
import CreateSurveyScreen from './screens/CreateSurveyScreen';
import SubmitEvaluationScreen from './screens/SubmitEvaluationScreen';
import ClassAnalyticsScreen from './screens/ClassAnalyticsScreen';
import StudentProfileScreen from './screens/StudentProfileScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerStyle: { backgroundColor: '#1a1a2e' },
          headerTintColor: '#e94560',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />
        <Stack.Screen name="TeacherDashboard" component={TeacherDashboard} options={{ title: 'EduLens' }} />
        <Stack.Screen name="CreateSurvey" component={CreateSurveyScreen} options={{ title: 'Create Survey' }} />
        <Stack.Screen name="SubmitEvaluation" component={SubmitEvaluationScreen} options={{ title: 'Evaluate Student' }} />
        <Stack.Screen name="ClassAnalytics" component={ClassAnalyticsScreen} options={{ title: 'Class Analytics' }} />
        <Stack.Screen name="StudentProfile" component={StudentProfileScreen} options={{ title: 'Student Profile' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
