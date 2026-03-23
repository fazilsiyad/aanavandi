import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getBusTracking } from '../api';
import { CrowdBadge, ClimateBadge, LoadingSpinner, ErrorMessage } from '../components';
import { COLORS } from '../constants/config';

export default function TrackingScreen({ route, navigation }) {
  const { busId } = route.params || { busId: 11 };
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.15, duration: 800, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1,    duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const load = async () => {
    try {
      setError(null);
      const res = await getBusTracking(busId);
      setData(res);
    } catch (e) {
      setError('Could not load tracking data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 15000); // refresh every 15s
    return () => clearInterval(interval);
  }, [busId]);

  if (loading) return <LoadingSpinner text="Loading live tracking..." />;
  if (error)   return <ErrorMessage message={error} onRetry={load} />;

  const { bus, position, crowd, route_stops, fare } = data || {};

  return (
    <SafeAreaView style={styles.safe}>
      {/* Map area with live bus indicator */}
      <View style={styles.mapArea}>
        <View style={styles.liveChip}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>{bus?.plate_number}</Text>
          <View style={styles.liveBadge}><Text style={styles.liveBadgeText}>LIVE</Text></View>
        </View>
        <Animated.View style={[styles.busDot, { transform: [{ scale: pulse }] }]}>
          <Text style={{ fontSize: 20 }}>🚌</Text>
        </Animated.View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Bus info header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.routeName}>{bus?.route_name}</Text>
            <View style={styles.headerMeta}>
              <Text style={styles.metaText}>⏱  Departs {bus?.origin}</Text>
              <Text style={styles.dot}>  •  </Text>
              <Text style={styles.metaText}>{bus?.route_type}</Text>
            </View>
          </View>
          <View style={styles.fareBlock}>
            <Text style={styles.fareAmount}>₹{fare?.adult_fare || '–'}</Text>
            <Text style={styles.fareLabel}>ADULT FARE</Text>
          </View>
        </View>

        {/* Stats grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>CROWD STATUS</Text>
            {crowd ? <CrowdBadge level={crowd.crowd_level} size="lg" /> : <Text style={styles.statValue}>–</Text>}
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>NEXT STOP ETA</Text>
            <Text style={styles.statValue}>
              {position?.eta_minutes != null ? `${position.eta_minutes} Mins` : '–'}
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>CLIMATE</Text>
            {bus && <ClimateBadge climate={bus.climate} />}
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>CURRENT SPEED</Text>
            <Text style={styles.statValue}>
              {position?.speed_kmh != null ? `${position.speed_kmh} km/h` : '–'}
            </Text>
          </View>
        </View>

        {/* Route Timeline */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Route Timeline</Text>
          {(route_stops || []).map((stop, i) => {
            const isNext = stop.id === position?.next_stop_id;
            const isPassed = i === 0;
            return (
              <View key={stop.id} style={styles.timelineRow}>
                <View style={styles.timelineLine}>
                  <View style={[
                    styles.timelineDot,
                    isPassed && styles.dotPassed,
                    isNext   && styles.dotNext,
                  ]} />
                  {i < (route_stops.length - 1) && (
                    <View style={[styles.timelineConnector, isPassed && styles.connectorPassed]} />
                  )}
                </View>
                <View style={[styles.timelineContent, isNext && styles.timelineContentNext]}>
                  {isNext && (
                    <View style={styles.nextRow}>
                      <View style={styles.arrivingSoonChip}>
                        <Text style={styles.arrivingSoonText}>ARRIVING SOON</Text>
                      </View>
                      <Text style={styles.nextStopLabel}>Next Stop</Text>
                    </View>
                  )}
                  <View style={styles.timelineStopRow}>
                    <Text style={[styles.stopName, isNext && styles.stopNameNext]}>{stop.name}</Text>
                    <Text style={[styles.stopTime, isNext && styles.stopTimeNext]}>
                      {stop.scheduled_time ? stop.scheduled_time.slice(0, 5) : '–'}
                    </Text>
                  </View>
                  {isPassed && <Text style={styles.statusText}>Departed on time</Text>}
                  {!isPassed && !isNext && position?.eta_minutes && (
                    <Text style={styles.statusText}>ETA: {position.eta_minutes + (i * 15)} mins</Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        {/* Purchase button */}
        <TouchableOpacity style={styles.purchaseBtn} activeOpacity={0.88}>
          <Text style={styles.purchaseBtnText}>🎟  Purchase Mobile Ticket</Text>
        </TouchableOpacity>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:               { flex: 1, backgroundColor: COLORS.background },
  mapArea:            { height: 200, backgroundColor: '#C8DBC8', justifyContent: 'center', alignItems: 'center', position: 'relative' },
  liveChip:           { position: 'absolute', top: 14, left: 14, flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, gap: 6 },
  liveDot:            { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.success },
  liveText:           { fontSize: 13, fontWeight: '600', color: COLORS.text },
  liveBadge:          { backgroundColor: COLORS.success, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  liveBadgeText:      { color: '#fff', fontSize: 10, fontWeight: '700' },
  busDot:             { width: 52, height: 52, borderRadius: 26, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' },
  header:             { backgroundColor: COLORS.card, margin: 16, borderRadius: 16, padding: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', borderWidth: 1, borderColor: COLORS.border },
  routeName:          { fontSize: 22, fontWeight: '700', color: COLORS.text, maxWidth: 200 },
  headerMeta:         { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  metaText:           { fontSize: 13, color: COLORS.textMuted },
  dot:                { color: COLORS.textMuted },
  fareBlock:          { alignItems: 'flex-end' },
  fareAmount:         { fontSize: 26, fontWeight: '700', color: COLORS.primary },
  fareLabel:          { fontSize: 10, color: COLORS.textMuted, letterSpacing: 0.5, marginTop: 2 },
  statsGrid:          { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 10, marginBottom: 8 },
  statCard:           { width: '47%', backgroundColor: COLORS.card, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: COLORS.border },
  statLabel:          { fontSize: 10, color: COLORS.textMuted, letterSpacing: 0.5, fontWeight: '600', marginBottom: 6 },
  statValue:          { fontSize: 18, fontWeight: '700', color: COLORS.text },
  section:            { paddingHorizontal: 16, marginBottom: 16 },
  sectionTitle:       { fontSize: 17, fontWeight: '700', color: COLORS.text, marginBottom: 16 },
  timelineRow:        { flexDirection: 'row', marginBottom: 8 },
  timelineLine:       { width: 28, alignItems: 'center' },
  timelineDot:        { width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.border, borderWidth: 2, borderColor: COLORS.textMuted, zIndex: 1 },
  dotPassed:          { backgroundColor: COLORS.textMuted, borderColor: COLORS.textMuted },
  dotNext:            { backgroundColor: COLORS.primary, borderColor: COLORS.primary, width: 16, height: 16, borderRadius: 8 },
  timelineConnector:  { width: 2, flex: 1, backgroundColor: COLORS.border, marginTop: 2 },
  connectorPassed:    { backgroundColor: COLORS.textMuted },
  timelineContent:    { flex: 1, paddingBottom: 20, paddingLeft: 8 },
  timelineContentNext:{ backgroundColor: '#EFF6FF', borderRadius: 12, padding: 10, borderLeftWidth: 3, borderLeftColor: COLORS.primary, borderRadius: 0 },
  nextRow:            { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  arrivingSoonChip:   { backgroundColor: COLORS.success, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 2 },
  arrivingSoonText:   { color: '#fff', fontSize: 10, fontWeight: '700' },
  nextStopLabel:      { fontSize: 12, color: COLORS.primary, fontWeight: '600' },
  timelineStopRow:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stopName:           { fontSize: 15, fontWeight: '600', color: COLORS.text },
  stopNameNext:       { color: COLORS.primary, fontSize: 16 },
  stopTime:           { fontSize: 14, color: COLORS.textMuted },
  stopTimeNext:       { color: COLORS.primary, fontWeight: '700', fontSize: 15 },
  statusText:         { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  purchaseBtn:        { marginHorizontal: 16, backgroundColor: COLORS.primary, borderRadius: 16, padding: 18, alignItems: 'center' },
  purchaseBtnText:    { color: '#fff', fontSize: 16, fontWeight: '700' },
});
