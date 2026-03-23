import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import CrowdBadge from './CrowdBadge';
import RouteBadge from './RouteBadge';

export default function BusCard({ bus, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.left}>
        <RouteBadge type={bus.route_type} number={bus.route_number} />
        <View style={styles.info}>
          <Text style={styles.routeName} numberOfLines={1}>{bus.route_name}</Text>
          <Text style={styles.plate}>{bus.plate_number}</Text>
        </View>
      </View>
      <View style={styles.right}>
        {bus.crowd_level && <CrowdBadge level={bus.crowd_level} />}
        {bus.eta_minutes != null && <Text style={styles.eta}>{bus.eta_minutes} min</Text>}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card:      { backgroundColor: '#fff', borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, borderWidth: 1, borderColor: '#E5E7EB' },
  left:      { flexDirection: 'row', alignItems: 'center', flex: 1 },
  info:      { marginLeft: 10, flex: 1 },
  routeName: { fontSize: 14, fontWeight: '600', color: '#111827' },
  plate:     { fontSize: 12, color: '#6B7280', marginTop: 2 },
  right:     { alignItems: 'flex-end', gap: 4 },
  eta:       { fontSize: 13, fontWeight: '700', color: '#1A56DB', marginTop: 4 },
});