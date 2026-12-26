// ─── USER FORM SCREEN — Create & Edit (Day 05) ───────────────────────────────
// Supports 'create' and 'edit' modes, fieldConfig overrides via props,
// unsaved-changes guard, loading/disabled submit state.

import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ActivityIndicator,
  Alert, Platform, ScrollView, KeyboardAvoidingView,
} from 'react-native';
import { useUserStore } from '../store/userStore';
import DynamicFormEngine from '../engine/DynamicFormEngine';
import { COLORS } from '../components/theme';

/**
 * Props:
 *  mode                 – 'create' | 'edit'
 *  initialValues        – UserMasterRecord (edit mode) | partial (create mode)
 *  fieldConfigOverrides – Partial<FieldConfig>[]  (optional per-screen overrides)
 *  onSaved              – (user) => void  → navigate after save
 *  onCancel             – () => void
 */
const UserFormScreen = ({
  mode = 'create',
  initialValues = {},
  fieldConfigOverrides = [],
  onSaved,
  onCancel,
}) => {
  const { createUser, updateUser, state } = useUserStore();
  const { saving, error } = state;
  const formRef = useRef(null);
  const [isDirty, setIsDirty] = useState(false);
  const [apiError, setApiError] = useState(null);

  // Sync store error into local state
  useEffect(() => {
    if (error) setApiError(error);
  }, [error]);

  const isEdit = mode === 'edit';
  const title = isEdit ? 'Edit User Profile' : 'Create User Profile';
  const subtitle = isEdit ? 'Update the user information below' : 'Configurable Fields';

  const handleValuesChange = useCallback(() => {
    setIsDirty(true);
    setApiError(null);
  }, []);

  const handleCancel = useCallback(() => {
    if (isDirty) {
      Alert.alert(
        'Unsaved Changes',
        'You have unsaved changes. Are you sure you want to leave?',
        [
          { text: 'Stay', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: () => onCancel?.() },
        ],
      );
    } else {
      onCancel?.();
    }
  }, [isDirty, onCancel]);

  const handleReset = useCallback(() => {
    formRef.current?.resetValues(initialValues);
    setIsDirty(false);
    setApiError(null);
  }, [initialValues]);

  const handleSubmit = useCallback(async () => {
    setApiError(null);
    const { isValid, errors, values } = formRef.current?.validate() ?? {};
    if (!isValid) {
      // Scroll to top to show first error (DynamicFormEngine handles per-field errors)
      return;
    }

    let res;
    if (isEdit) {
      res = await updateUser(initialValues.id, values);
    } else {
      res = await createUser(values);
    }

    if (res?.success) {
      setIsDirty(false);
      onSaved?.(res.data);
    } else {
      setApiError(res?.message ?? 'An error occurred. Please try again.');
    }
  }, [isEdit, initialValues, createUser, updateUser, onSaved]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>

      {/* Nav bar */}
      <View style={styles.navbar}>
        <TouchableOpacity onPress={handleCancel} style={styles.navBtn} accessibilityRole="button" accessibilityLabel="Cancel">
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <View style={styles.navCenter}>
          <Text style={styles.navTitle}>User Master Form</Text>
          <Text style={styles.navSub}>{subtitle}</Text>
        </View>
        <TouchableOpacity onPress={handleReset} style={styles.navBtn} accessibilityRole="button" accessibilityLabel="Reset form">
          <Text style={styles.resetText}>Reset</Text>
        </TouchableOpacity>
      </View>

      {/* API error banner */}
      {apiError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>⚠ {apiError}</Text>
          <TouchableOpacity onPress={() => setApiError(null)}>
            <Text style={styles.errorBannerClose}>×</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {/* Dynamic Form */}
      <View style={styles.formArea}>
        <DynamicFormEngine
          ref={formRef}
          mode={mode}
          initialValues={initialValues}
          fieldConfigOverrides={fieldConfigOverrides}
          onValuesChange={handleValuesChange}
          scrollable={true}
        />
      </View>

      {/* Submit bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={handleCancel}
          accessibilityRole="button"
          accessibilityLabel="Cancel">
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.submitBtn, saving && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={saving}
          accessibilityRole="button"
          accessibilityLabel={isEdit ? 'Save changes' : 'Create user'}>
          {saving ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.submitBtnText}>
              {isEdit ? '✓ Save Changes' : '✓ Create User'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  navbar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: Platform.OS === 'ios' ? 56 : 36,
    paddingBottom: 12, backgroundColor: COLORS.surface,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  navBtn: { paddingVertical: 4, paddingHorizontal: 4, minWidth: 56 },
  navCenter: { alignItems: 'center' },
  navTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  navSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  cancelText: { fontSize: 15, color: COLORS.textSecondary },
  resetText: { fontSize: 15, color: COLORS.primary, fontWeight: '600', textAlign: 'right' },
  errorBanner: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.dangerLight, paddingHorizontal: 16, paddingVertical: 10,
    borderLeftWidth: 4, borderLeftColor: COLORS.danger,
  },
  errorBannerText: { flex: 1, color: COLORS.danger, fontSize: 13 },
  errorBannerClose: { fontSize: 20, color: COLORS.danger, paddingHorizontal: 4 },
  formArea: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },
  bottomBar: {
    flexDirection: 'row', gap: 12, padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 32 : 16,
    backgroundColor: COLORS.surface, borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  cancelBtn: {
    flex: 1, paddingVertical: 13, borderRadius: 12,
    borderWidth: 1, borderColor: COLORS.border, alignItems: 'center',
  },
  cancelBtnText: { color: COLORS.text, fontWeight: '600', fontSize: 15 },
  submitBtn: {
    flex: 2.5, paddingVertical: 13, borderRadius: 12,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  submitBtnDisabled: { backgroundColor: COLORS.placeholder },
  submitBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});

export default UserFormScreen;
