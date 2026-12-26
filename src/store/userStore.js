// ─── USER MASTER — SIMPLE REACT CONTEXT STORE ────────────────────────────────
// Provides users list + single user cache. No external library needed.

import React, { createContext, useContext, useReducer, useCallback } from 'react';
import * as Api from '../api/userMasterApi';

// ── State shape ───────────────────────────────────────────────────────────────
const initialState = {
  users: [],
  selectedUser: null,
  loading: false,
  saving: false,
  deleting: false,
  error: null,
  pagination: { page: 1, pageSize: 20, total: 0, totalPages: 0 },
  filters: { search: '', status: 'all', department: '', role: '' },
};

// ── Actions ───────────────────────────────────────────────────────────────────
const A = {
  LOAD_START: 'LOAD_START',
  LOAD_SUCCESS: 'LOAD_SUCCESS',
  LOAD_FAIL: 'LOAD_FAIL',
  SELECT_USER: 'SELECT_USER',
  SAVE_START: 'SAVE_START',
  SAVE_SUCCESS: 'SAVE_SUCCESS',
  SAVE_FAIL: 'SAVE_FAIL',
  DELETE_START: 'DELETE_START',
  DELETE_SUCCESS: 'DELETE_SUCCESS',
  DELETE_FAIL: 'DELETE_FAIL',
  SET_FILTERS: 'SET_FILTERS',
  APPEND_PAGE: 'APPEND_PAGE',
  CLEAR_ERROR: 'CLEAR_ERROR',
};

const reducer = (state, action) => {
  switch (action.type) {
    case A.LOAD_START:
      return { ...state, loading: true, error: null };
    case A.LOAD_SUCCESS:
      return {
        ...state,
        loading: false,
        users: action.append ? [...state.users, ...action.users] : action.users,
        pagination: action.pagination,
      };
    case A.LOAD_FAIL:
      return { ...state, loading: false, error: action.error };
    case A.SELECT_USER:
      return { ...state, selectedUser: action.user, loading: false };
    case A.SAVE_START:
      return { ...state, saving: true, error: null };
    case A.SAVE_SUCCESS: {
      const updated = action.user;
      const idx = state.users.findIndex(u => String(u.id) === String(updated.id));
      const users =
        idx >= 0
          ? state.users.map(u => (String(u.id) === String(updated.id) ? updated : u))
          : [updated, ...state.users];
      return { ...state, saving: false, users, selectedUser: updated };
    }
    case A.SAVE_FAIL:
      return { ...state, saving: false, error: action.error };
    case A.DELETE_START:
      return { ...state, deleting: true, error: null };
    case A.DELETE_SUCCESS:
      return {
        ...state,
        deleting: false,
        users: state.users.filter(u => String(u.id) !== String(action.id)),
        selectedUser: null,
      };
    case A.DELETE_FAIL:
      return { ...state, deleting: false, error: action.error };
    case A.SET_FILTERS:
      return { ...state, filters: { ...state.filters, ...action.filters } };
    case A.CLEAR_ERROR:
      return { ...state, error: null };
    default:
      return state;
  }
};

// ── Context ───────────────────────────────────────────────────────────────────
const UserStoreContext = createContext(null);

export const UserStoreProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  const fetchUsers = useCallback(async (params = {}, append = false) => {
    dispatch({ type: A.LOAD_START });
    const res = await Api.getUsers(params);
    if (res.success) {
      dispatch({ type: A.LOAD_SUCCESS, users: res.data, pagination: res.pagination, append });
    } else {
      dispatch({ type: A.LOAD_FAIL, error: res.message });
    }
    return res;
  }, []);

  const fetchUserById = useCallback(async (id) => {
    dispatch({ type: A.LOAD_START });
    const res = await Api.getUserById(id);
    if (res.success) dispatch({ type: A.SELECT_USER, user: res.data });
    else dispatch({ type: A.LOAD_FAIL, error: res.message });
    return res;
  }, []);

  const createUser = useCallback(async (formValues) => {
    dispatch({ type: A.SAVE_START });
    const res = await Api.createUser(formValues);
    if (res.success) dispatch({ type: A.SAVE_SUCCESS, user: res.data });
    else dispatch({ type: A.SAVE_FAIL, error: res.message });
    return res;
  }, []);

  const updateUser = useCallback(async (id, formValues) => {
    dispatch({ type: A.SAVE_START });
    const res = await Api.updateUser(id, formValues);
    if (res.success) dispatch({ type: A.SAVE_SUCCESS, user: res.data });
    else dispatch({ type: A.SAVE_FAIL, error: res.message });
    return res;
  }, []);

  const deleteUser = useCallback(async (id) => {
    dispatch({ type: A.DELETE_START });
    const res = await Api.deleteUser(id);
    if (res.success) dispatch({ type: A.DELETE_SUCCESS, id });
    else dispatch({ type: A.DELETE_FAIL, error: res.message });
    return res;
  }, []);

  const setFilters = useCallback((filters) => {
    dispatch({ type: A.SET_FILTERS, filters });
  }, []);

  const clearError = useCallback(() => dispatch({ type: A.CLEAR_ERROR }), []);

  return (
    <UserStoreContext.Provider
      value={{ state, fetchUsers, fetchUserById, createUser, updateUser, deleteUser, setFilters, clearError }}>
      {children}
    </UserStoreContext.Provider>
  );
};

export const useUserStore = () => {
  const ctx = useContext(UserStoreContext);
  if (!ctx) throw new Error('useUserStore must be used inside <UserStoreProvider>');
  return ctx;
};
