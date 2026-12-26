// ─── CONTROL: DatePicker (Day 03) ─────────────────────────────────────────────
// Pure-RN date picker using text input + native date parsing.
// If you add @react-native-community/datetimepicker, swap the TextInput for it.

import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Platform, StyleSheet } from 'react-native';
import { COLORS } from '../theme';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Props:
 *  fieldConfig  – FieldConfig
 *  value        – string | null  (YYYY-MM-DD)
 *  onChange     – (value: string | null) => void
 *  error        – string | null
 *  allValues    – all form values (for cross-field DOA >= DOB)
 */
const DatePickerControl = ({
  fieldConfig,
  value,
  onChange,
  error,
  editable = true,
}) => {
  const [inputText, setInputText] = useState(value ?? '');
  const isReadOnly = fieldConfig.isReadOnly;

  const handleChange = (text) => {
    setInputText(text);
    if (text === '') { onChange(null); return; }
    if (DATE_RE.test(text)) {
      const d = new Date(text + 'T00:00:00');
      if (!isNaN(d.getTime())) onChange(text);
      else onChange(null);
    }
  };

  const handleBlur = () => {
    if (!DATE_RE.test(inputText ?? '') && inputText !== '') {
      setInputText(value ?? '');
    }
  };

  const displayValue = value ?? '';

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>
        {fieldConfig.label}
        {fieldConfig.isRequired && <Text style={styles.required}> *</Text>}
      </Text>
      <View style={[styles.inputRow, error && styles.inputError, isReadOnly && styles.readOnly]}>
        <Text style={styles.icon}>📅</Text>
        <TextInput
          style={styles.input}
          value={isReadOnly ? displayValue : inputText}
          onChangeText={isReadOnly ? undefined : handleChange}
          onBlur={handleBlur}
          editable={!isReadOnly && editable}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={COLORS.placeholder}
          keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'numeric'}
          maxLength={10}
          accessibilityLabel={fieldConfig.label}
          accessibilityHint="Enter date in YYYY-MM-DD format"
        />
        {!isReadOnly && editable && value && (
          <TouchableOpacity onPress={() => { onChange(null); setInputText(''); }}>
            <Text style={styles.clearBtn}>×</Text>
          </TouchableOpacity>
        )}
      </View>
      <Text style={styles.hint}>Format: YYYY-MM-DD</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 6 },
  required: { color: COLORS.danger },
  inputRow: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 10,
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.inputBg,
  },
  icon: { fontSize: 16, marginRight: 8 },
  input: { flex: 1, fontSize: 15, color: COLORS.text },
  clearBtn: { fontSize: 20, color: COLORS.placeholder, paddingHorizontal: 4 },
  inputError: { borderColor: COLORS.danger },
  readOnly: { backgroundColor: COLORS.readOnlyBg },
  hint: { fontSize: 11, color: COLORS.placeholder, marginTop: 2 },
  error: { color: COLORS.danger, fontSize: 12, marginTop: 4 },
});

export default DatePickerControl;
