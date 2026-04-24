import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import { apiCall } from '../utils/api';

const DIMENSIONS = [
  'learning_style', 'cognitive_ability',
  'engagement', 'collaboration', 'discipline',
];

const DEFAULT_QUESTIONS = [
  { text: 'Student grasps visual diagrams quickly', dimension: 'learning_style' },
  { text: 'Student responds well to verbal instructions', dimension: 'learning_style' },
  { text: 'Student solves novel problems independently', dimension: 'cognitive_ability' },
  { text: 'Student demonstrates logical thinking', dimension: 'cognitive_ability' },
  { text: 'Student pays attention during class', dimension: 'engagement' },
  { text: 'Student actively participates in discussions', dimension: 'engagement' },
  { text: 'Student works well in group activities', dimension: 'collaboration' },
  { text: 'Student shows leadership in teams', dimension: 'collaboration' },
  { text: 'Student completes tasks on time', dimension: 'discipline' },
  { text: 'Student is consistent in performance', dimension: 'discipline' },
];

export default function CreateSurveyScreen({ route, navigation }) {
  const { classes } = route.params;
  const [title, setTitle] = useState('Term Holistic Evaluation');
  const [selectedClass, setSelectedClass] = useState(classes[0]?.id || '');
  const [questions, setQuestions] = useState(DEFAULT_QUESTIONS);
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!title || !selectedClass) return Alert.alert('Error', 'Fill all fields');
    setLoading(true);
    try {
      await apiCall('/surveys/', 'POST', {
        title, class_id: selectedClass, questions,
      });
      Alert.alert('Success', 'Survey created!', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.label}>Survey Title</Text>
      <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholderTextColor="#888" />

      <Text style={styles.label}>Select Class</Text>
      {classes.map(cls => (
        <TouchableOpacity
          key={cls.id}
          style={[styles.optionBtn, selectedClass === cls.id && styles.optionBtnActive]}
          onPress={() => setSelectedClass(cls.id)}
        >
          <Text style={[styles.optionText, selectedClass === cls.id && styles.optionTextActive]}>
            {cls.name}
          </Text>
        </TouchableOpacity>
      ))}

      <Text style={[styles.label, { marginTop: 16 }]}>Questions ({questions.length})</Text>
      {questions.map((q, idx) => (
        <View key={idx} style={styles.questionCard}>
          <Text style={styles.dimBadge}>{q.dimension.replace('_', ' ')}</Text>
          <Text style={styles.questionText}>{q.text}</Text>
        </View>
      ))}

      <Text style={styles.hint}>Using default 10-question template. 2 questions per dimension.</Text>

      <TouchableOpacity style={styles.btn} onPress={handleCreate} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Create Survey</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', padding: 16 },
  label: { color: '#aaa', fontSize: 13, marginBottom: 8, marginTop: 4 },
  input: {
    backgroundColor: '#16213e', color: '#fff', borderRadius: 10,
    padding: 14, marginBottom: 14, fontSize: 15,
  },
  optionBtn: {
    borderWidth: 1, borderColor: '#0f3460', borderRadius: 10,
    padding: 12, marginBottom: 8,
  },
  optionBtnActive: { backgroundColor: '#e94560', borderColor: '#e94560' },
  optionText: { color: '#aaa' },
  optionTextActive: { color: '#fff', fontWeight: 'bold' },
  questionCard: { backgroundColor: '#16213e', borderRadius: 8, padding: 12, marginBottom: 8 },
  dimBadge: {
    color: '#e94560', fontSize: 11, fontWeight: 'bold',
    textTransform: 'uppercase', marginBottom: 4,
  },
  questionText: { color: '#fff', fontSize: 14 },
  hint: { color: '#555', fontSize: 12, marginBottom: 16, marginTop: 4 },
  btn: {
    backgroundColor: '#e94560', borderRadius: 10,
    padding: 15, alignItems: 'center', marginBottom: 40,
  },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
