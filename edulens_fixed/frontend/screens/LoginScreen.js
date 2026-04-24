import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiCall } from '../utils/api';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) return Alert.alert('Error', 'Fill all fields');
    setLoading(true);
    try {
      const data = await apiCall('/auth/login', 'POST', { email, password });
      await AsyncStorage.setItem('token', data.access_token);
      await AsyncStorage.setItem('role', data.role);
      await AsyncStorage.setItem('user_id', data.user_id);
      await AsyncStorage.setItem('name', data.name);

      if (data.role === 'teacher') navigation.replace('TeacherDashboard');
      else navigation.replace('StudentProfile', { student_id: data.user_id });
    } catch (e) {
      Alert.alert('Login Failed', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior="padding">
      <View style={styles.card}>
        <Text style={styles.logo}>EduLens</Text>
        <Text style={styles.subtitle}>Classroom Intelligence Platform</Text>

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#888"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#888"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity style={styles.btn} onPress={handleLogin} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Login</Text>}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={styles.link}>Don't have an account? Register</Text>
        </TouchableOpacity>

        <View style={styles.demo}>
          <Text style={styles.demoText}>Demo: teacher@edulens.com / password123</Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', justifyContent: 'center', padding: 24 },
  card: { backgroundColor: '#16213e', borderRadius: 16, padding: 28, elevation: 8 },
  logo: { fontSize: 36, fontWeight: 'bold', color: '#e94560', textAlign: 'center', marginBottom: 4 },
  subtitle: { color: '#aaa', textAlign: 'center', marginBottom: 28, fontSize: 13 },
  input: {
    backgroundColor: '#0f3460', color: '#fff', borderRadius: 10,
    padding: 14, marginBottom: 14, fontSize: 15,
  },
  btn: {
    backgroundColor: '#e94560', borderRadius: 10,
    padding: 15, alignItems: 'center', marginTop: 6,
  },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  link: { color: '#e94560', textAlign: 'center', marginTop: 16 },
  demo: { marginTop: 20, padding: 10, backgroundColor: '#0f3460', borderRadius: 8 },
  demoText: { color: '#aaa', textAlign: 'center', fontSize: 12 },
});
