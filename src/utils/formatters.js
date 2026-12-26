// ─── USER MASTER — FORMATTERS ─────────────────────────────────────────────────

import { ROLE_OPTIONS, DEPARTMENT_OPTIONS, MARITAL_STATUS_OPTIONS } from '../config/fieldConfig';

/** Format ISO timestamp → "12 Jan 2024, 08:30 AM" */
export const formatTimestamp = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

/** Format YYYY-MM-DD → "14 Aug 1992" */
export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T00:00:00');
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

/** status integer → label */
export const formatStatus = (status) => (status === 1 ? 'Active' : 'Inactive');

/** role IDs array → readable labels */
export const formatRoles = (roleIds = []) => {
  if (!Array.isArray(roleIds) || roleIds.length === 0) return '—';
  return roleIds
    .map(id => ROLE_OPTIONS.find(o => o.value === id)?.label ?? id)
    .join(', ');
};

/** department ID → label */
export const formatDepartment = (deptId) => {
  if (!deptId) return '—';
  return DEPARTMENT_OPTIONS.find(o => o.value === deptId)?.label ?? deptId;
};

/** marital_status code → label */
export const formatMaritalStatus = (code) => {
  if (!code) return '—';
  return MARITAL_STATUS_OPTIONS.find(o => o.value === code)?.label ?? code;
};

/** Build initials for avatar */
export const getInitials = (name = '') => {
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};
