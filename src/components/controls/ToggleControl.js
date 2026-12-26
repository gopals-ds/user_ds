// ─── CONTROL: toggle / status (0|1) (Day 02) ─────────────────────────────────
import React from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import { COLORS } from '../theme';

/**
 * Props:
 *  fieldConfig – FieldConfig
 *  value       – 0 | 1
 *  onChange    – (value: 0|1) => void
 *  error       – string | null
 */
const ToggleControl = ({ fieldConfig, value, onChange, error, editable = true }) => {
  const isActive = value === 1 || value === true;
  const isReadOnly = fieldConfig.isReadOnly;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>
        {fieldConfig.label}
        {fieldConfig.isRequired && <Text style={styles.required}> *</Text>}
      </Text>
      <View style={styles.row}>
        <Switch
          value={isActive}
          onValueChange={(v) => !isReadOnly && editable && onChange(v ? 1 : 0)}
          disabled={isReadOnly || !editable}
          trackColor={{ false: COLORS.border, true: COLORS.primary }}
          thumbColor={isActive ? COLORS.surface : COLORS.placeholder}
          accessibilityRole="switch"
          accessibilityLabel={fieldConfig.label}
          accessibilityState={{ checked: isActive }}
        />
        <Text style={[styles.statusLabel, isActive ? styles.active : styles.inactive]}>
          {isActive ? 'Active (1)' : 'Inactive (0)'}
        </Text>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 8 },
  required: { color: COLORS.danger },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  statusLabel: { fontSize: 14, fontWeight: '600' },
  active: { color: COLORS.success },
  inactive: { color: COLORS.textSecondary },
  error: { color: COLORS.danger, fontSize: 12, marginTop: 4 },
});

export default ToggleControl;
