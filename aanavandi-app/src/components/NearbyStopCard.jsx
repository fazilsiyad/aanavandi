import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import CrowdBadge from './CrowdBadge';
import RouteBadge from './RouteBadge';

export default function NearbyStopCard({ stop, arrivals = [], onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.header}>
        <View style={styles.iconBox}><Text style={styles.icon}>🚌</Text></View>
        <Text style={styles.stopName}>{stop.name}</Text>
        <Text style={styles.distance}>{stop.distance_m ? `${Math.round(stop.distance_m)}m` : '–'}</Text>
      </View>
      {arrivals.slice(0,2).map((a,i) => (
        <View key={i} style={styles.arrivalRow}>
          <RouteBadge type={a.route_type} number={a.route_number} />
          <Text style={styles.destination} numberOfLines={1}>{a.destination || a.route_name}</Text>
          <View style={styles.right}>
            <Text style={styles.eta}>{a.eta_minutes != null ? `${a.eta_minutes} mins` : '–'}</Text>
            {a.crowd_level && <CrowdBadge level={a.crowd_level} />}
          </View>
        </View>
      ))}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card:       { backgroundColor:'#fff', borderRadius:14, padding:14, marginBottom:12, borderWidth:1, borderColor:'#E5E7EB' },
  header:     { flexDirection:'row', alignItems:'center', marginBottom:10 },
  iconBox:    { width:36, height:36, borderRadius:8, backgroundColor:'#EFF6FF', justifyContent:'center', alignItems:'center', marginRight:10 },
  icon:       { fontSize:16 },
  stopName:   { flex:1, fontSize:15, fontWeight:'700', color:'#111827' },
  distance:   { fontSize:13, color:'#1A56DB', fontWeight:'600' },
  arrivalRow: { flexDirection:'row', alignItems:'center', paddingVertical:6, borderTopWidth:1, borderTopColor:'#F3F4F6', gap:8 },
  destination:{ flex:1, fontSize:13, color:'#374151' },
  right:      { alignItems:'flex-end', gap:4 },
  eta:        { fontSize:13, fontWeight:'700', color:'#111827' },
});