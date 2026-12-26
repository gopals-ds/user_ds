// ─── DYNAMIC FIELD RENDERER (Day 02 & 03) ─────────────────────────────────────
// Routes to the right control component based on fieldConfig.controlType.

import React from 'react';
import { CONTROL_TYPES } from '../types';
import TextFieldControl from '../components/controls/TextFieldControl';
import SingleSelectControl from '../components/controls/SingleSelectControl';
import ToggleControl from '../components/controls/ToggleControl';
import MultiSelectAutocompleteControl from '../components/controls/MultiSelectAutocompleteControl';
import DatePickerControl from '../components/controls/DatePickerControl';
import ReadOnlyTextControl from '../components/controls/ReadOnlyTextControl';
import CheckboxControl from '../components/controls/CheckboxControl';

/**
 * Props:
 *  fieldConfig  – FieldConfig (single field)
 *  value        – the current value for this field
 *  onChange     – (value) => void
 *  error        – string | null
 *  allValues    – all form values (needed for cross-field validation hints)
 *  editable     – bool
 */
const DynamicFieldRenderer = ({
  fieldConfig,
  value,
  onChange,
  error,
  allValues = {},
  editable = true,
}) => {
  if (!fieldConfig.isVisible) return null;
  if (fieldConfig.controlType === CONTROL_TYPES.HIDDEN) return null;

  const commonProps = { fieldConfig, value, onChange, error, editable };

  switch (fieldConfig.controlType) {
    case CONTROL_TYPES.TEXT_FIELD:
    case CONTROL_TYPES.TEXTAREA:
      return <TextFieldControl {...commonProps} />;

    case CONTROL_TYPES.SINGLE_SELECT:
      return <SingleSelectControl {...commonProps} controlType="singleSelect" />;

    case CONTROL_TYPES.RADIO:
      return <SingleSelectControl {...commonProps} controlType="radio" />;

    case CONTROL_TYPES.CHECKBOX:
      return <CheckboxControl {...commonProps} />;

    case CONTROL_TYPES.TOGGLE:
      return <ToggleControl {...commonProps} />;

    case CONTROL_TYPES.MULTI_SELECT_AUTOCOMPLETE:
      return <MultiSelectAutocompleteControl {...commonProps} />;

    case CONTROL_TYPES.DATE_PICKER:
      return <DatePickerControl {...commonProps} allValues={allValues} />;

    case CONTROL_TYPES.READ_ONLY_TEXT:
      return <ReadOnlyTextControl fieldConfig={fieldConfig} value={value} />;

    default:
      return <TextFieldControl {...commonProps} />;
  }
};

export default DynamicFieldRenderer;
