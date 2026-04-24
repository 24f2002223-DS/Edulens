import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  ActivityIndicator, Alert,
} from 'react-native';
import { apiCall } from '../utils/api';

const LABEL_COLORS = {
  Strong: '#2ecc71',
  Moderate: '#3498db',
  Weak: '#e67e22',
  'Needs Attention': '#e74c3c',
};

const LABEL_ICONS = {
  Strong: '🌟',
  Moderate: '📈',
  Weak: '⚠️',
  'Needs Attention': '🚨',
};

const DIM_ICONS = {
  learning_style: '📚',
  cognitive_ability: '🧠',
  engagement: '⚡',
  collaboration: '🤝',
  discipline: '🎯',
};

const IMPROVEMENT_TIPS = {
  learning_style: 'Try visual aids, mind maps, and hands-on activities to reinforce learning.',
  cognitive_ability: 'Encourage problem-solving puzzles and analytical exercises daily.',
  engagement: 'Participate actively in class discussions and interactive sessions.',
  collaboration: 'Join group projects and team activities to build teamwork skills.',
  discipline: 'Set small daily goals and track task completion with a planner.',
};

function RadarDot({ score, max = 4 }) {
  const pct = (score / max) * 100;
  const color = score >= 3.5 ? '#2ecc71' : score >= 2.5 ? '#3498db' : score >= 1.5 ? '#e67e22' : '#e74c3c';
  return (
    <View style={[radar.bar, { width: `${pct}%`, backgroundColor: color }]} />
  );
}

const radar = StyleSheet.create({
  bar: { height: 12, borderRadius: 6 },
});

export default function StudentProfileScreen({ route }) {
  const { student_id } = route.params;
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadReport(); }, [student_id]);

  const loadReport = async () => {
    try {
      const data = await apiCall(`/analytics/student/${student_id}`);
      setReport(data);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <View style={styles.center}><ActivityIndicator color="#e94560" size="large" /></View>
  );

  if (!report || !report.scores?.length) return (
    <View style={styles.center}>
      <Text style={styles.emptyIcon}>📋</Text>
      <Text style={styles.emptyText}>No evaluation data yet.</Text>
      <Text style={styles.emptySubText}>Ask your teacher to submit an evaluation.</Text>
    </View>
  );

  const strong = report.scores.filter(s => s.label === 'Strong');
  const weak = report.scores.filter(s => ['Weak', 'Needs Attention'].includes(s.label));
  const overallAvg = (report.scores.reduce((sum, s) => sum + s.score, 0) / report.scores.length).toFixed(2);
  const overallLabel = overallAvg >= 3.5 ? 'Strong' : overallAvg >= 2.5 ? 'Moderate' : overallAvg >= 1.5 ? 'Weak' : 'Needs Attention';

  return (
    <ScrollView style={styles.container}>
      {/* Profile Header */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{report.student_name[0]}</Text>
        </View>
        <View>
          <Text style={styles.studentName}>{report.student_name}</Text>
          <Text style={styles.rollNumber}>Roll No: {report.roll_number}</Text>
          <View style={[styles.overallBadge, { backgroundColor: LABEL_COLORS[overallLabel] }]}>
            <Text style={styles.overallBadgeText}>
              {LABEL_ICONS[overallLabel]} Overall: {overallLabel}  ({overallAvg}/4.0)
            </Text>
          </View>
        </View>
      </View>

      {/* Dimension Breakdown */}
      <Text style={styles.sectionTitle}>Dimension Breakdown</Text>
      {report.scores.map((s, idx) => (
        <View key={idx} style={styles.dimCard}>
          <View style={styles.dimRow}>
            <Text style={styles.dimIcon}>{DIM_ICONS[s.dimension] || '📊'}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.dimName}>{s.dimension.replace(/_/g, ' ')}</Text>
              <View style={styles.barTrack}>
                <RadarDot score={s.score} />
              </View>
            </View>
            <View style={[styles.labelPill, { backgroundColor: LABEL_COLORS[s.label] + '22' }]}>
              <Text style={[styles.labelPillText, { color: LABEL_COLORS[s.label] }]}>
                {LABEL_ICONS[s.label]} {s.label}
              </Text>
            </View>
          </View>
          <Text style={styles.scoreText}>Score: {s.score.toFixed(1)} / 4.0</Text>
        </View>
      ))}

      {/* Strengths */}
      {strong.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>💪 Strengths</Text>
          {strong.map((s, i) => (
            <View key={i} style={[styles.infoCard, { borderLeftColor: '#2ecc71' }]}>
              <Text style={styles.infoText}>
                {DIM_ICONS[s.dimension]} {s.dimension.replace(/_/g, ' ')} — Performing excellently
              </Text>
            </View>
          ))}
        </>
      )}

      {/* Areas to Improve */}
      {weak.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>📌 Areas to Improve</Text>
          {weak.map((s, i) => (
            <View key={i} style={[styles.infoCard, { borderLeftColor: LABEL_COLORS[s.label] }]}>
              <Text style={[styles.infoLabel, { color: LABEL_COLORS[s.label] }]}>
                {DIM_ICONS[s.dimension]} {s.dimension.replace(/_/g, ' ')}
              </Text>
              <Text style={styles.infoText}>{IMPROVEMENT_TIPS[s.dimension]}</Text>
            </View>
          ))}
        </>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1a1a2e', padding: 32 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  emptySubText: { color: '#aaa', textAlign: 'center' },
  profileCard: {
    backgroundColor: '#16213e', borderRadius: 14, padding: 20,
    flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 20,
  },
  avatar: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#e94560', justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  studentName: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  rollNumber: { color: '#aaa', fontSize: 13, marginTop: 2 },
  overallBadge: { marginTop: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, alignSelf: 'flex-start' },
  overallBadgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  sectionTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginBottom: 10, marginTop: 4 },
  dimCard: {
    backgroundColor: '#16213e', borderRadius: 12, padding: 14, marginBottom: 10,
  },
  dimRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  dimIcon: { fontSize: 20 },
  dimName: { color: '#fff', fontWeight: 'bold', textTransform: 'capitalize', fontSize: 14, marginBottom: 6 },
  barTrack: {
    backgroundColor: '#0f3460', borderRadius: 6, overflow: 'hidden', height: 12,
  },
  labelPill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  labelPillText: { fontSize: 11, fontWeight: 'bold' },
  scoreText: { color: '#aaa', fontSize: 12 },
  infoCard: {
    backgroundColor: '#16213e', borderRadius: 10, padding: 14,
    marginBottom: 8, borderLeftWidth: 3,
  },
  infoLabel: { fontWeight: 'bold', marginBottom: 4, fontSize: 13 },
  infoText: { color: '#ccc', fontSize: 13, lineHeight: 20 },
});
