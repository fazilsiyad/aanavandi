import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const DEFAULT_DATA = [
  { day:'S', pct:30 },{ day:'M', pct:85 },{ day:'T', pct:95 },
  { day:'W', pct:70 },{ day:'T', pct:80 },{ day:'F', pct:90 },{ day:'S', pct:45 },
];

function barColor(pct) {
  if (pct >= 80) return '#DC2626';
  if (pct >= 50) return '#D97706';
  return '#059669';
}

export default function CrowdTrendChart({ data = DEFAULT_DATA, height = 80 }) {
  return (
    <View style={styles.container}>
      <View style={[styles.chart, { height }]}>
        {data.map((item, i) => (
          <View key={i} style={styles.col}>
            <View style={styles.barWrap}>
              <View style={[styles.bar, { height: (item.pct/100)*(height-20), backgroundColor: barColor(item.pct) }]} />
            </View>
            <Text style={styles.label}>{item.day}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%' },
  chart:     { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  col:       { flex: 1, alignItems: 'center' },
  barWrap:   { flex: 1, justifyContent: 'flex-end', width: '100%', alignItems: 'center' },
  bar:       { width: 18, borderRadius: 4 },
  label:     { fontSize: 11, color: '#6B7280', marginTop: 4 },
});