import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  RefreshControl, StatusBar, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { getNearbyStops } from '../api';
import {
  CrowdBadge, RouteBadge, SectionHeader, LoadingSpinner,
} from '../components';
import { COLORS } from '../constants/config';

export default function HomeScreen({ navigation }) {
  const { user, location, favorites, alerts } = useApp();
  const [nearbyStops, setNearbyStops] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [refreshing,  setRefreshing]  = useState(false);

  const load = async () => {
    if (!location) return;
    try {
      const data = await getNearbyStops(location.latitude, location.longitude, 1500);
      setNearbyStops(data.stops || []);
    } catch (e) {
      console.warn(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [location]);

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  if (loading) return <LoadingSpinner text="Finding nearby stops..." />;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header Section */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good Morning,</Text>
            <Text style={styles.userName}>{user?.name?.split(' ')[0] || 'Navigator'}</Text>
          </View>
          <TouchableOpacity style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name?.[0] || 'A'}</Text>
          </TouchableOpacity>
        </View>

        {/* Dynamic Status / Pulse */}
        <View style={styles.statusRow}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>Transit network is active • {nearbyStops.length} stops nearby</Text>
        </View>

        {/* Current Location Bar */}
        <TouchableOpacity style={styles.locationCard}>
          <View style={styles.locationIcon}>
            <Text style={{ fontSize: 14 }}>📍</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.locationLabel}>CURRENT LOCATION</Text>
            <Text style={styles.locationValue} numberOfLines={1}>
              {user?.home_locality || 'Detecting Location...'}
            </Text>
          </View>
          <Text style={styles.changeBtn}>Change</Text>
        </TouchableOpacity>

        {/* Global Alert if exists */}
        {alerts[0] && (
          <View style={styles.alertCard}>
            <View style={styles.alertIndicator} />
            <View style={{ flex: 1 }}>
              <Text style={styles.alertTitle}>{alerts[0].title}</Text>
              <Text style={styles.alertBody}>{alerts[0].message}</Text>
            </View>
          </View>
        )}

        {/* Main Action: QR SCAN (Premium Design) */}
        <TouchableOpacity
          style={styles.heroCard}
          onPress={() => navigation.navigate('QRScanner')}
          activeOpacity={0.9}
        >
          <View style={styles.heroContent}>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>LIVE ARRIVALS</Text>
            </View>
            <Text style={styles.heroTitle}>Scan at Bus Stop</Text>
            <Text style={styles.heroSub}>Find when your bus arrives by scanning the QR code at the stand.</Text>
            
            <View style={styles.heroBtn}>
              <Text style={styles.heroBtnText}>Launch Scanner</Text>
              <Text style={{ marginLeft: 6, color: COLORS.primary }}>⊡</Text>
            </View>
          </View>
          
          {/* Abstract Pattern Decoration */}
          <View style={styles.decoCircle} />
          <View style={styles.decoSquare} />
        </TouchableOpacity>

        {/* Stats Section */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statEmoji}>🌿</Text>
            <Text style={styles.statVal}>{user?.co2_saved_kg || '0'}kg</Text>
            <Text style={styles.statLab}>CO2 SAVED</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: '#EEF2FF', borderColor: '#C7D2FE' }]}>
            <Text style={styles.statEmoji}>🎟️</Text>
            <Text style={styles.statVal}>{user?.trips_count || '0'}</Text>
            <Text style={styles.statLab}>TRIPS MADE</Text>
          </View>
        </View>

        {/* Nearby Stops Section */}
        <View style={styles.section}>
          <SectionHeader
            title="Nearby Stops"
            action="See All"
            onAction={() => {}}
          />
          {nearbyStops.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No stops found within 1.5km</Text>
            </View>
          ) : (
            nearbyStops.slice(0, 3).map(stop => (
              <TouchableOpacity
                key={stop.id}
                style={styles.stopCard}
                onPress={() => navigation.navigate('StopDetail', { stop })}
                activeOpacity={0.75}
              >
                <View style={styles.stopIconContainer}>
                  <Text style={styles.busEmoji}>🚌</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.stopName}>{stop.name}</Text>
                  <Text style={styles.stopMeta}>
                    {stop.distance_m ? `${Math.round(stop.distance_m)}m away` : 'Near you'}
                  </Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Favourites Section */}
        <View style={styles.section}>
          <SectionHeader
            title="Favourites"
            action="Edit"
            onAction={() => navigation.navigate('Favourites')}
          />
          {favorites.length === 0 ? (
            <TouchableOpacity style={styles.addFavPlaceholder}>
              <Text style={styles.addFavBtn}>+</Text>
              <Text style={styles.addFavText}>Add your daily routes</Text>
            </TouchableOpacity>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.favScroll}>
              {favorites.map(fav => (
                <TouchableOpacity
                  key={fav.id}
                  style={styles.favCard}
                  onPress={() => navigation.navigate('Tracking', { busId: fav.bus_id })}
                >
                  <View style={styles.favTop}>
                    <RouteBadge type={fav.route_type} number={fav.route_number} />
                  </View>
                  <Text style={styles.favName} numberOfLines={1}>{fav.bus_name || fav.route_name}</Text>
                  <Text style={styles.favRoute} numberOfLines={1}>{fav.route_name}</Text>
                  <View style={styles.favFooter}>
                    <View style={[styles.pulseDot, { backgroundColor: fav.eta_minutes ? COLORS.success : COLORS.textMuted }]} />
                    <Text style={styles.favETA}>{fav.eta_minutes ? `${fav.eta_minutes}m` : 'Soon'}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { paddingBottom: 20 },
  header:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 16 },
  greeting:      { fontSize: 15, fontWeight: '500', color: COLORS.textMuted, letterSpacing: 0.2 },
  userName:      { fontSize: 28, fontWeight: '800', color: COLORS.text, marginTop: -2 },
  avatar:        { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center', elevation: 4, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  avatarText:    { color: '#fff', fontSize: 20, fontWeight: '800' },
  statusRow:     { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, marginBottom: 12 },
  statusDot:     { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.success, marginRight: 8 },
  statusText:    { fontSize: 13, color: COLORS.textMuted, fontWeight: '500' },
  locationCard:  { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, marginHorizontal: 20, padding: 16, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, elevation: 1 },
  locationIcon:  { width: 32, height: 32, borderRadius: 10, backgroundColor: COLORS.surface, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  locationLabel: { fontSize: 10, fontWeight: '800', color: COLORS.textMuted, letterSpacing: 0.5 },
  locationValue: { fontSize: 15, fontWeight: '600', color: COLORS.text, marginTop: 2 },
  changeBtn:     { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  alertCard:     { marginHorizontal: 20, marginTop: 12, backgroundColor: '#FFF7ED', borderRadius: 16, padding: 16, flexDirection: 'row', borderWidth: 1, borderColor: '#FFEDD5' },
  alertIndicator:{ width: 4, borderRadius: 2, backgroundColor: COLORS.warning, marginRight: 12 },
  alertTitle:    { fontSize: 14, fontWeight: '700', color: '#9A3412' },
  alertBody:     { fontSize: 13, color: '#9A3412', marginTop: 2, opacity: 0.8 },
  heroCard:      { margin: 20, backgroundColor: COLORS.primary, borderRadius: 24, padding: 24, overflow: 'hidden', elevation: 8, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 16 },
  heroContent:   { zIndex: 1 },
  heroBadge:     { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, alignSelf: 'flex-start', marginBottom: 12 },
  heroBadgeText: { color: '#fff', fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  heroTitle:     { fontSize: 24, fontWeight: '800', color: '#fff' },
  heroSub:       { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 8, lineHeight: 21, maxWidth: '80%' },
  heroBtn:       { marginTop: 20, backgroundColor: '#fff', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 14, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center' },
  heroBtnText:   { color: COLORS.primary, fontWeight: '700', fontSize: 14 },
  decoCircle:    { position: 'absolute', top: -40, right: -40, width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.1)' },
  decoSquare:    { position: 'absolute', bottom: -20, right: 20, width: 60, height: 60, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.08)', transform: [{ rotate: '45deg' }] },
  statsRow:      { flexDirection: 'row', paddingHorizontal: 20, marginBottom: 20 },
  statBox:       { flex: 1, backgroundColor: COLORS.card, borderRadius: 20, padding: 16, marginRight: 12, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  statEmoji:     { fontSize: 20, marginBottom: 4 },
  statVal:       { fontSize: 18, fontWeight: '800', color: COLORS.text },
  statLab:       { fontSize: 9, fontWeight: '800', color: COLORS.textMuted, letterSpacing: 0.5, marginTop: 2 },
  section:       { paddingHorizontal: 24, marginBottom: 24 },
  stopCard:      { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderRadius: 18, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  stopIconContainer: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  busEmoji:      { fontSize: 18 },
  stopName:      { fontSize: 16, fontWeight: '700', color: COLORS.text },
  stopMeta:      { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  chevron:       { fontSize: 24, color: COLORS.border, marginLeft: 8 },
  favScroll:     { paddingLeft: 0, marginTop: 4 },
  favCard:       { width: 160, backgroundColor: COLORS.card, borderRadius: 20, padding: 16, marginRight: 16, borderWidth: 1, borderColor: COLORS.border },
  favTop:        { marginBottom: 12 },
  favName:       { fontSize: 15, fontWeight: '700', color: COLORS.text },
  favRoute:      { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  favFooter:     { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  pulseDot:      { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  favETA:        { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  emptyCard:     { padding: 24, backgroundColor: COLORS.surface, borderRadius: 18, alignItems: 'center' },
  emptyText:     { color: COLORS.textMuted, fontSize: 14, fontWeight: '500' },
  addFavPlaceholder: { padding: 24, borderStyle: 'dashed', borderWidth: 2, borderColor: COLORS.border, borderRadius: 20, alignItems: 'center' },
  addFavBtn:     { fontSize: 24, color: COLORS.primary, fontWeight: '700' },
  addFavText:    { fontSize: 14, color: COLORS.textMuted, marginTop: 4, fontWeight: '500' },
});