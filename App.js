// ─── USER MASTER CRUD — Root App (Day 05 / final wire-up) ────────────────────
// Props pattern demo:
//   • Pass fieldConfigOverrides to override any field's controlType / isRequired
//     from outside the app — e.g. make 'neek_name' mandatory, swap role to checkbox.
//
// Architecture layers (image Blueprint):
//   Config Layer  → src/config/fieldConfig.js
//   Types         → src/types/index.js
//   API Layer     → src/api/userMasterApi.js
//   Form Engine   → src/engine/DynamicFormEngine.js + DynamicFieldRenderer.js
//   Controls      → src/components/controls/*
//   Screens       → src/screens/*  (List, Detail, Form)
//   Store         → src/store/userStore.js  (React Context)
//   Navigation    → src/navigation/AppNavigator.js

import React from 'react';
import { StatusBar, SafeAreaView, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { UserStoreProvider } from './src/store/userStore';
import AppNavigator from './src/navigation/AppNavigator';

// ── Optional: override field props from the App level ─────────────────────────
// This demonstrates the full "props override" capability described in the spec.
// Remove or change these to test different configurations.
const APP_FIELD_OVERRIDES = [
  // Example 1: make neek_name mandatory and swap to singleSelect
  // { key: 'neek_name', isRequired: true, controlType: 'singleSelect' },

  // Example 2: swap role control to checkbox
  // { key: 'role', controlType: 'checkbox' },

  // Example 3: make dob mandatory with min-age validation
  // { key: 'dob', isRequired: true, validation: { required: true, minAge: 18 } },

  // Example 4: hide address field
  // { key: 'address', isVisible: false },

  // Default: empty → use all defaults from fieldConfig.js
];

const App = () => (
  <SafeAreaProvider>
    <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <UserStoreProvider>
        <AppNavigator fieldConfigOverrides={APP_FIELD_OVERRIDES} />
      </UserStoreProvider>
    </SafeAreaView>
  </SafeAreaProvider>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F3F4F6' },
});

export default App;
