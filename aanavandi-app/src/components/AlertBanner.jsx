import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const SEVERITY_STYLES = {
  INFO:     { bg:'#EFF6FF', border:'#1A56DB', text:'#1E40AF' },
  WARNING:  { bg:'#FEF3C7', border:'#D97706', text:'#92400E' },
  CRITICAL: { bg:'#FEE2E2', border:'#DC2626', text:'#991B1B' },
};

export default function AlertBanner({ alert }) {
  if (!alert) return null;
  const s = SEVERITY_STYLES[alert.severity] || SEVERITY_STYLES.INFO;
  return (
    <View style={[styles.banner, { backgroundColor: s.bg, borderLeftColor: s.border }]}>
      <Text style={[styles.title, { color: s.text }]}>{alert.title}</Text>
      <Text style={[styles.msg,   { color: s.text }]}>{alert.message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { marginHorizontal:16, marginBottom:12, padding:14, borderLeftWidth:4 },
  title:  { fontWeight:'700', fontSize:14 },
  msg:    { fontSize:13, marginTop:3, lineHeight:18 },
});