// ─── DYNAMIC FORM ENGINE (Day 02 & 03) ───────────────────────────────────────
// Manages form state, runs validation, and renders all visible fields.

import React, { useState, useCallback, useImperativeHandle, forwardRef, useMemo } from 'react';
import { View, ScrollView, Text, StyleSheet } from 'react-native';
import DynamicFieldRenderer from './DynamicFieldRenderer';
import { validateForm, validateField } from '../utils/validators';
import { mergeFieldConfigs } from '../config/fieldConfig';

/**
 * Props:
 *  fieldConfigOverrides  – Partial<FieldConfig>[]  – overrides default config
 *  initialValues         – Partial<UserMasterRecord>
 *  mode                  – 'create' | 'edit'
 *  onValuesChange        – (values) => void  (optional live callback)
 *  hideFields            – string[]  (field keys to hide on this render)
 *  scrollable            – bool (wrap in ScrollView, default true)
 *
 * Ref exposes:
 *  .validate()           – returns { isValid, errors, values }
 *  .getValues()          – returns current form values
 *  .resetValues(vals)    – reset to given values
 */
const DynamicFormEngine = forwardRef(
  (
    {
      fieldConfigOverrides = [],
      initialValues = {},
      mode = 'create',
      onValuesChange,
      hideFields = [],
      scrollable = true,
    },
    ref,
  ) => {
    const configs = mergeFieldConfigs(fieldConfigOverrides).map(fc => {
      // Auto-hide created_at / updated_at on create mode
      if (mode === 'create' && (fc.key === 'created_at' || fc.key === 'updated_at')) {
        return { ...fc, isVisible: false };
      }
      // Hide fields explicitly listed
      if (hideFields.includes(fc.key)) return { ...fc, isVisible: false };
      return fc;
    });

    const buildInitial = useCallback(() => {
      const v = {};
      configs.forEach(fc => {
        if (initialValues[fc.key] !== undefined) {
          v[fc.key] = initialValues[fc.key];
        } else {
          if (fc.key === 'status') v[fc.key] = 1;
          else if (fc.controlType === 'multiSelectAutocomplete' || fc.controlType === 'checkbox') v[fc.key] = [];
          else v[fc.key] = '';
        }
      });
      return v;
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const [values, setValues] = useState(buildInitial);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});

    const handleChange = useCallback(
      (key, newValue) => {
        setValues(prev => {
          const next = { ...prev, [key]: newValue };
          onValuesChange?.(next);
          return next;
        });
        // Clear error on change
        setErrors(prev => ({ ...prev, [key]: null }));
        setTouched(prev => ({ ...prev, [key]: true }));
      },
      [onValuesChange],
    );

    const handleBlurValidate = useCallback(
      (key) => {
        const fc = configs.find(f => f.key === key);
        if (!fc) return;
        const err = validateField(fc, values[key], values);
        setErrors(prev => ({ ...prev, [key]: err }));
      },
      [configs, values],
    );

    // Expose imperative API via ref
    useImperativeHandle(ref, () => ({
      validate: () => {
        const { isValid, errors: errs } = validateForm(configs, values);
        setErrors(errs);
        return { isValid, errors: errs, values };
      },
      getValues: () => values,
      resetValues: (newVals = {}) => {
        setValues({ ...buildInitial(), ...newVals });
        setErrors({});
        setTouched({});
      },
    }));

    const content = (
      <View style={styles.fieldsContainer}>
        {configs.map(fc => (
          <DynamicFieldRenderer
            key={fc.key}
            fieldConfig={fc}
            value={values[fc.key]}
            onChange={(val) => handleChange(fc.key, val)}
            error={errors[fc.key]}
            allValues={values}
          />
        ))}
      </View>
    );

    if (!scrollable) return content;

    return (
      <ScrollView
        style={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {content}
      </ScrollView>
    );
  },
);

DynamicFormEngine.displayName = 'DynamicFormEngine';

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  fieldsContainer: { paddingBottom: 24 },
});

export default DynamicFormEngine;
