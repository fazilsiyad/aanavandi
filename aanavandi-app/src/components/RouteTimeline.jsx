import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function RouteTimeline({ stops = [], nextStopId }) {
  return (
    <View style={styles.container}>
      {stops.map((stop, i) => {
        const isPassed = i === 0;
        const isNext   = stop.id === nextStopId;
        return (
          <View key={stop.id || i} style={styles.row}>
            <View style={styles.line}>
              <View style={[styles.dot, isPassed && styles.dotPassed, isNext && styles.dotNext]} />
              {i < stops.length - 1 && (
                <View style={[styles.connector, isPassed && styles.connectorPassed]} />
              )}
            </View>
            <View style={[styles.content, isNext && styles.contentNext]}>
              <View style={styles.stopRow}>
                <Text style={[styles.stopName, isNext && styles.stopNameNext]}>{stop.name}</Text>
                <Text style={[styles.stopTime, isNext && styles.stopTimeNext]}>
                  {stop.scheduled_time ? stop.scheduled_time.slice(0,5) : '–'}
                </Text>
              </View>
              {isPassed && <Text style={styles.status}>Departed on time</Text>}
              {isNext    && <Text style={styles.statusNext}>Arriving soon</Text>}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container:       { paddingHorizontal: 16 },
  row:             { flexDirection: 'row', marginBottom: 8 },
  line:            { width: 28, alignItems: 'center' },
  dot:             { width: 12, height: 12, borderRadius: 6, backgroundColor: '#E5E7EB', borderWidth: 2, borderColor: '#6B7280', zIndex: 1 },
  dotPassed:       { backgroundColor: '#6B7280', borderColor: '#6B7280' },
  dotNext:         { backgroundColor: '#1A56DB', borderColor: '#1A56DB', width: 16, height: 16, borderRadius: 8 },
  connector:       { width: 2, flex: 1, backgroundColor: '#E5E7EB', marginTop: 2 },
  connectorPassed: { backgroundColor: '#6B7280' },
  content:         { flex: 1, paddingBottom: 20, paddingLeft: 8 },
  contentNext:     { backgroundColor: '#EFF6FF', padding: 8, borderLeftWidth: 3, borderLeftColor: '#1A56DB' },
  stopRow:         { flexDirection: 'row', justifyContent: 'space-between' },
  stopName:        { fontSize: 15, fontWeight: '600', color: '#111827' },
  stopNameNext:    { color: '#1A56DB', fontSize: 16 },
  stopTime:        { fontSize: 14, color: '#6B7280' },
  stopTimeNext:    { color: '#1A56DB', fontWeight: '700' },
  status:          { fontSize: 12, color: '#6B7280', marginTop: 2 },
  statusNext:      { fontSize: 12, color: '#1A56DB', fontWeight: '600', marginTop: 2 },
});