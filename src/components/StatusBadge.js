// ─── STATUS BADGE — shared across List & Detail (Day 04) ─────────────────────
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from './theme';

/**
 * Props:
 *  status – 0 | 1
 *  size   – 'sm' | 'md'
 */
const StatusBadge = ({ status, size = 'md' }) => {
  const isActive = status === 1;
  const small = size === 'sm';

  return (
    <View style={[styles.badge, isActive ? styles.active : styles.inactive, small && styles.small]}>
      <View style={[styles.dot, isActive ? styles.dotActive : styles.dotInactive]} />
      <Text style={[styles.text, isActive ? styles.textActive : styles.textInactive, small && styles.textSmall]}>
        {isActive ? 'Active' : 'Inactive'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999,
  },
  small: { paddingHorizontal: 7, paddingVertical: 2 },
  active: { backgroundColor: COLORS.activeBadgeBg },
  inactive: { backgroundColor: COLORS.inactiveBadgeBg },
  dot: { width: 6, height: 6, borderRadius: 3 },
  dotActive: { backgroundColor: COLORS.success },
  dotInactive: { backgroundColor: COLORS.textSecondary },
  text: { fontSize: 13, fontWeight: '600' },
  textSmall: { fontSize: 11 },
  textActive: { color: COLORS.activeBadgeText },
  textInactive: { color: COLORS.inactiveBadgeText },
});

export default StatusBadge;
