// ─── USER MASTER — TYPES (Day 01) ────────────────────────────────────────────
// All JS-doc style type definitions used as contracts across the app.

/**
 * @typedef {Object} SelectOption
 * @property {string|number} value
 * @property {string}        label
 * @property {boolean}       [disabled]
 */

/**
 * @typedef {Object} ValidationRule
 * @property {boolean}  [required]
 * @property {number}   [minLength]
 * @property {number}   [maxLength]
 * @property {RegExp}   [pattern]
 * @property {string}   [patternMessage]
 * @property {number}   [minAge]
 * @property {number}   [maxAge]
 * @property {number}   [minCount]  – for multi-select
 * @property {number}   [maxCount]  – for multi-select
 */

/**
 * @typedef {Object} FieldConfig
 * @property {string}         key
 * @property {string}         label
 * @property {string}         controlType   – textField | textarea | singleSelect | radio | checkbox | toggle | multiSelectAutocomplete | datePicker | readOnlyText | hidden
 * @property {boolean}        isRequired
 * @property {boolean}        isVisible
 * @property {boolean}        isReadOnly
 * @property {SelectOption[]} [options]
 * @property {ValidationRule} [validation]
 * @property {string}         [placeholder]
 * @property {string[]}       [supportedControlTypes]
 */

/**
 * @typedef {Object} UserMasterRecord
 * @property {string|number}  id
 * @property {string}         emp_name
 * @property {string|null}    neek_name
 * @property {string}         mobile
 * @property {string}         email
 * @property {string|null}    address
 * @property {string[]}       role         – array of role IDs
 * @property {string|number}  department
 * @property {string}         created_at   – ISO timestamp
 * @property {string}         updated_at   – ISO timestamp
 * @property {0|1}            status
 * @property {string|null}    marital_status
 * @property {string|null}    dob          – YYYY-MM-DD
 * @property {string|null}    doa          – YYYY-MM-DD
 */

export const CONTROL_TYPES = {
  TEXT_FIELD: 'textField',
  TEXTAREA: 'textarea',
  SINGLE_SELECT: 'singleSelect',
  RADIO: 'radio',
  CHECKBOX: 'checkbox',
  TOGGLE: 'toggle',
  MULTI_SELECT_AUTOCOMPLETE: 'multiSelectAutocomplete',
  DATE_PICKER: 'datePicker',
  READ_ONLY_TEXT: 'readOnlyText',
  HIDDEN: 'hidden',
};

export const STATUS = { ACTIVE: 1, INACTIVE: 0 };
