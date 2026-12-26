// ─── USER MASTER — DEFAULT 13-FIELD CONFIG (Day 01) ─────────────────────────
// Props-override pattern: caller passes fieldConfigOverrides={[{key:'role', isRequired:false}]}
// and mergeFieldConfigs() deep-merges them onto this default array.

import { CONTROL_TYPES } from '../types';

export const DEPARTMENT_OPTIONS = [
  { label: 'Engineering', value: 'engineering', disabled: false },
  { label: 'Engineering & Technology', value: 'engineering_tech', disabled: false },
  { label: 'Product', value: 'product', disabled: false },
  { label: 'Management', value: 'management', disabled: false },
  { label: 'HR', value: 'hr', disabled: false },
  { label: 'QA', value: 'qa', disabled: false },
  { label: 'Design', value: 'design', disabled: false },
  { label: 'Sales', value: 'sales', disabled: false },
  { label: 'Finance', value: 'finance', disabled: false },
];

export const ROLE_OPTIONS = [
  { label: 'Admin', value: 'admin', disabled: false },
  { label: 'Mobile Dev', value: 'mobile_dev', disabled: false },
  { label: 'Mobile Developer', value: 'mobile_developer', disabled: false },
  { label: 'Product Manager', value: 'product_manager', disabled: false },
  { label: 'Manager', value: 'manager', disabled: false },
  { label: 'QA Lead', value: 'qa_lead', disabled: false },
  { label: 'QA Tester', value: 'qa_tester', disabled: false },
  { label: 'HR Executive', value: 'hr_executive', disabled: false },
  { label: 'Lead Mobile Dev', value: 'lead_mobile_dev', disabled: false },
  { label: 'Release Manager', value: 'release_manager', disabled: false },
];

export const MARITAL_STATUS_OPTIONS = [
  { label: 'Single', value: 'single', disabled: false },
  { label: 'Married', value: 'married', disabled: false },
  { label: 'Divorced', value: 'divorced', disabled: false },
  { label: 'Widowed', value: 'widowed', disabled: false },
];

export const STATUS_OPTIONS = [
  { label: 'Active', value: 1, disabled: false },
  { label: 'Inactive', value: 0, disabled: false },
];

