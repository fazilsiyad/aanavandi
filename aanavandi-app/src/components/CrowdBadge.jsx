import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const CROWD_STYLES = {
  LOW:   { bg: '#D1FAE5', text: '#059669' },
  MID:   { bg: '#FEF3C7', text: '#D97706' },
  HEAVY: { bg: '#FEE2E2', text: '#DC2626' },
};

export default function CrowdBadge({ level = 'LOW', size = 'sm' }) {
  const style = CROWD_STYLES[level] || CROWD_STYLES.LOW;
  return (
    <View style={[styles.badge, { backgroundColor: style.bg }, size === 'lg' && styles.badgeLg]}>
      <Text style={[styles.text, { color: style.text }, size === 'lg' && styles.textLg]}>
        {level}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge:   { borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' },
  badgeLg: { paddingHorizontal: 12, paddingVertical: 5 },
  text:    { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  textLg:  { fontSize: 13 },
});