// ─── CONTROL: singleSelect / radio (Day 02) ──────────────────────────────────
import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, Modal, FlatList,
  StyleSheet, Platform,
} from 'react-native';
import { COLORS } from '../theme';

/**
 * Props:
 *  fieldConfig  – FieldConfig
 *  value        – string | number  (selected option value)
 *  onChange     – (value) => void
 *  error        – string | null
 *  controlType  – 'singleSelect' | 'radio'  (override)
 */
const SingleSelectControl = ({
  fieldConfig,
  value,
  onChange,
  error,
  controlType,
  editable = true,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const type = controlType ?? fieldConfig.controlType ?? 'singleSelect';
  const options = fieldConfig.options ?? [];
  const isReadOnly = fieldConfig.isReadOnly;

  const selectedLabel = options.find(o => String(o.value) === String(value))?.label ?? '';

  if (type === 'radio') {
    return (
      <View style={styles.wrapper}>
        <Text style={styles.label}>
          {fieldConfig.label}
          {fieldConfig.isRequired && <Text style={styles.required}> *</Text>}
        </Text>
        <View style={styles.radioGroup}>
          {options.map(opt => (
            <TouchableOpacity
              key={String(opt.value)}
              style={styles.radioRow}
              onPress={() => !isReadOnly && editable && onChange(opt.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: String(value) === String(opt.value) }}
              disabled={opt.disabled || isReadOnly || !editable}>
              <View style={[styles.radioOuter, String(value) === String(opt.value) && styles.radioOuterSelected]}>
                {String(value) === String(opt.value) && <View style={styles.radioInner} />}
              </View>
              <Text style={[styles.radioLabel, opt.disabled && styles.disabledText]}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>
        {fieldConfig.label}
        {fieldConfig.isRequired && <Text style={styles.required}> *</Text>}
      </Text>
      <TouchableOpacity
        style={[styles.selectBox, error && styles.inputError, isReadOnly && styles.readOnly]}
        onPress={() => !isReadOnly && editable && setModalVisible(true)}
        accessibilityRole="combobox"
        accessibilityLabel={fieldConfig.label}
        disabled={isReadOnly || !editable}>
        <Text style={[styles.selectText, !selectedLabel && styles.placeholder]}>
          {selectedLabel || fieldConfig.placeholder || 'Select...'}
        </Text>
        <Text style={styles.arrow}>▾</Text>
      </TouchableOpacity>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <TouchableOpacity style={styles.backdrop} onPress={() => setModalVisible(false)} />
        <View style={styles.sheet}>
          <Text style={styles.sheetTitle}>{fieldConfig.label}</Text>
          <FlatList
            data={options}
            keyExtractor={item => String(item.value)}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.option, String(value) === String(item.value) && styles.optionSelected]}
                onPress={() => { onChange(item.value); setModalVisible(false); }}
                disabled={item.disabled}
                accessibilityRole="option"
                accessibilityState={{ selected: String(value) === String(item.value) }}>
                <Text style={[styles.optionText, item.disabled && styles.disabledText]}>
                  {item.label}
                </Text>
                {String(value) === String(item.value) && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
              </TouchableOpacity>
            )}
          />
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 6 },
  required: { color: COLORS.danger },
  selectBox: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12, flexDirection: 'row',
    alignItems: 'center', backgroundColor: COLORS.inputBg,
  },
  selectText: { flex: 1, fontSize: 15, color: COLORS.text },
  placeholder: { color: COLORS.placeholder },
  arrow: { fontSize: 14, color: COLORS.textSecondary },
  inputError: { borderColor: COLORS.danger },
  readOnly: { backgroundColor: COLORS.readOnlyBg },
  error: { color: COLORS.danger, fontSize: 12, marginTop: 4 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' },
  sheet: {
    backgroundColor: COLORS.surface, borderTopLeftRadius: 16, borderTopRightRadius: 16,
    maxHeight: '60%', paddingBottom: Platform.OS === 'ios' ? 32 : 16,
  },
  sheetTitle: {
    fontSize: 16, fontWeight: '700', color: COLORS.text,
    padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  option: { paddingHorizontal: 16, paddingVertical: 14, flexDirection: 'row', alignItems: 'center' },
  optionSelected: { backgroundColor: COLORS.primaryLight },
  optionText: { flex: 1, fontSize: 15, color: COLORS.text },
  checkmark: { fontSize: 16, color: COLORS.primary },
  disabledText: { color: COLORS.placeholder },
  radioGroup: { gap: 10 },
  radioRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  radioOuter: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center',
  },
  radioOuterSelected: { borderColor: COLORS.primary },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary },
  radioLabel: { fontSize: 15, color: COLORS.text },
});

export default SingleSelectControl;
