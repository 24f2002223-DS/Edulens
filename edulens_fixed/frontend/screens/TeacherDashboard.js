import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiCall } from '../utils/api';

export default function TeacherDashboard({ navigation }) {
  const [classes, setClasses] = useState([]);
  const [surveys, setSurveys] = useState([]);
  const [teacherName, setTeacherName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    const unsubscribe = navigation.addListener('focus', loadData);
    return unsubscribe;
  }, []);

  const loadData = async () => {
    const name = await AsyncStorage.getItem('name');
    setTeacherName(name || 'Teacher');
    try {
      const [cls, srv] = await Promise.all([
        apiCall('/surveys/classes'),
        apiCall('/surveys/'),
      ]);
      setClasses(cls);
      setSurveys(srv);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await AsyncStorage.clear();
    navigation.replace('Login');
  };

  if (loading) return (
    <View style={styles.center}><ActivityIndicator color="#e94560" size="large" /></View>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {teacherName} 👋</Text>
          <Text style={styles.subGreeting}>Manage your classroom insights</Text>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{classes.length}</Text>
          <Text style={styles.statLabel}>Classes</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{surveys.length}</Text>
          <Text style={styles.statLabel}>Surveys</Text>
        </View>
      </View>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.actionCard}
          onPress={() => navigation.navigate('CreateSurvey', { classes })}>
          <Text style={styles.actionIcon}>📋</Text>
          <Text style={styles.actionText}>Create Survey</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionCard}
          onPress={() => navigation.navigate('SubmitEvaluation', { classes, surveys })}>
          <Text style={styles.actionIcon}>✍️</Text>
          <Text style={styles.actionText}>Evaluate Student</Text>
        </TouchableOpacity>
      </View>

      {/* Classes List */}
      <Text style={styles.sectionTitle}>My Classes</Text>
      {classes.length === 0 ? (
        <Text style={styles.emptyText}>No classes yet. Create a survey to get started.</Text>
      ) : classes.map(cls => (
        <TouchableOpacity
          key={cls.id}
          style={styles.classCard}
          onPress={() => navigation.navigate('ClassAnalytics', { class_id: cls.id, class_name: cls.name })}
        >
          <View>
            <Text style={styles.className}>{cls.name}</Text>
            <Text style={styles.classSubtitle}>Tap to view analytics →</Text>
          </View>
          <Text style={styles.arrow}>📊</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1a1a2e' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, marginTop: 8 },
  greeting: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  subGreeting: { color: '#aaa', fontSize: 13 },
  logoutBtn: { backgroundColor: '#e94560', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8 },
  logoutText: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  statCard: { flex: 1, backgroundColor: '#16213e', borderRadius: 12, padding: 16, alignItems: 'center' },
  statNum: { color: '#e94560', fontSize: 28, fontWeight: 'bold' },
  statLabel: { color: '#aaa', fontSize: 13 },
  sectionTitle: { color: '#fff', fontSize: 17, fontWeight: 'bold', marginBottom: 12 },
  actionRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  actionCard: {
    flex: 1, backgroundColor: '#0f3460', borderRadius: 12,
    padding: 18, alignItems: 'center', gap: 8,
  },
  actionIcon: { fontSize: 28 },
  actionText: { color: '#fff', fontWeight: 'bold', fontSize: 13, textAlign: 'center' },
  classCard: {
    backgroundColor: '#16213e', borderRadius: 12, padding: 16,
    marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  className: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  classSubtitle: { color: '#aaa', fontSize: 12, marginTop: 4 },
  arrow: { fontSize: 22 },
  emptyText: { color: '#aaa', textAlign: 'center', marginTop: 20 },
});
