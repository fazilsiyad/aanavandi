import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const COLORS = {
  CITY:       { bg: '#E5E7EB', text: '#374151' },
  FAST:       { bg: '#DBEAFE', text: '#1D4ED8' },
  SUPERFAST:  { bg: '#FEF3C7', text: '#92400E' },
  AC:         { bg: '#EEF2FF', text: '#4338CA' },
  AC_PREMIUM: { bg: '#EEF2FF', text: '#4338CA' },
  INTERCITY:  { bg: '#FEE2E2', text: '#991B1B' },
  METRO:      { bg: '#D1FAE5', text: '#065F46' },
};

export default function RouteBadge({ type, number }) {
  const c = COLORS[type] || COLORS.CITY;
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <Text style={[styles.text, { color: c.text }]}>{number}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4, minWidth: 52, alignItems: 'center' },
  text:  { fontSize: 12, fontWeight: '700' },
});