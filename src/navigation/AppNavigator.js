// ─── APP NAVIGATOR — simple custom stack (no react-navigation needed) ─────────
// Uses a reducer-based navigation stack so the app has zero extra deps.

import React, { useReducer, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import UserListScreen from '../screens/UserListScreen';
import UserDetailScreen from '../screens/UserDetailScreen';
import UserFormScreen from '../screens/UserFormScreen';

// ── Route names ──────────────────────────────────────────────────────────────
const ROUTES = {
  LIST: 'LIST',
  DETAIL: 'DETAIL',
  CREATE: 'CREATE',
  EDIT: 'EDIT',
};

const initialNavState = { stack: [{ route: ROUTES.LIST, params: {} }] };

const navReducer = (state, action) => {
  switch (action.type) {
    case 'PUSH':
      return { stack: [...state.stack, { route: action.route, params: action.params ?? {} }] };
    case 'POP':
      if (state.stack.length <= 1) return state;
      return { stack: state.stack.slice(0, -1) };
    case 'REPLACE_TOP': {
      const newStack = [...state.stack];
      newStack[newStack.length - 1] = { route: action.route, params: action.params ?? {} };
      return { stack: newStack };
    }
    case 'POP_TO_ROOT':
      return initialNavState;
    default:
      return state;
  }
};

/**
 * Props:
 *  fieldConfigOverrides – Partial<FieldConfig>[] passed through to all screens
 */
const AppNavigator = ({ fieldConfigOverrides = [] }) => {
  const [navState, dispatch] = useReducer(navReducer, initialNavState);

  const push = useCallback((route, params = {}) => dispatch({ type: 'PUSH', route, params }), []);
  const pop = useCallback(() => dispatch({ type: 'POP' }), []);
  const popToRoot = useCallback(() => dispatch({ type: 'POP_TO_ROOT' }), []);

  const current = navState.stack[navState.stack.length - 1];

  const renderScreen = () => {
    switch (current.route) {

      case ROUTES.LIST:
        return (
          <UserListScreen
            fieldConfigOverrides={fieldConfigOverrides}
            onSelectUser={(user) => push(ROUTES.DETAIL, { userId: user.id })}
            onCreateUser={() => push(ROUTES.CREATE)}
          />
        );

      case ROUTES.DETAIL:
        return (
          <UserDetailScreen
            userId={current.params.userId}
            onBack={pop}
            onEdit={(user) => push(ROUTES.EDIT, { user })}
            onDeleted={popToRoot}
          />
        );

      case ROUTES.CREATE:
        return (
          <UserFormScreen
            mode="create"
            initialValues={{}}
            fieldConfigOverrides={fieldConfigOverrides}
            onSaved={() => {
              pop();              // go back to list
            }}
            onCancel={pop}
          />
        );

      case ROUTES.EDIT:
        return (
          <UserFormScreen
            mode="edit"
            initialValues={current.params.user ?? {}}
            fieldConfigOverrides={fieldConfigOverrides}
            onSaved={(user) => {
              // Go to updated detail screen
              dispatch({ type: 'REPLACE_TOP', route: ROUTES.DETAIL, params: { userId: user.id } });
            }}
            onCancel={pop}
          />
        );

      default:
        return null;
    }
  };

  return <View style={styles.root}>{renderScreen()}</View>;
};

const styles = StyleSheet.create({ root: { flex: 1 } });

export default AppNavigator;
