import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiCall } from '../utils/api';

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('teacher');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password) return Alert.alert('Error', 'Fill all fields');
    setLoading(true);
    try {
      const data = await apiCall('/auth/register', 'POST', { name, email, password, role });
      await AsyncStorage.setItem('token', data.access_token);
      await AsyncStorage.setItem('role', data.role);
      await AsyncStorage.setItem('user_id', data.user_id);
      await AsyncStorage.setItem('name', data.name);
      if (data.role === 'teacher') navigation.replace('TeacherDashboard');
      else navigation.replace('StudentProfile', { student_id: data.user_id });
    } catch (e) {
      Alert.alert('Registration Failed', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.logo}>EduLens</Text>
        <Text style={styles.subtitle}>Create Account</Text>

        <TextInput style={styles.input} placeholder="Full Name" placeholderTextColor="#888"
          value={name} onChangeText={setName} />
        <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#888"
          value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <TextInput style={styles.input} placeholder="Password" placeholderTextColor="#888"
          value={password} onChangeText={setPassword} secureTextEntry />

        <Text style={styles.label}>Role</Text>
        <View style={styles.roleRow}>
          {['teacher', 'student'].map(r => (
            <TouchableOpacity
              key={r}
              style={[styles.roleBtn, role === r && styles.roleBtnActive]}
              onPress={() => setRole(r)}
            >
              <Text style={[styles.roleBtnText, role === r && styles.roleBtnTextActive]}>
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.btn} onPress={handleRegister} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Register</Text>}
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.link}>Already have an account? Login</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', justifyContent: 'center', padding: 24 },
  card: { backgroundColor: '#16213e', borderRadius: 16, padding: 28 },
  logo: { fontSize: 36, fontWeight: 'bold', color: '#e94560', textAlign: 'center', marginBottom: 4 },
  subtitle: { color: '#aaa', textAlign: 'center', marginBottom: 24, fontSize: 13 },
  input: { backgroundColor: '#0f3460', color: '#fff', borderRadius: 10, padding: 14, marginBottom: 14, fontSize: 15 },
  label: { color: '#aaa', marginBottom: 8 },
  roleRow: { flexDirection: 'row', gap: 12, marginBottom: 18 },
  roleBtn: { flex: 1, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#e94560', alignItems: 'center' },
  roleBtnActive: { backgroundColor: '#e94560' },
  roleBtnText: { color: '#e94560', fontWeight: 'bold' },
  roleBtnTextActive: { color: '#fff' },
  btn: { backgroundColor: '#e94560', borderRadius: 10, padding: 15, alignItems: 'center', marginTop: 4 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  link: { color: '#e94560', textAlign: 'center', marginTop: 16 },
});