/** Default 13-field config ─ all fields, all props */
export const DEFAULT_FIELD_CONFIGS = [
  {
    key: 'emp_name',
    label: 'Employee Name',
    controlType: CONTROL_TYPES.TEXT_FIELD,
    isRequired: true,
    isVisible: true,
    isReadOnly: false,
    placeholder: 'Enter employee name',
    supportedControlTypes: [CONTROL_TYPES.TEXT_FIELD, CONTROL_TYPES.TEXTAREA],
    validation: { required: true, minLength: 2, maxLength: 100 },
  },
  {
    key: 'neek_name',
    label: 'Nickname (neek_name)',
    controlType: CONTROL_TYPES.TEXT_FIELD,
    isRequired: false,
    isVisible: true,
    isReadOnly: false,
    placeholder: 'Enter nickname',
    supportedControlTypes: [CONTROL_TYPES.TEXT_FIELD, CONTROL_TYPES.SINGLE_SELECT],
    validation: { required: false, maxLength: 50 },
  },
  {
    key: 'mobile',
    label: 'Mobile Number',
    controlType: CONTROL_TYPES.TEXT_FIELD,
    isRequired: true,
    isVisible: true,
    isReadOnly: false,
    placeholder: '+91 00000 00000',
    keyboardType: 'phone-pad',
    supportedControlTypes: [CONTROL_TYPES.TEXT_FIELD],
    validation: {
      required: true,
      pattern: /^[+]?[\d\s\-().]{7,15}$/,
      patternMessage: 'Enter a valid phone number',
    },
  },
  {
    key: 'email',
    label: 'Email Address',
    controlType: CONTROL_TYPES.TEXT_FIELD,
    isRequired: true,
    isVisible: true,
    isReadOnly: false,
    placeholder: 'name@company.com',
    keyboardType: 'email-address',
    supportedControlTypes: [CONTROL_TYPES.TEXT_FIELD],
    validation: {
      required: true,
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      patternMessage: 'Enter a valid email address',
    },
  },
  {
    key: 'address',
    label: 'Address',
    controlType: CONTROL_TYPES.TEXTAREA,
    isRequired: false,
    isVisible: true,
    isReadOnly: false,
    placeholder: 'Enter full address',
    supportedControlTypes: [CONTROL_TYPES.TEXTAREA, CONTROL_TYPES.TEXT_FIELD],
    validation: { required: false, maxLength: 300 },
  },
  {
    key: 'role',
    label: 'Role',
    controlType: CONTROL_TYPES.MULTI_SELECT_AUTOCOMPLETE,
    isRequired: true,
    isVisible: true,
    isReadOnly: false,
    placeholder: 'Search and select roles...',
    options: ROLE_OPTIONS,
    supportedControlTypes: [
      CONTROL_TYPES.MULTI_SELECT_AUTOCOMPLETE,
      CONTROL_TYPES.SINGLE_SELECT,
      CONTROL_TYPES.CHECKBOX,
    ],
    validation: { required: true, minCount: 1 },
  },
  {
    key: 'department',
    label: 'Department',
    controlType: CONTROL_TYPES.SINGLE_SELECT,
    isRequired: true,
    isVisible: true,
    isReadOnly: false,
    placeholder: 'Select department',
    options: DEPARTMENT_OPTIONS,
    supportedControlTypes: [
      CONTROL_TYPES.SINGLE_SELECT,
      CONTROL_TYPES.MULTI_SELECT_AUTOCOMPLETE,
      CONTROL_TYPES.RADIO,
    ],
    validation: { required: true },
  },
  {
    key: 'created_at',
    label: 'Created At',
    controlType: CONTROL_TYPES.READ_ONLY_TEXT,
    isRequired: false,
    isVisible: true,
    isReadOnly: true,
    supportedControlTypes: [CONTROL_TYPES.READ_ONLY_TEXT, CONTROL_TYPES.HIDDEN],
    validation: {},
  },
  {
    key: 'updated_at',
    label: 'Updated At',
    controlType: CONTROL_TYPES.READ_ONLY_TEXT,
    isRequired: false,
    isVisible: true,
    isReadOnly: true,
    supportedControlTypes: [CONTROL_TYPES.READ_ONLY_TEXT, CONTROL_TYPES.HIDDEN],
    validation: {},
  },
  {
    key: 'status',
    label: 'Status (0 = Inactive, 1 = Active)',
    controlType: CONTROL_TYPES.TOGGLE,
    isRequired: true,
    isVisible: true,
    isReadOnly: false,
    options: STATUS_OPTIONS,
    supportedControlTypes: [
      CONTROL_TYPES.TOGGLE,
      CONTROL_TYPES.RADIO,
      CONTROL_TYPES.SINGLE_SELECT,
    ],
    validation: { required: true },
  },
  {
    key: 'marital_status',
    label: 'Marital Status',
    controlType: CONTROL_TYPES.SINGLE_SELECT,
    isRequired: false,
    isVisible: true,
    isReadOnly: false,
    placeholder: 'Select marital status',
    options: MARITAL_STATUS_OPTIONS,
    supportedControlTypes: [CONTROL_TYPES.SINGLE_SELECT, CONTROL_TYPES.RADIO],
    validation: { required: false },
  },
  {
    key: 'dob',
    label: 'Date of Birth (dob)',
    controlType: CONTROL_TYPES.DATE_PICKER,
    isRequired: false,
    isVisible: true,
    isReadOnly: false,
    placeholder: 'YYYY-MM-DD',
    supportedControlTypes: [CONTROL_TYPES.DATE_PICKER, CONTROL_TYPES.TEXT_FIELD],
    validation: { required: false, maxDate: 'today', minAge: 10 },
  },
  {
    key: 'doa',
    label: 'Date of Anniversary (doa)',
    controlType: CONTROL_TYPES.DATE_PICKER,
    isRequired: false,
    isVisible: true,
    isReadOnly: false,
    placeholder: 'YYYY-MM-DD',
    supportedControlTypes: [CONTROL_TYPES.DATE_PICKER, CONTROL_TYPES.TEXT_FIELD],
    validation: { required: false, maxDate: 'today', doaMustBeAfterDob: true },
  },
];

/**
 * Merges caller-supplied overrides onto the default config.
 * @param {Partial<import('../types').FieldConfig>[]} overrides
 * @returns {import('../types').FieldConfig[]}
 */
export const mergeFieldConfigs = (overrides = []) => {
  if (!overrides || overrides.length === 0) return DEFAULT_FIELD_CONFIGS;
  return DEFAULT_FIELD_CONFIGS.map(defaultField => {
    const override = overrides.find(o => o.key === defaultField.key);
    if (!override) return defaultField;
    return {
      ...defaultField,
      ...override,
      validation: override.validation
        ? { ...defaultField.validation, ...override.validation }
        : defaultField.validation,
    };
  });
};
