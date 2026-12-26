// ─── CONTROL: textField / textarea (Day 02) ──────────────────────────────────
import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { COLORS, FONTS } from '../theme';

/**
 * Props:
 *  fieldConfig  – FieldConfig object
 *  value        – string
 *  onChange     – (value: string) => void
 *  error        – string | null
 *  isReadOnly   – bool (override)
 *  multiline    – bool (auto-set for textarea controlType)
 */
const TextFieldControl = ({
  fieldConfig,
  value = '',
  onChange,
  error,
  isReadOnly,
  editable = true,
}) => {
  const isMultiline = fieldConfig.controlType === 'textarea';
  const readOnly = isReadOnly ?? fieldConfig.isReadOnly ?? false;
  const maxLen = fieldConfig.validation?.maxLength;
  const showCounter = isMultiline && maxLen;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>
        {fieldConfig.label}
        {fieldConfig.isRequired && <Text style={styles.required}> *</Text>}
      </Text>
      <TextInput
        style={[
          styles.input,
          isMultiline && styles.multiline,
          readOnly && styles.readOnly,
          error ? styles.inputError : null,
        ]}
        value={value ?? ''}
        onChangeText={readOnly ? undefined : onChange}
        editable={!readOnly && editable}
        placeholder={fieldConfig.placeholder || ''}
        placeholderTextColor={COLORS.placeholder}
        keyboardType={fieldConfig.keyboardType || 'default'}
        multiline={isMultiline}
        numberOfLines={isMultiline ? 4 : 1}
        maxLength={maxLen}
        autoCapitalize={fieldConfig.key === 'email' ? 'none' : 'sentences'}
        autoCorrect={false}
        textAlignVertical={isMultiline ? 'top' : 'center'}
        accessibilityLabel={fieldConfig.label}
        accessibilityHint={fieldConfig.placeholder}
      />
      {showCounter && (
        <Text style={styles.counter}>
          {(value ?? '').length}/{maxLen}
        </Text>
      )}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 6 },
  required: { color: COLORS.danger },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.text,
    backgroundColor: COLORS.inputBg,
  },
  multiline: { height: 90, paddingTop: 12 },
  readOnly: { backgroundColor: COLORS.readOnlyBg, color: COLORS.textSecondary },
  inputError: { borderColor: COLORS.danger },
  error: { color: COLORS.danger, fontSize: 12, marginTop: 4 },
  counter: { fontSize: 11, color: COLORS.placeholder, textAlign: 'right', marginTop: 2 },
});

export default TextFieldControl;
