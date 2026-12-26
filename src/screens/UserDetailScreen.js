// ─── USER DETAIL SCREEN (Day 04) ──────────────────────────────────────────────
// Read-only view of all 13 fields + system timestamps.
// Delete confirmation flow included.

import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, Platform, Modal,
} from 'react-native';
import { useUserStore } from '../store/userStore';
import StatusBadge from '../components/StatusBadge';
import AvatarCircle from '../components/AvatarCircle';
import { COLORS, SPACING } from '../components/theme';
import {
  formatTimestamp, formatDate, formatRoles,
  formatDepartment, formatMaritalStatus,
} from '../utils/formatters';
import { ROLE_OPTIONS } from '../config/fieldConfig';

/**
 * Props:
 *  userId     – string | number
 *  onEdit     – (user) => void  → navigate to Edit form
 *  onBack     – () => void
 *  onDeleted  – () => void  → navigate back after delete
 */
const UserDetailScreen = ({
  userId,
  onEdit,
  onBack,
  onDeleted,
}) => {
  const { state, fetchUserById, deleteUser } = useUserStore();
  const { selectedUser: user, loading, deleting, error } = state;
  const [deleteModal, setDeleteModal] = useState(false);

  useEffect(() => {
    if (userId) fetchUserById(userId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const handleDelete = useCallback(async () => {
    setDeleteModal(false);
    const res = await deleteUser(userId);
    if (res.success) {
      onDeleted?.();
    } else {
      Alert.alert('Delete Failed', res.message ?? 'Could not delete user. Please try again.');
    }
  }, [userId, deleteUser, onDeleted]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (error || !user) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error ?? 'User not found'}</Text>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.backLink}>← Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const Row = ({ label, value }) => (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value ?? '—'}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Nav bar */}
      <View style={styles.navbar}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn} accessibilityRole="button" accessibilityLabel="Go back">
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.navTitle}>User Master Detail</Text>
        <TouchableOpacity style={styles.moreBtn} accessibilityLabel="More options">
          <Text style={styles.moreDots}>•••</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Profile header */}
        <View style={styles.profileCard}>
          <AvatarCircle name={user.emp_name} size={64} />
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user.emp_name}</Text>
            {user.neek_name && (
              <Text style={styles.profileNick}>{user.neek_name}</Text>
            )}
            <Text style={styles.profileMeta}>
              {user.emp_id ?? user.id} • {formatRoles(user.role).split(',')[0]}
            </Text>
            <View style={styles.badgeRow}>
              <StatusBadge status={user.status} />
            </View>
          </View>
        </View>

        {/* Personal Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Details</Text>
          <Row label="Employee Name" value={user.emp_name} />
          <Row label="Nickname" value={user.neek_name} />
          <Row label="Date of Birth" value={formatDate(user.dob)} />
          <Row label="Marital Status" value={formatMaritalStatus(user.marital_status)} />
          <Row label="Date of Anniversary" value={formatDate(user.doa)} />
        </View>

        {/* Contact Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          <Row label="Mobile Number" value={user.mobile} />
          <Row label="Email Address" value={user.email} />
          <Row label="Address" value={user.address} />
        </View>

        {/* Job & Access */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Job & Access</Text>
          <Row label="Department" value={formatDepartment(user.department)} />
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Roles</Text>
            <View style={styles.tagsWrap}>
              {(user.role ?? []).map(r => (
                <View key={r} style={styles.tag}>
                  <Text style={styles.tagText}>
                    {ROLE_OPTIONS.find(o => o.value === r)?.label ?? r}
                  </Text>
                </View>
              ))}
            </View>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Status</Text>
            <StatusBadge status={user.status} />
          </View>
        </View>

        {/* System Timestamps */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System Timestamps</Text>
          <Row label="Created At" value={formatTimestamp(user.created_at)} />
          <Row label="Updated At" value={formatTimestamp(user.updated_at)} />
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Sticky bottom actions */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => setDeleteModal(true)}
          disabled={deleting}
          accessibilityRole="button"
          accessibilityLabel="Delete user">
          {deleting ? (
            <ActivityIndicator color={COLORS.danger} size="small" />
          ) : (
            <Text style={styles.deleteBtnText}>🗑 Delete User</Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => onEdit?.(user)}
          accessibilityRole="button"
          accessibilityLabel="Edit user">
          <Text style={styles.editBtnText}>✏ Edit User</Text>
        </TouchableOpacity>
      </View>

      {/* Delete confirmation modal */}
      <Modal
        visible={deleteModal}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Delete User?</Text>
            <Text style={styles.modalBody}>
              Are you sure you want to delete{' '}
              <Text style={{ fontWeight: '700' }}>{user.emp_name}</Text>?
              {'\n'}This action cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setDeleteModal(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalDeleteBtn}
                onPress={handleDelete}>
                <Text style={styles.modalDeleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: COLORS.textSecondary },
  errorText: { color: COLORS.danger, fontSize: 15 },
  backLink: { color: COLORS.primary, fontSize: 15 },
  navbar: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 56 : 46, paddingBottom: 12,
    backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: { padding: 4, marginRight: 8 },
  backArrow: { fontSize: 26, color: COLORS.primary },
  navTitle: { flex: 1, fontSize: 17, fontWeight: '700', color: COLORS.text },
  moreBtn: { padding: 4 },
  moreDots: { fontSize: 16, color: COLORS.textSecondary },
  scroll: { flex: 1 },
  profileCard: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 14,
    backgroundColor: COLORS.surface, padding: 20, margin: 16,
    borderRadius: 14, elevation: 1,
  },
  profileInfo: { flex: 1, gap: 3 },
  profileName: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  profileNick: { fontSize: 14, color: COLORS.textSecondary },
  profileMeta: { fontSize: 12, color: COLORS.textSecondary },
  badgeRow: { flexDirection: 'row', marginTop: 4 },
  section: {
    backgroundColor: COLORS.surface, marginHorizontal: 16, marginBottom: 10,
    borderRadius: 14, padding: 16, elevation: 1,
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 0.5, borderBottomColor: COLORS.divider },
  rowLabel: { fontSize: 14, color: COLORS.textSecondary, flex: 1 },
  rowValue: { fontSize: 14, color: COLORS.text, fontWeight: '500', flex: 1.5, textAlign: 'right' },
  tagsWrap: { flex: 1.5, flexDirection: 'row', flexWrap: 'wrap', gap: 4, justifyContent: 'flex-end' },
  tag: { backgroundColor: COLORS.primaryLight, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  tagText: { fontSize: 11, color: COLORS.primary, fontWeight: '600' },
  bottomBar: {
    flexDirection: 'row', gap: 12, padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 32 : 16,
    backgroundColor: COLORS.surface, borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  deleteBtn: {
    flex: 1, paddingVertical: 13, borderRadius: 12, borderWidth: 1,
    borderColor: COLORS.danger, alignItems: 'center', justifyContent: 'center',
  },
  deleteBtnText: { color: COLORS.danger, fontWeight: '700', fontSize: 15 },
  editBtn: {
    flex: 2, paddingVertical: 13, borderRadius: 12,
    backgroundColor: COLORS.primary, alignItems: 'center',
  },
  editBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  modalBox: {
    backgroundColor: COLORS.surface, borderRadius: 16, padding: 24,
    width: '80%', elevation: 10,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 10 },
  modalBody: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 22, marginBottom: 20 },
  modalActions: { flexDirection: 'row', gap: 12 },
  modalCancelBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 10, borderWidth: 1,
    borderColor: COLORS.border, alignItems: 'center',
  },
  modalCancelText: { color: COLORS.text, fontWeight: '600' },
  modalDeleteBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 10,
    backgroundColor: COLORS.danger, alignItems: 'center',
  },
  modalDeleteText: { color: '#fff', fontWeight: '700' },
});

export default UserDetailScreen;
