import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { planTrip } from '../api';
import { CrowdBadge, LoadingSpinner } from '../components';
import { COLORS } from '../constants/config';

const STOPS = [
  { label: 'Thampanoor Bus Terminal', qr: 'THAMP-01' },
  { label: 'East Fort Central',       qr: 'EASTFORT-01' },
  { label: 'Palayam',                 qr: 'PALAYAM-01' },
  { label: 'Kazhakkoottam',           qr: 'KAZHAK-01' },
  { label: 'Technopark Phase III',    qr: 'TECHNO-01' },
  { label: 'Kochi Vyttila Hub',       qr: 'VYTTILA-01' },
  { label: 'Kovalam Beach',           qr: 'KOVALAM-01' },
];

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function PlannerScreen({ navigation }) {
  const [fromIdx,  setFromIdx]  = useState(0);
  const [toIdx,    setToIdx]    = useState(5);
  const [results,  setResults]  = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState(null);

  const swap = () => { const t = fromIdx; setFromIdx(toIdx); setToIdx(t); };

  const search = async () => {
    setLoading(true); setError(null); setResults(null);
    try {
      const res = await planTrip(STOPS[fromIdx].qr, STOPS[toIdx].qr);
      setResults(res);
    } catch (e) {
      setError('Could not find trips. Check your API server is running.');
    } finally {
      setLoading(false);
    }
  };

  const crowdColor = (level) => ({
    LOW:   COLORS.crowdLow,
    MID:   COLORS.crowdMid,
    HEAVY: COLORS.crowdHeavy,
  }[level] || COLORS.textMuted);

  // Fake 7-day bars for display (real data would come from API)
  const trendBars = [
    { day: 'S', pct: 30 }, { day: 'M', pct: 85 }, { day: 'T', pct: 95 },
    { day: 'W', pct: 70 }, { day: 'T', pct: 80 }, { day: 'F', pct: 90 }, { day: 'S', pct: 45 },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Trip Planner</Text>
          <Text style={styles.subtitle}>Optimise your journey with 7-day crowd analytics.</Text>
        </View>

        {/* From / To picker */}
        <View style={styles.card}>
          <Text style={styles.inputLabel}>FROM</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
            {STOPS.map((s, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.stopPill, fromIdx === i && styles.stopPillActive]}
                onPress={() => setFromIdx(i)}
              >
                <Text style={[styles.stopPillText, fromIdx === i && styles.stopPillTextActive]}>
                  {s.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TouchableOpacity style={styles.swapBtn} onPress={swap}>
            <Text style={styles.swapIcon}>⇅</Text>
          </TouchableOpacity>

          <Text style={styles.inputLabel}>TO</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {STOPS.map((s, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.stopPill, toIdx === i && styles.stopPillActive]}
                onPress={() => setToIdx(i)}
              >
                <Text style={[styles.stopPillText, toIdx === i && styles.stopPillTextActive]}>
                  {s.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.findBtn} onPress={search}>
              <Text style={styles.findBtnText}>🔍  Find Trips</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.crowdBtn}>
              <Text style={styles.crowdBtnText}>✦  Least Crowded</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.dateLabel}>📅  Today, {new Date().toLocaleDateString('en-IN', { day:'numeric', month:'short' })}</Text>
        </View>

        {/* Results */}
        {loading && <LoadingSpinner text="Finding best trips..." />}
        {error   && <Text style={styles.errorText}>{error}</Text>}

        {results && (
          <>
            <Text style={styles.sectionTitle}>Upcoming Schedules</Text>
            {results.options?.length === 0 && (
              <Text style={styles.emptyText}>No direct routes found between these stops.</Text>
            )}
            {(results.options || []).map((opt, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.tripCard, i === 0 && styles.tripCardBest]}
                onPress={() => navigation.navigate('Tracking', { busId: opt.bus_id })}
                activeOpacity={0.88}
              >
                {i === 0 && (
                  <View style={styles.bestChip}><Text style={styles.bestChipText}>⚡ BEST CHOICE</Text></View>
                )}
                <View style={styles.tripCardTop}>
                  <Text style={styles.busName}>{opt.bus_name || opt.route_name}</Text>
                  <Text style={styles.busPlatform}>Platform · {opt.climate?.replace('_', ' ')}</Text>
                </View>
                <View style={styles.timeRow}>
                  <Text style={styles.timeText}>{opt.departure?.slice(0,5)}</Text>
                  <View style={styles.timeLine}>
                    <View style={styles.timeLineBar} />
                    <Text style={styles.timeDuration}>{opt.duration?.slice(0,5) || '45 MINS'}</Text>
                    <View style={styles.timeLineBar} />
                  </View>
                  <Text style={styles.timeText}>{opt.arrival?.slice(0,5)}</Text>
                </View>
                <View style={styles.predRow}>
                  <Text style={styles.predLabel}>CROWD PREDICTION</Text>
                  <View style={styles.predRight}>
                    <CrowdBadge level={opt.crowd_prediction?.predicted_crowd || 'LOW'} />
                    <Text style={[styles.predPct, { color: crowdColor(opt.crowd_prediction?.predicted_crowd) }]}>
                      ({opt.crowd_prediction?.predicted_occupancy || 0}%)
                    </Text>
                    <Text style={styles.predBasis}>Based on last 7 days</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.trackLiveBtn}
                  onPress={() => navigation.navigate('Tracking', { busId: opt.bus_id })}>
                  <Text style={styles.trackLiveText}>Track Live</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            ))}

            {/* 7-day trend */}
            <View style={styles.trendCard}>
              <Text style={styles.trendIcon}>📊</Text>
              <Text style={styles.trendTitle}>7-Day Trends</Text>
              <Text style={styles.trendInsight}>{results.insight}</Text>
              <View style={styles.barChart}>
                {trendBars.map((b, i) => (
                  <View key={i} style={styles.barCol}>
                    <View style={[styles.bar, { height: b.pct * 0.6, backgroundColor: b.pct > 80 ? COLORS.crowdHeavy : b.pct > 50 ? COLORS.crowdMid : COLORS.crowdLow }]} />
                    <Text style={styles.barLabel}>{b.day}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Route map placeholder */}
            <View style={styles.mapCard}>
              <Text style={styles.mapCardTitle}>Route Map</Text>
              <View style={styles.mapPlaceholder}>
                <Text style={styles.mapPlaceholderText}>Kerala</Text>
              </View>
              <View style={styles.mapLegend}>
                <View style={styles.legendDot} />
                <Text style={styles.legendText}>Live Traffic: Smooth</Text>
              </View>
            </View>
          </>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:             { flex: 1, backgroundColor: COLORS.background },
  header:           { padding: 20, paddingBottom: 0 },
  title:            { fontSize: 26, fontWeight: '700', color: COLORS.text },
  subtitle:         { fontSize: 14, color: COLORS.textMuted, marginTop: 4 },
  card:             { backgroundColor: COLORS.card, margin: 16, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: COLORS.border },
  inputLabel:       { fontSize: 11, fontWeight: '700', color: COLORS.textMuted, letterSpacing: 1, marginBottom: 8 },
  stopPill:         { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, marginRight: 8, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.background },
  stopPillActive:   { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  stopPillText:     { fontSize: 13, color: COLORS.text },
  stopPillTextActive:{ color: '#fff', fontWeight: '600' },
  swapBtn:          { alignSelf: 'center', width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, justifyContent: 'center', alignItems: 'center', marginVertical: 8 },
  swapIcon:         { fontSize: 16, color: COLORS.text },
  actionRow:        { flexDirection: 'row', gap: 10, marginTop: 16 },
  findBtn:          { flex: 1, backgroundColor: COLORS.primary, borderRadius: 20, paddingVertical: 12, alignItems: 'center' },
  findBtnText:      { color: '#fff', fontWeight: '700', fontSize: 14 },
  crowdBtn:         { flex: 1, backgroundColor: COLORS.success, borderRadius: 20, paddingVertical: 12, alignItems: 'center' },
  crowdBtnText:     { color: '#fff', fontWeight: '700', fontSize: 14 },
  dateLabel:        { fontSize: 13, color: COLORS.textMuted, marginTop: 10 },
  sectionTitle:     { fontSize: 17, fontWeight: '700', color: COLORS.text, marginHorizontal: 16, marginBottom: 10, marginTop: 4 },
  tripCard:         { backgroundColor: COLORS.card, marginHorizontal: 16, marginBottom: 12, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: COLORS.border },
  tripCardBest:     { borderColor: COLORS.primary, borderWidth: 2 },
  bestChip:         { alignSelf: 'flex-start', backgroundColor: '#EFF6FF', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3, marginBottom: 8 },
  bestChipText:     { color: COLORS.primary, fontSize: 11, fontWeight: '700' },
  tripCardTop:      { marginBottom: 10 },
  busName:          { fontSize: 16, fontWeight: '700', color: COLORS.text },
  busPlatform:      { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  timeRow:          { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  timeText:         { fontSize: 20, fontWeight: '700', color: COLORS.text },
  timeLine:         { flex: 1, alignItems: 'center', marginHorizontal: 10 },
  timeLineBar:      { height: 1, backgroundColor: COLORS.border, width: '40%' },
  timeDuration:     { fontSize: 11, color: COLORS.textMuted, fontWeight: '600', marginVertical: 3 },
  predRow:          { borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 10, marginBottom: 10 },
  predLabel:        { fontSize: 10, color: COLORS.textMuted, letterSpacing: 0.5, marginBottom: 6, fontWeight: '600' },
  predRight:        { flexDirection: 'row', alignItems: 'center', gap: 8 },
  predPct:          { fontSize: 14, fontWeight: '700' },
  predBasis:        { fontSize: 11, color: COLORS.textMuted },
  trackLiveBtn:     { borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, paddingVertical: 8, alignItems: 'center' },
  trackLiveText:    { color: COLORS.primary, fontWeight: '600', fontSize: 14 },
  trendCard:        { backgroundColor: COLORS.primary, marginHorizontal: 16, marginBottom: 12, borderRadius: 16, padding: 16 },
  trendIcon:        { fontSize: 20, marginBottom: 4 },
  trendTitle:       { color: '#fff', fontSize: 16, fontWeight: '700' },
  trendInsight:     { color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 6, lineHeight: 18 },
  barChart:         { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 16, height: 60 },
  barCol:           { alignItems: 'center', flex: 1 },
  bar:              { width: 20, borderRadius: 4, marginBottom: 4 },
  barLabel:         { color: 'rgba(255,255,255,0.7)', fontSize: 11 },
  mapCard:          { backgroundColor: COLORS.card, marginHorizontal: 16, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: COLORS.border },
  mapCardTitle:     { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  mapPlaceholder:   { height: 140, backgroundColor: '#EBF0EB', borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  mapPlaceholderText:{ color: COLORS.textMuted, fontSize: 14 },
  mapLegend:        { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 6 },
  legendDot:        { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.success },
  legendText:       { fontSize: 12, color: COLORS.textMuted },
  errorText:        { color: COLORS.crowdHeavy, textAlign: 'center', padding: 20 },
  emptyText:        { color: COLORS.textMuted, textAlign: 'center', padding: 20 },
});
