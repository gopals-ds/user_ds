// ─── AVATAR CIRCLE ───────────────────────────────────────────────────────────
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from './theme';
import { getInitials } from '../utils/formatters';

const AVATAR_COLORS = [
  '#2563EB', '#7C3AED', '#DB2777', '#D97706',
  '#16A34A', '#0891B2', '#9333EA', '#EA580C',
];

const colorForName = (name = '') => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

/**
 * Props:
 *  name  – string
 *  size  – number (default 44)
 */
const AvatarCircle = ({ name = '', size = 44 }) => {
  const bg = colorForName(name);
  const initials = getInitials(name);
  const fontSize = size * 0.38;

  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2, backgroundColor: bg }]}>
      <Text style={[styles.text, { fontSize }]}>{initials}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
  text: { color: '#fff', fontWeight: '700' },
});

export default AvatarCircle;
