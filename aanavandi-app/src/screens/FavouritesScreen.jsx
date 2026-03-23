import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { removeFavorite } from '../api';
import { CrowdBadge, RouteBadge } from '../components';
import { COLORS } from '../constants/config';

export default function FavouritesScreen({ navigation }) {
  const { USER_ID, favorites, refreshFavorites } = useApp();

  const handleRemove = async (busId) => {
    await removeFavorite(USER_ID, busId);
    refreshFavorites();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Favourites</Text>
        <Text style={styles.subtitle}>Saved buses with live updates</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {favorites.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🚌</Text>
            <Text style={styles.emptyTitle}>No favourites yet</Text>
            <Text style={styles.emptyText}>Track a bus and tap the heart icon to save it here.</Text>
          </View>
        ) : (
          favorites.map(fav => (
            <View key={fav.id} style={styles.favCard}>
              <View style={styles.favTop}>
                <RouteBadge type={fav.route_type} number={fav.route_number} />
                <TouchableOpacity onPress={() => handleRemove(fav.bus_id)} style={styles.heartBtn}>
                  <Text style={styles.heartIcon}>♥</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.favName}>{fav.bus_name || fav.route_name}</Text>
              <Text style={styles.favRoute}>{fav.route_name}</Text>
              <View style={styles.favMeta}>
                <View style={[styles.statusChip, { backgroundColor: fav.eta_minutes ? '#D1FAE5' : '#F3F4F6' }]}>
                  <View style={[styles.statusDot, { backgroundColor: fav.eta_minutes ? COLORS.success : COLORS.textMuted }]} />
                  <Text style={[styles.statusText, { color: fav.eta_minutes ? COLORS.success : COLORS.textMuted }]}>
                    {fav.eta_minutes ? 'IN TRANSIT' : 'SCHEDULED'}
                  </Text>
                </View>
                {fav.crowd_level && <CrowdBadge level={fav.crowd_level} />}
              </View>
              <View style={styles.favActions}>
                <TouchableOpacity
                  style={styles.trackBtn}
                  onPress={() => navigation.navigate('Tracking', { busId: fav.bus_id })}
                >
                  <Text style={styles.trackBtnText}>Track Live</Text>
                </TouchableOpacity>
                <View style={styles.notifyRow}>
                  <Text style={styles.notifyLabel}>Notify</Text>
                  <Switch
                    value={!!fav.notify}
                    onValueChange={() => {}}
                    trackColor={{ true: COLORS.primary }}
                    thumbColor="#fff"
                  />
                </View>
              </View>
            </View>
          ))
        )}
        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: COLORS.background },
  header:      { padding: 20, paddingBottom: 8 },
  title:       { fontSize: 26, fontWeight: '700', color: COLORS.text },
  subtitle:    { fontSize: 14, color: COLORS.textMuted, marginTop: 4 },
  empty:       { alignItems: 'center', paddingTop: 80 },
  emptyIcon:   { fontSize: 48, marginBottom: 16 },
  emptyTitle:  { fontSize: 18, fontWeight: '700', color: COLORS.text },
  emptyText:   { fontSize: 14, color: COLORS.textMuted, textAlign: 'center', marginTop: 8, maxWidth: 260 },
  favCard:     { backgroundColor: COLORS.card, marginHorizontal: 16, marginBottom: 12, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: COLORS.border },
  favTop:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  heartBtn:    { padding: 4 },
  heartIcon:   { fontSize: 22, color: COLORS.crowdHeavy },
  favName:     { fontSize: 17, fontWeight: '700', color: COLORS.text },
  favRoute:    { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  favMeta:     { flexDirection: 'row', gap: 8, marginTop: 10, alignItems: 'center' },
  statusChip:  { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  statusDot:   { width: 6, height: 6, borderRadius: 3 },
  statusText:  { fontSize: 11, fontWeight: '700' },
  favActions:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 12 },
  trackBtn:    { backgroundColor: COLORS.primary, borderRadius: 10, paddingHorizontal: 18, paddingVertical: 8 },
  trackBtnText:{ color: '#fff', fontWeight: '700', fontSize: 14 },
  notifyRow:   { flexDirection: 'row', alignItems: 'center', gap: 8 },
  notifyLabel: { fontSize: 14, color: COLORS.textMuted },
});
