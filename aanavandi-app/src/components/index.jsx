import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { COLORS } from '../constants/config';

export { default as CrowdBadge }      from './CrowdBadge';
export { default as RouteBadge }      from './RouteBadge';
export { default as BusCard }         from './BusCard';
export { default as RouteTimeline }   from './RouteTimeline';
export { default as CrowdTrendChart } from './CrowdTrendChart';
export { default as NearbyStopCard }  from './NearbyStopCard';
export { default as AlertBanner }     from './AlertBanner';

export const ClimateBadge = ({ climate }) => {
  const labels = { NON_AC:'Non-AC', AC:'AC', AC_PREMIUM:'AC Premium' };
  return (
    <View style={[s.badge, { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border }]}>
      <Text style={[s.badgeText, { color: COLORS.primary }]}>{labels[climate]||climate}</Text>
    </View>
  );
};

export const SectionHeader = ({ title, action, onAction }) => (
  <View style={s.sectionHeader}>
    <Text style={s.sectionTitle}>{title}</Text>
    {action && (
      <TouchableOpacity onPress={onAction} activeOpacity={0.7}>
        <Text style={s.sectionAction}>{action}</Text>
      </TouchableOpacity>
    )}
  </View>
);

export const LoadingSpinner = ({ text = 'Loading...' }) => (
  <View style={s.center}>
    <ActivityIndicator size="large" color={COLORS.primary} />
    <Text style={s.loadingText}>{text}</Text>
  </View>
);

export const ErrorMessage = ({ message, onRetry }) => (
  <View style={s.center}>
    <Text style={s.errorText}>{message}</Text>
    {onRetry && (
      <TouchableOpacity style={s.retryBtn} onPress={onRetry} activeOpacity={0.8}>
        <Text style={s.retryText}>Try again</Text>
      </TouchableOpacity>
    )}
  </View>
);

const s = StyleSheet.create({
  badge:        { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  badgeText:    { fontSize: 11, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' },
  sectionHeader:{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, marginTop: 10 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text, letterSpacing: -0.3 },
  sectionAction:{ fontSize: 13, color: COLORS.primary, fontWeight: '700' },
  center:       { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  loadingText:  { marginTop: 16, color: COLORS.textMuted, fontSize: 15, fontWeight: '500' },
  errorText:    { color: COLORS.crowdHeavy, fontSize: 15, textAlign: 'center', marginBottom: 20, fontWeight: '500' },
  retryBtn:     { backgroundColor: COLORS.primary, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12, elevation: 2, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8 },
  retryText:    { color: '#fff', fontWeight: '700', fontSize: 15 },
});