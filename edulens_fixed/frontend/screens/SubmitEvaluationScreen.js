import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import { apiCall } from '../utils/api';

const LIKERT = [
  { label: 'Poor', value: 1, color: '#e74c3c' },
  { label: 'Average', value: 2, color: '#e67e22' },
  { label: 'Good', value: 3, color: '#3498db' },
  { label: 'Excellent', value: 4, color: '#2ecc71' },
];

export default function SubmitEvaluationScreen({ route, navigation }) {
  const { classes, surveys } = route.params;
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSurvey, setSelectedSurvey] = useState(null);
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [survey, setSurvey] = useState(null);
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(1);   // 1=select, 2=evaluate
  const [loading, setLoading] = useState(false);

  const loadStudents = async (classId) => {
    setSelectedClass(classId);
    const data = await apiCall(`/surveys/students/${classId}`);
    setStudents(data);
  };

  const loadSurvey = async (surveyId) => {
    const data = await apiCall(`/surveys/${surveyId}`);
    setSurvey(data);
    setSelectedSurvey(surveyId);
    // Initialize answers to 0
    const init = {};
    data.questions.forEach((_, i) => { init[i] = 0; });
    setAnswers(init);
  };

  const goToEvaluate = () => {
    if (!selectedClass || !selectedSurvey || !selectedStudent)
      return Alert.alert('Error', 'Select class, survey and student');
    setStep(2);
  };

  const submitEvaluation = async () => {
    const unanswered = Object.values(answers).filter(v => v === 0).length;
    if (unanswered > 0) return Alert.alert('Error', `Please answer all ${unanswered} remaining questions`);
    setLoading(true);
    try {
      const answersArray = Object.entries(answers).map(([qi, score]) => ({
        question_index: parseInt(qi), score,
      }));
      const result = await apiCall('/responses/submit', 'POST', {
        survey_id: selectedSurvey,
        student_id: selectedStudent,
        answers: answersArray,
      });
      Alert.alert('✅ Submitted!', 'Scores computed successfully', [
        { text: 'View Profile', onPress: () => navigation.navigate('StudentProfile', { student_id: selectedStudent }) },
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  if (step === 2 && survey) {
    return (
      <ScrollView style={styles.container}>
        <Text style={styles.title}>Evaluating: {students.find(s => s.id === selectedStudent)?.name}</Text>
        <Text style={styles.subtitle}>{survey.title}</Text>

        {survey.questions.map((q, idx) => (
          <View key={idx} style={styles.qCard}>
            <Text style={styles.dimBadge}>{q.dimension.replace(/_/g, ' ')}</Text>
            <Text style={styles.qText}>{q.text}</Text>
            <View style={styles.likertRow}>
              {LIKERT.map(opt => (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.likertBtn, answers[idx] === opt.value && { backgroundColor: opt.color }]}
                  onPress={() => setAnswers(prev => ({ ...prev, [idx]: opt.value }))}
                >
                  <Text style={[styles.likertLabel, answers[idx] === opt.value && styles.likertLabelActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        <TouchableOpacity style={styles.btn} onPress={submitEvaluation} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Submit Evaluation</Text>}
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.sectionLabel}>1. Select Class</Text>
      {classes.map(cls => (
        <TouchableOpacity key={cls.id} style={[styles.optBtn, selectedClass === cls.id && styles.optBtnActive]}
          onPress={() => loadStudents(cls.id)}>
          <Text style={[styles.optText, selectedClass === cls.id && styles.optTextActive]}>{cls.name}</Text>
        </TouchableOpacity>
      ))}

      {students.length > 0 && <>
        <Text style={styles.sectionLabel}>2. Select Student</Text>
        {students.map(s => (
          <TouchableOpacity key={s.id} style={[styles.optBtn, selectedStudent === s.id && styles.optBtnActive]}
            onPress={() => setSelectedStudent(s.id)}>
            <Text style={[styles.optText, selectedStudent === s.id && styles.optTextActive]}>
              {s.roll_number}. {s.name}
            </Text>
          </TouchableOpacity>
        ))}
      </>}

      {surveys.length > 0 && <>
        <Text style={styles.sectionLabel}>3. Select Survey</Text>
        {surveys.map(s => (
          <TouchableOpacity key={s.id} style={[styles.optBtn, selectedSurvey === s.id && styles.optBtnActive]}
            onPress={() => loadSurvey(s.id)}>
            <Text style={[styles.optText, selectedSurvey === s.id && styles.optTextActive]}>{s.title}</Text>
          </TouchableOpacity>
        ))}
      </>}

      <TouchableOpacity style={[styles.btn, { marginTop: 16 }]} onPress={goToEvaluate}>
        <Text style={styles.btnText}>Start Evaluation →</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', padding: 16 },
  title: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  subtitle: { color: '#e94560', marginBottom: 16, fontSize: 13 },
  sectionLabel: { color: '#e94560', fontWeight: 'bold', fontSize: 13, marginBottom: 8, marginTop: 16 },
  optBtn: { borderWidth: 1, borderColor: '#0f3460', borderRadius: 10, padding: 12, marginBottom: 8 },
  optBtnActive: { backgroundColor: '#e94560', borderColor: '#e94560' },
  optText: { color: '#aaa' },
  optTextActive: { color: '#fff', fontWeight: 'bold' },
  qCard: { backgroundColor: '#16213e', borderRadius: 10, padding: 14, marginBottom: 14 },
  dimBadge: { color: '#e94560', fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase', marginBottom: 4 },
  qText: { color: '#fff', fontSize: 14, marginBottom: 12 },
  likertRow: { flexDirection: 'row', gap: 6 },
  likertBtn: {
    flex: 1, padding: 8, borderRadius: 6, borderWidth: 1,
    borderColor: '#0f3460', alignItems: 'center',
  },
  likertLabel: { color: '#aaa', fontSize: 11 },
  likertLabelActive: { color: '#fff', fontWeight: 'bold' },
  btn: {
    backgroundColor: '#e94560', borderRadius: 10,
    padding: 15, alignItems: 'center', marginBottom: 40,
  },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
