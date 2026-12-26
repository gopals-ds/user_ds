// ─── CONTROL: checkbox (multi-select as checkboxes) (Day 02) ─────────────────
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../theme';

/**
 * Props:
 *  fieldConfig – FieldConfig (options array)
 *  value       – string[]
 *  onChange    – (values: string[]) => void
 *  error       – string | null
 */
const CheckboxControl = ({ fieldConfig, value = [], onChange, error, editable = true }) => {
  const options = fieldConfig.options ?? [];
  const isReadOnly = fieldConfig.isReadOnly;

  const toggle = (optValue) => {
    if (isReadOnly || !editable) return;
    const next = value.includes(optValue)
      ? value.filter(v => v !== optValue)
      : [...value, optValue];
    onChange(next);
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>
        {fieldConfig.label}
        {fieldConfig.isRequired && <Text style={styles.required}> *</Text>}
      </Text>
      {options.map(opt => {
        const checked = value.includes(opt.value);
        return (
          <TouchableOpacity
            key={String(opt.value)}
            style={styles.row}
            onPress={() => toggle(opt.value)}
            disabled={opt.disabled || isReadOnly || !editable}
            accessibilityRole="checkbox"
            accessibilityState={{ checked }}>
            <View style={[styles.box, checked && styles.boxChecked]}>
              {checked && <Text style={styles.tick}>✓</Text>}
            </View>
            <Text style={[styles.optLabel, opt.disabled && styles.disabled]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 8 },
  required: { color: COLORS.danger },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 10 },
  box: {
    width: 20, height: 20, borderRadius: 4,
    borderWidth: 2, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.inputBg,
  },
  boxChecked: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tick: { color: '#fff', fontSize: 12, fontWeight: '700' },
  optLabel: { fontSize: 15, color: COLORS.text },
  disabled: { color: COLORS.placeholder },
  error: { color: COLORS.danger, fontSize: 12, marginTop: 4 },
});

export default CheckboxControl;
