// ─── USER MASTER — DYNAMIC VALIDATOR (Day 03) ────────────────────────────────
// Validates a single field or the entire form record.
// Order: isRequired → format/regex → length → date bounds → cross-field.

/**
 * Validates one field value against its FieldConfig.
 * Returns error string or null.
 */
export const validateField = (fieldConfig, value, allValues = {}) => {
  const { key, isRequired, validation = {} } = fieldConfig;

  const isEmpty = (v) => {
    if (v === null || v === undefined || v === '') return true;
    if (Array.isArray(v) && v.length === 0) return true;
    return false;
  };

  // 1. Required check
  if (isRequired && isEmpty(value)) {
    return `${fieldConfig.label} is required`;
  }

  // If not required and empty → valid
  if (!isRequired && isEmpty(value)) return null;

  // 2. String length checks
  if (typeof value === 'string') {
    if (validation.minLength && value.trim().length < validation.minLength) {
      return `${fieldConfig.label} must be at least ${validation.minLength} characters`;
    }
    if (validation.maxLength && value.trim().length > validation.maxLength) {
      return `${fieldConfig.label} must be at most ${validation.maxLength} characters`;
    }
  }

  // 3. Regex / pattern
  if (validation.pattern && typeof value === 'string') {
    if (!validation.pattern.test(value.trim())) {
      return validation.patternMessage || `${fieldConfig.label} format is invalid`;
    }
  }

  // 4. Email special
  if (key === 'email' && typeof value === 'string') {
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(value.trim())) return 'Enter a valid email address';
  }

  // 5. Array min/max count (multi-select)
  if (Array.isArray(value)) {
    if (validation.minCount && value.length < validation.minCount) {
      return `Select at least ${validation.minCount} ${fieldConfig.label}`;
    }
    if (validation.maxCount && value.length > validation.maxCount) {
      return `Select at most ${validation.maxCount} ${fieldConfig.label}`;
    }
  }

  // 6. Date checks
  if ((key === 'dob' || key === 'doa') && value) {
    const date = new Date(value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (isNaN(date.getTime())) return 'Enter a valid date (YYYY-MM-DD)';

    if (key === 'dob') {
      if (date >= today) return 'Date of birth must be in the past';
      if (validation.minAge) {
        const minAgeDate = new Date();
        minAgeDate.setFullYear(minAgeDate.getFullYear() - validation.minAge);
        if (date > minAgeDate)
          return `Employee must be at least ${validation.minAge} years old`;
      }
    }

    if (key === 'doa') {
      if (date > today) return 'Date of anniversary cannot be in the future';
      if (validation.doaMustBeAfterDob && allValues.dob) {
        const dob = new Date(allValues.dob);
        if (!isNaN(dob.getTime()) && date < dob) {
          return 'Date of anniversary must be on or after date of birth';
        }
      }
    }
  }

  return null;
};

/**
 * Validates all visible fields.
 * Returns { isValid, errors: { [fieldKey]: string } }
 */
export const validateForm = (fieldConfigs, values) => {
  const errors = {};
  fieldConfigs.forEach(fc => {
    if (!fc.isVisible || fc.isReadOnly) return;
    const error = validateField(fc, values[fc.key], values);
    if (error) errors[fc.key] = error;
  });
  return { isValid: Object.keys(errors).length === 0, errors };
};
