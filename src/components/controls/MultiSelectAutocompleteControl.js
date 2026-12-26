// ─── CONTROL: MultiSelectAutocomplete — search + chips + remove (Day 03) ─────
import React, { useState, useMemo } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  ScrollView, StyleSheet, ActivityIndicator,
} from 'react-native';
import { COLORS } from '../theme';

/**
 * Props:
 *  fieldConfig  – FieldConfig (options must be populated)
 *  value        – string[]  (array of selected option values)
 *  onChange     – (values: string[]) => void
 *  error        – string | null
 *  loading      – bool
 */
const MultiSelectAutocompleteControl = ({
  fieldConfig,
  value = [],
  onChange,
  error,
  loading = false,
  editable = true,
}) => {
  const [query, setQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const options = fieldConfig.options ?? [];
  const isReadOnly = fieldConfig.isReadOnly;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return options.filter(
      o => !q || o.label.toLowerCase().includes(q),
    );
  }, [query, options]);

  const selectedOptions = options.filter(o => value.includes(o.value));

  const handleSelect = (optValue) => {
    if (isReadOnly || !editable) return;
    const next = value.includes(optValue)
      ? value.filter(v => v !== optValue)
      : [...value, optValue];
    onChange(next);
  };

  const handleRemoveChip = (optValue) => {
    if (isReadOnly || !editable) return;
    onChange(value.filter(v => v !== optValue));
  };

  const handleClearAll = () => {
    if (isReadOnly || !editable) return;
    onChange([]);
    setQuery('');
    setDropdownOpen(false);
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>
        {fieldConfig.label}
        {fieldConfig.isRequired && <Text style={styles.required}> *</Text>}
      </Text>

      {/* Chips row */}
      {selectedOptions.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipsScroll}
          contentContainerStyle={styles.chipsContent}>
          {selectedOptions.map(opt => (
            <View key={String(opt.value)} style={styles.chip}>
              <Text style={styles.chipText}>{opt.label}</Text>
              {!isReadOnly && editable && (
                <TouchableOpacity
                  onPress={() => handleRemoveChip(opt.value)}
                  hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
                  accessibilityLabel={`Remove ${opt.label}`}>
                  <Text style={styles.chipRemove}>×</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
          {!isReadOnly && editable && selectedOptions.length > 0 && (
            <TouchableOpacity onPress={handleClearAll} style={styles.clearAll}>
              <Text style={styles.clearAllText}>Clear all</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      )}

      {/* Search box */}
      {!isReadOnly && editable && (
        <View style={[styles.searchBox, error && styles.inputError]}>
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={(t) => { setQuery(t); setDropdownOpen(true); }}
            onFocus={() => setDropdownOpen(true)}
            placeholder={fieldConfig.placeholder || 'Search...'}
            placeholderTextColor={COLORS.placeholder}
            accessibilityLabel={`Search ${fieldConfig.label}`}
          />
          {loading && <ActivityIndicator size="small" color={COLORS.primary} />}
          <TouchableOpacity onPress={() => setDropdownOpen(v => !v)}>
            <Text style={styles.arrow}>{dropdownOpen ? '▴' : '▾'}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Dropdown */}
      {dropdownOpen && !isReadOnly && editable && (
        <View style={styles.dropdown}>
          {filtered.length === 0 ? (
            <Text style={styles.empty}>No options found</Text>
          ) : (
            <FlatList
              data={filtered}
              keyExtractor={item => String(item.value)}
              nestedScrollEnabled
              style={{ maxHeight: 200 }}
              renderItem={({ item }) => {
                const selected = value.includes(item.value);
                return (
                  <TouchableOpacity
                    style={[styles.dropItem, selected && styles.dropItemSelected]}
                    onPress={() => handleSelect(item.value)}
                    disabled={item.disabled}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: selected }}>
                    <Text style={[styles.dropItemText, item.disabled && styles.disabledText]}>
                      {item.label}
                    </Text>
                    {selected && <Text style={styles.checkmark}>✓</Text>}
                  </TouchableOpacity>
                );
              }}
            />
          )}
        </View>
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* Add Role button (shown in read-only chips view) */}
      {!isReadOnly && editable && !dropdownOpen && (
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setDropdownOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="Add Role">
          <Text style={styles.addBtnText}>+ Add Role</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 6 },
  required: { color: COLORS.danger },
  chipsScroll: { marginBottom: 8 },
  chipsContent: { flexDirection: 'row', flexWrap: 'nowrap', gap: 6, alignItems: 'center' },
  chip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.primaryLight, borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 5, gap: 4,
  },
  chipText: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  chipRemove: { fontSize: 16, color: COLORS.primary, lineHeight: 18 },
  clearAll: { paddingHorizontal: 8, paddingVertical: 5 },
  clearAllText: { fontSize: 12, color: COLORS.danger },
  searchBox: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 10,
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.inputBg,
  },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.text },
  arrow: { fontSize: 14, color: COLORS.textSecondary, marginLeft: 6 },
  inputError: { borderColor: COLORS.danger },
  dropdown: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 10,
    backgroundColor: COLORS.surface, marginTop: 4,
    elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 4,
  },
  dropItem: {
    paddingHorizontal: 14, paddingVertical: 12,
    flexDirection: 'row', alignItems: 'center',
    borderBottomWidth: 0.5, borderBottomColor: COLORS.border,
  },
  dropItemSelected: { backgroundColor: COLORS.primaryLight },
  dropItemText: { flex: 1, fontSize: 14, color: COLORS.text },
  checkmark: { fontSize: 16, color: COLORS.primary },
  disabledText: { color: COLORS.placeholder },
  empty: { padding: 14, fontSize: 14, color: COLORS.placeholder, textAlign: 'center' },
  error: { color: COLORS.danger, fontSize: 12, marginTop: 4 },
  addBtn: { marginTop: 6, alignSelf: 'flex-start' },
  addBtnText: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
});

export default MultiSelectAutocompleteControl;
