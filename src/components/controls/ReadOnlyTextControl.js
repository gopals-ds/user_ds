// ─── CONTROL: readOnlyText (Day 02) ──────────────────────────────────────────
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../theme';
import { formatTimestamp } from '../../utils/formatters';

/**
 * Props:
 *  fieldConfig – FieldConfig
 *  value       – string | null
 *  isTimestamp – bool (auto-format ISO timestamps)
 */
const ReadOnlyTextControl = ({ fieldConfig, value, isTimestamp = true }) => {
  if (fieldConfig.controlType === 'hidden') return null;

  const display = isTimestamp ? formatTimestamp(value) : (value ?? '—');

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{fieldConfig.label}</Text>
      <Text style={styles.value}>{display}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { marginBottom: 16 },
  label: { fontSize: 12, color: COLORS.placeholder, marginBottom: 2 },
  value: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' },
});

export default ReadOnlyTextControl;
