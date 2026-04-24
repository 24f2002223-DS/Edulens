import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  ActivityIndicator, Alert, TouchableOpacity,
} from 'react-native';
import { apiCall } from '../utils/api';

const LABEL_COLORS = {
  Strong: '#2ecc71',
  Moderate: '#3498db',
  Weak: '#e67e22',
  'Needs Attention': '#e74c3c',
};

const DIM_ICONS = {
  learning_style: '📚',
  cognitive_ability: '🧠',
  engagement: '⚡',
  collaboration: '🤝',
  discipline: '🎯',
};

function ScoreBar({ score, label }) {
  const pct = ((score / 4) * 100).toFixed(0);
  const color = LABEL_COLORS[label] || '#e94560';
  return (
    <View style={bar.container}>
      <View style={bar.track}>
        <View style={[bar.fill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
      <Text style={[bar.pct, { color }]}>{score.toFixed(1)}</Text>
    </View>
  );
}

const bar = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  track: { flex: 1, height: 10, backgroundColor: '#0f3460', borderRadius: 5, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5 },
  pct: { width: 30, fontSize: 13, fontWeight: 'bold', textAlign: 'right' },
});

export default function ClassAnalyticsScreen({ route, navigation }) {
  const { class_id, class_name } = route.params;
  const [analytics, setAnalytics] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [ana, stu] = await Promise.all([
        apiCall(`/analytics/class/${class_id}`),
        apiCall(`/analytics/students/${class_id}`),
      ]);
      setAnalytics(ana);
      setStudents(stu);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <View style={styles.center}><ActivityIndicator color="#e94560" size="large" /></View>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Class Header */}
      <View style={styles.headerCard}>
        <Text style={styles.classTitle}>{class_name}</Text>
        <Text style={styles.classMeta}>{students.length} students evaluated</Text>
      </View>

      {/* Dimension Averages */}
      <Text style={styles.sectionTitle}>Class Dimension Scores</Text>
      {analytics?.dimension_averages?.map((dim, idx) => (
        <View key={idx} style={styles.dimCard}>
          <View style={styles.dimHeader}>
            <Text style={styles.dimIcon}>{DIM_ICONS[dim.dimension] || '📊'}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.dimName}>{dim.dimension.replace(/_/g, ' ')}</Text>
              <View style={[styles.labelBadge, { backgroundColor: LABEL_COLORS[dim.label] + '22' }]}>
                <Text style={[styles.labelText, { color: LABEL_COLORS[dim.label] }]}>{dim.label}</Text>
              </View>
            </View>
          </View>
          <ScoreBar score={dim.score} label={dim.label} />
        </View>
      ))}

      {/* Insights */}
      {analytics?.insights?.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>💡 Insights</Text>
          {analytics.insights.map((insight, i) => (
            <View key={i} style={styles.insightCard}>
              <Text style={styles.insightText}>{insight}</Text>
            </View>
          ))}
        </>
      )}

      {/* Student List */}
      <Text style={styles.sectionTitle}>Student Profiles</Text>
      {students.map((s, idx) => {
        const topDim = s.scores?.reduce((a, b) => a.score > b.score ? a : b, { score: 0 });
        const weakDim = s.scores?.reduce((a, b) => a.score < b.score ? a : b, { score: 99 });
        return (
          <TouchableOpacity
            key={idx}
            style={styles.studentCard}
            onPress={() => navigation.navigate('StudentProfile', { student_id: s.student_id })}
          >
            <View style={styles.studentLeft}>
              <Text style={styles.studentName}>{s.student_name}</Text>
              <Text style={styles.studentRoll}>Roll No: {s.roll_number}</Text>
              {topDim?.dimension && (
                <Text style={styles.studentTag}>
                  💪 Strong: {topDim.dimension.replace(/_/g, ' ')}
                </Text>
              )}
            </View>
            <View style={styles.studentRight}>
              {s.scores?.slice(0, 3).map((sc, i) => (
                <View key={i} style={[styles.miniLabel, { backgroundColor: LABEL_COLORS[sc.label] + '33' }]}>
                  <Text style={[styles.miniLabelText, { color: LABEL_COLORS[sc.label] }]}>{sc.label}</Text>
                </View>
              ))}
            </View>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1a1a2e' },
  headerCard: {
    backgroundColor: '#e94560', borderRadius: 14, padding: 20, marginBottom: 20,
  },
  classTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  classMeta: { color: 'rgba(255,255,255,0.75)', marginTop: 4, fontSize: 13 },
  sectionTitle: { color: '#fff', fontSize: 17, fontWeight: 'bold', marginBottom: 12, marginTop: 8 },
  dimCard: {
    backgroundColor: '#16213e', borderRadius: 12, padding: 14, marginBottom: 10,
  },
  dimHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  dimIcon: { fontSize: 22 },
  dimName: { color: '#fff', fontWeight: 'bold', textTransform: 'capitalize', fontSize: 14 },
  labelBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, marginTop: 4 },
  labelText: { fontSize: 11, fontWeight: 'bold' },
  insightCard: {
    backgroundColor: '#16213e', borderRadius: 10, padding: 14,
    marginBottom: 8, borderLeftWidth: 3, borderLeftColor: '#e94560',
  },
  insightText: { color: '#ccc', fontSize: 13, lineHeight: 20 },
  studentCard: {
    backgroundColor: '#16213e', borderRadius: 12, padding: 14,
    marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between',
  },
  studentLeft: { flex: 1 },
  studentName: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  studentRoll: { color: '#aaa', fontSize: 12, marginTop: 2 },
  studentTag: { color: '#2ecc71', fontSize: 12, marginTop: 4 },
  studentRight: { gap: 4, alignItems: 'flex-end' },
  miniLabel: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  miniLabelText: { fontSize: 10, fontWeight: 'bold' },
});
