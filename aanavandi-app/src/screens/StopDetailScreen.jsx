import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getStopByQR } from '../api';
import { CrowdBadge, RouteBadge, LoadingSpinner, ErrorMessage } from '../components';
import { COLORS } from '../constants/config';

const FILTERS = ['All Routes', 'AC Low Floor', 'Inter-City', 'Minibuses'];

export default function StopDetailScreen({ route, navigation }) {
  const { stop: passedStop, qrCode } = route.params || {};
  const [data,       setData]       = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);
  const [filter,     setFilter]     = useState('All Routes');
  const [refreshing, setRefreshing] = useState(false);

  const qr = qrCode || passedStop?.qr_code;

  const load = async () => {
    try {
      setError(null);
      const res = await getStopByQR(qr);
      setData(res);
    } catch (e) {
      setError('Could not load arrivals. Check your connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (qr) load(); }, [qr]);

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  if (loading) return <LoadingSpinner text="Loading arrivals..." />;
  if (error)   return <ErrorMessage message={error} onRetry={load} />;

  const stop     = data?.stop     || passedStop;
  const arrivals = data?.arrivals || [];

  const getWeatherIcon = () => '☀';

  return (
    <SafeAreaView style={styles.safe}>
      {/* Map placeholder header */}
      <View style={styles.mapArea}>
        <View style={styles.mapBadge}>
          <Text style={styles.mapLabel}>CURRENT STOP</Text>
          <View style={styles.mapStopRow}>
            <View>
              <Text style={styles.mapStopName}>{stop?.name}</Text>
              <Text style={styles.mapStopSub}>{stop?.locality}</Text>
            </View>
            <View style={styles.busIconCircle}>
              <Text style={{ fontSize: 20 }}>🚌</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Filter pills */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterPill, filter === f && styles.filterPillActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Upcoming arrivals */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Upcoming Arrivals</Text>
            <View style={styles.liveChip}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE SYNCING</Text>
            </View>
          </View>

          {arrivals.length === 0 ? (
            <Text style={styles.emptyText}>No upcoming arrivals found at this stop.</Text>
          ) : (
            arrivals.map((a, i) => (
              <TouchableOpacity
                key={i}
                style={styles.arrivalCard}
                onPress={() => navigation.navigate('Tracking', { busId: a.bus_id })}
                activeOpacity={0.85}
              >
                <View style={styles.arrivalLeft}>
                  <RouteBadge type={a.route_type} number={a.route_number} />
                  <View style={{ marginLeft: 12 }}>
                    <Text style={styles.arrTo}>TO {a.destination?.toUpperCase()}</Text>
                    <Text style={styles.arrName}>{a.bus_name || a.route_name}</Text>
                  </View>
                </View>
                <View style={styles.arrivalRight}>
                  <Text style={styles.arrEta}>
                    {a.eta_minutes != null ? `${a.eta_minutes} min` : '–'}
                  </Text>
                  {a.delay_minutes > 0 ? (
                    <Text style={styles.arrDelay}>+{a.delay_minutes}m delay</Text>
                  ) : (
                    <Text style={styles.arrOntime}>On time</Text>
                  )}
                </View>
                <View style={styles.arrivalBottom}>
                  {a.crowd_level && <CrowdBadge level={a.crowd_level} />}
                  <View style={styles.arrIcons}>
                    {a.wifi      && <Text style={styles.arrIcon}>📶</Text>}
                    {a.accessible && <Text style={styles.arrIcon}>♿</Text>}
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Bottom info cards */}
        <View style={styles.infoRow}>
          <View style={[styles.infoCard, { backgroundColor: COLORS.primary }]}>
            <Text style={styles.infoIcon}>ℹ</Text>
            <Text style={styles.infoTitle}>Service Alert</Text>
            <Text style={styles.infoMsg}>Routes via this stop may face slight delays today.</Text>
          </View>
          <View style={styles.infoCardLight}>
            <Text style={styles.infoLightTitle}>Nearby Kiosk</Text>
            <Text style={styles.infoLightSub}>{stop?.has_kiosk ? '● Available' : '○ None'}</Text>
          </View>
        </View>

        <View style={styles.weatherCard}>
          <Text style={styles.weatherTemp}>28°C</Text>
          <Text style={styles.weatherDesc}>SUNNY TRIVANDRUM</Text>
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:           { flex: 1, backgroundColor: COLORS.background },
  mapArea:        { height: 160, backgroundColor: '#C8DBC8', justifyContent: 'flex-end' },
  mapBadge:       { backgroundColor: COLORS.card, margin: 12, borderRadius: 14, padding: 14 },
  mapLabel:       { fontSize: 10, letterSpacing: 1, color: COLORS.textMuted, fontWeight: '600' },
  mapStopRow:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  mapStopName:    { fontSize: 18, fontWeight: '700', color: COLORS.text },
  mapStopSub:     { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  busIconCircle:  { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' },
  filters:        { paddingHorizontal: 16, paddingVertical: 10, flexGrow: 0 },
  filterPill:     { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, marginRight: 8, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border },
  filterPillActive:{ backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterText:     { fontSize: 13, color: COLORS.text },
  filterTextActive:{ color: '#fff', fontWeight: '600' },
  section:        { paddingHorizontal: 16 },
  sectionHeaderRow:{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle:   { fontSize: 17, fontWeight: '700', color: COLORS.text },
  liveChip:       { flexDirection: 'row', alignItems: 'center', gap: 4 },
  liveDot:        { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.success },
  liveText:       { fontSize: 11, color: COLORS.success, fontWeight: '700' },
  arrivalCard:    { backgroundColor: COLORS.card, borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  arrivalLeft:    { flexDirection: 'row', alignItems: 'center', flex: 1 },
  arrivalRight:   { alignItems: 'flex-end' },
  arrTo:          { fontSize: 11, color: COLORS.primary, fontWeight: '700', letterSpacing: 0.5 },
  arrName:        { fontSize: 15, fontWeight: '600', color: COLORS.text, marginTop: 2 },
  arrEta:         { fontSize: 22, fontWeight: '700', color: COLORS.text },
  arrDelay:       { fontSize: 12, color: COLORS.crowdHeavy, fontWeight: '600' },
  arrOntime:      { fontSize: 12, color: COLORS.crowdLow, fontWeight: '600' },
  arrivalBottom:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  arrIcons:       { flexDirection: 'row', gap: 6 },
  arrIcon:        { fontSize: 14 },
  infoRow:        { flexDirection: 'row', paddingHorizontal: 16, gap: 12, marginBottom: 12 },
  infoCard:       { flex: 1, borderRadius: 14, padding: 14 },
  infoIcon:       { color: '#fff', fontSize: 18, marginBottom: 6 },
  infoTitle:      { color: '#fff', fontWeight: '700', fontSize: 14 },
  infoMsg:        { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 4, lineHeight: 17 },
  infoCardLight:  { flex: 1, borderRadius: 14, padding: 14, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, justifyContent: 'center', alignItems: 'center' },
  infoLightTitle: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  infoLightSub:   { fontSize: 13, color: COLORS.textMuted, marginTop: 4 },
  weatherCard:    { marginHorizontal: 16, borderRadius: 14, padding: 16, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  weatherTemp:    { fontSize: 28, fontWeight: '700', color: COLORS.text },
  weatherDesc:    { fontSize: 11, color: COLORS.textMuted, letterSpacing: 1, marginTop: 2 },
  emptyText:      { color: COLORS.textMuted, fontSize: 14, textAlign: 'center', paddingVertical: 24 },
});
