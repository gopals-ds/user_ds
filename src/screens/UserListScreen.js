// ─── USER LIST SCREEN (Day 04) ────────────────────────────────────────────────
// Search by emp_name / email / mobile | Filter by status / department / role
// Pull-to-refresh | Infinite scroll pagination

import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  StyleSheet, ActivityIndicator, RefreshControl, Modal,
  ScrollView, Platform,
} from 'react-native';
import { useUserStore } from '../store/userStore';
import StatusBadge from '../components/StatusBadge';
import AvatarCircle from '../components/AvatarCircle';
import { COLORS, SPACING, RADIUS } from '../components/theme';
import { formatRoles, formatDepartment } from '../utils/formatters';
import { DEPARTMENT_OPTIONS, ROLE_OPTIONS } from '../config/fieldConfig';

/**
 * Props:
 *  onSelectUser     – (user) => void  → navigate to Detail
 *  onCreateUser     – () => void      → navigate to Create form
 *  fieldConfigOverrides – Partial<FieldConfig>[]
 */
const UserListScreen = ({ onSelectUser, onCreateUser, fieldConfigOverrides = [] }) => {
  const { state, fetchUsers, setFilters } = useUserStore();
  const { users, loading, pagination, filters } = state;

  const [searchText, setSearchText] = useState(filters.search ?? '');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [localFilters, setLocalFilters] = useState({
    status: filters.status ?? 'all',
    department: filters.department ?? '',
    role: filters.role ?? '',
  });

  const searchTimer = useRef(null);

  // Initial load
  useEffect(() => {
    fetchUsers({ ...filters, page: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const doSearch = useCallback(
    (text) => {
      clearTimeout(searchTimer.current);
      searchTimer.current = setTimeout(() => {
        const newFilters = { ...filters, search: text, page: 1 };
        setFilters(newFilters);
        fetchUsers(newFilters);
      }, 400);
    },
    [filters, setFilters, fetchUsers],
  );

  const handleSearchChange = (text) => {
    setSearchText(text);
    doSearch(text);
  };

  const handleRefresh = useCallback(() => {
    fetchUsers({ ...filters, search: searchText, page: 1 });
  }, [filters, searchText, fetchUsers]);

  const handleLoadMore = useCallback(() => {
    if (loading || pagination.page >= pagination.totalPages) return;
    const nextPage = pagination.page + 1;
    fetchUsers({ ...filters, search: searchText, page: nextPage }, true);
  }, [loading, pagination, filters, searchText, fetchUsers]);

  const applyFilters = () => {
    const newFilters = { ...filters, ...localFilters, search: searchText, page: 1 };
    setFilters(newFilters);
    fetchUsers(newFilters);
    setFilterModalVisible(false);
  };

  const resetFilters = () => {
    const clear = { status: 'all', department: '', role: '' };
    setLocalFilters(clear);
    const newFilters = { ...clear, search: searchText, page: 1 };
    setFilters(newFilters);
    fetchUsers(newFilters);
    setFilterModalVisible(false);
  };

  const activeCount = users.filter(u => u.status === 1).length;
  const inactiveCount = users.filter(u => u.status === 0).length;

  // ── Render user card ───────────────────────────────────────────────────────
  const renderUser = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onSelectUser?.(item)}
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityLabel={`View profile of ${item.emp_name}`}>
      <View style={styles.cardTop}>
        <AvatarCircle name={item.emp_name} size={44} />
        <View style={styles.cardInfo}>
          <View style={styles.cardNameRow}>
            <Text style={styles.empName}>{item.emp_name}</Text>
            <StatusBadge status={item.status} size="sm" />
          </View>
          <Text style={styles.empId}>
            {item.emp_id ?? item.id} • {formatDepartment(item.department)}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.moreBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel="More options">
          <Text style={styles.moreDots}>•••</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.cardMeta}>
        <Text style={styles.metaItem}>📱 {item.mobile}</Text>
        <Text style={styles.metaItem} numberOfLines={1}>✉ {item.email}</Text>
      </View>

      <View style={styles.cardTags}>
        {item.role.slice(0, 3).map(r => (
          <View key={r} style={styles.tag}>
            <Text style={styles.tagText}>
              {ROLE_OPTIONS.find(o => o.value === r)?.label ?? r}
            </Text>
          </View>
        ))}
        {item.role.length > 3 && (
          <Text style={styles.tagMore}>+{item.role.length - 3}</Text>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderEmpty = () =>
    !loading ? (
      <View style={styles.empty}>
        <Text style={styles.emptyIcon}>👥</Text>
        <Text style={styles.emptyTitle}>No users found</Text>
        <Text style={styles.emptySubtitle}>Try adjusting your search or filters</Text>
      </View>
    ) : null;

  const renderFooter = () =>
    loading && users.length > 0 ? (
      <View style={styles.footerLoader}>
        <ActivityIndicator color={COLORS.primary} />
      </View>
    ) : null;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.menuBtn}
          accessibilityLabel="Open menu">
          <Text style={styles.menuIcon}>☰</Text>
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>User Master</Text>
          <Text style={styles.headerSub}>
            {pagination.total > 0 ? `${pagination.total} Users` : 'Loading...'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={onCreateUser}
          accessibilityRole="button"
          accessibilityLabel="Create new user">
          <Text style={styles.addBtnText}>＋</Text>
        </TouchableOpacity>
      </View>

      {/* Search bar */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            value={searchText}
            onChangeText={handleSearchChange}
            placeholder="Search by name, email, or mobile..."
            placeholderTextColor={COLORS.placeholder}
            returnKeyType="search"
            accessibilityLabel="Search users"
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => handleSearchChange('')}>
              <Text style={styles.clearSearch}>×</Text>
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={[styles.filterBtn, (filters.department || filters.role || filters.status !== 'all') && styles.filterBtnActive]}
          onPress={() => setFilterModalVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="Open filters">
          <Text style={styles.filterIcon}>⚙</Text>
        </TouchableOpacity>
      </View>

      {/* Status tabs */}
      <View style={styles.tabRow}>
        {[
          { key: 'all', label: `All (${pagination.total})` },
          { key: '1', label: `Active (${activeCount})` },
          { key: '0', label: `Inactive (${inactiveCount})` },
        ].map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, String(filters.status) === tab.key && styles.tabActive]}
            onPress={() => {
              const nf = { ...filters, status: tab.key === 'all' ? 'all' : Number(tab.key), page: 1 };
              setFilters(nf);
              fetchUsers({ ...nf, search: searchText });
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: String(filters.status) === tab.key }}>
            <Text style={[styles.tabText, String(filters.status) === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Department filter chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.deptScroll}
        contentContainerStyle={styles.deptContent}>
        <TouchableOpacity
          style={[styles.deptChip, !filters.department && styles.deptChipActive]}
          onPress={() => {
            const nf = { ...filters, department: '', page: 1 };
            setFilters(nf);
            fetchUsers({ ...nf, search: searchText });
          }}>
          <Text style={[styles.deptChipText, !filters.department && styles.deptChipTextActive]}>All</Text>
        </TouchableOpacity>
        {DEPARTMENT_OPTIONS.map(opt => (
          <TouchableOpacity
            key={opt.value}
            style={[styles.deptChip, filters.department === opt.value && styles.deptChipActive]}
            onPress={() => {
              const nf = { ...filters, department: opt.value, page: 1 };
              setFilters(nf);
              fetchUsers({ ...nf, search: searchText });
            }}>
            <Text style={[styles.deptChipText, filters.department === opt.value && styles.deptChipTextActive]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Loading state */}
      {loading && users.length === 0 && (
        <View style={styles.loaderCenter}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading users...</Text>
        </View>
      )}

      {/* Users list */}
      <FlatList
        data={users}
        keyExtractor={item => String(item.id)}
        renderItem={renderUser}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        refreshControl={
          <RefreshControl
            refreshing={loading && users.length > 0}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.3}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Filter Modal */}
      <Modal
        visible={filterModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setFilterModalVisible(false)}>
        <TouchableOpacity
          style={styles.backdrop}
          onPress={() => setFilterModalVisible(false)}
        />
        <View style={styles.filterSheet}>
          <Text style={styles.filterTitle}>Filter Users</Text>

          <Text style={styles.filterSection}>Status</Text>
          <View style={styles.filterOptions}>
            {[{ k: 'all', l: 'All' }, { k: '1', l: 'Active' }, { k: '0', l: 'Inactive' }].map(opt => (
              <TouchableOpacity
                key={opt.k}
                style={[styles.filterOpt, String(localFilters.status) === opt.k && styles.filterOptActive]}
                onPress={() => setLocalFilters(prev => ({ ...prev, status: opt.k === 'all' ? 'all' : Number(opt.k) }))}>
                <Text style={[styles.filterOptText, String(localFilters.status) === opt.k && styles.filterOptTextActive]}>
                  {opt.l}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.filterSection}>Department</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
            {[{ label: 'All', value: '' }, ...DEPARTMENT_OPTIONS].map(opt => (
              <TouchableOpacity
                key={opt.value}
                style={[styles.filterOpt, localFilters.department === opt.value && styles.filterOptActive]}
                onPress={() => setLocalFilters(prev => ({ ...prev, department: opt.value }))}>
                <Text style={[styles.filterOptText, localFilters.department === opt.value && styles.filterOptTextActive]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.filterSection}>Role</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
            {[{ label: 'All', value: '' }, ...ROLE_OPTIONS].map(opt => (
              <TouchableOpacity
                key={opt.value}
                style={[styles.filterOpt, localFilters.role === opt.value && styles.filterOptActive]}
                onPress={() => setLocalFilters(prev => ({ ...prev, role: opt.value }))}>
                <Text style={[styles.filterOptText, localFilters.role === opt.value && styles.filterOptTextActive]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.filterActions}>
            <TouchableOpacity style={styles.resetBtn} onPress={resetFilters}>
              <Text style={styles.resetBtnText}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.applyBtn} onPress={applyFilters}>
              <Text style={styles.applyBtnText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 56 : 46, paddingBottom: 12,
    backgroundColor: COLORS.surface, gap: 12,
  },
  menuBtn: { padding: 4 },
  menuIcon: { fontSize: 20, color: COLORS.text },
  headerTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  headerSub: { fontSize: 12, color: COLORS.textSecondary },
  addBtn: {
    marginLeft: 'auto', width: 36, height: 36, borderRadius: 18,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  addBtnText: { color: '#fff', fontSize: 22, lineHeight: 26 },
  searchRow: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16,
    paddingVertical: 10, backgroundColor: COLORS.surface, gap: 8,
  },
  searchBox: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8,
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 9, backgroundColor: COLORS.background,
  },
  searchIcon: { fontSize: 15 },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text },
  clearSearch: { fontSize: 18, color: COLORS.placeholder },
  filterBtn: {
    width: 40, height: 40, borderRadius: 10, borderWidth: 1,
    borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.surface,
  },
  filterBtnActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  filterIcon: { fontSize: 18 },
  tabRow: {
    flexDirection: 'row', backgroundColor: COLORS.surface,
    paddingHorizontal: 16, gap: 8, paddingBottom: 10,
  },
  tab: {
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999,
    backgroundColor: COLORS.background,
  },
  tabActive: { backgroundColor: COLORS.primary },
  tabText: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' },
  tabTextActive: { color: '#fff' },
  deptScroll: {
    flexGrow: 0,
    flexShrink: 0,
    height: 44,
    backgroundColor: COLORS.surface,
  },
  deptContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 8,
  },
  deptChip: {
    height: 32,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deptChipActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  deptChipText: { fontSize: 13, color: COLORS.textSecondary },
  deptChipTextActive: { color: COLORS.primary, fontWeight: '600' },
  listContent: { padding: 16, gap: 10, flexGrow: 1 },
  card: {
    backgroundColor: COLORS.surface, borderRadius: 12, padding: 14,
    elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 3,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  cardInfo: { flex: 1 },
  cardNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  empName: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  empId: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  moreBtn: { padding: 4 },
  moreDots: { fontSize: 16, color: COLORS.textSecondary, letterSpacing: 1 },
  cardMeta: { gap: 3, marginBottom: 8 },
  metaItem: { fontSize: 13, color: COLORS.textSecondary },
  cardTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    backgroundColor: COLORS.background, borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  tagText: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '600' },
  tagMore: { fontSize: 11, color: COLORS.primary, alignSelf: 'center' },
  loaderCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingTop: 60 },
  loadingText: { color: COLORS.textSecondary, fontSize: 14 },
  empty: { alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  emptySubtitle: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center' },
  footerLoader: { paddingVertical: 16, alignItems: 'center' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' },
  filterSheet: {
    backgroundColor: COLORS.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 20, paddingBottom: Platform.OS === 'ios' ? 36 : 20,
  },
  filterTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 16 },
  filterSection: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 8 },
  filterOptions: { flexDirection: 'row', gap: 8, marginBottom: 16, flexWrap: 'wrap' },
  filterOpt: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999,
    borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface,
    marginRight: 8,
  },
  filterOptActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  filterOptText: { fontSize: 13, color: COLORS.textSecondary },
  filterOptTextActive: { color: COLORS.primary, fontWeight: '600' },
  filterActions: { flexDirection: 'row', gap: 12 },
  resetBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 10, borderWidth: 1,
    borderColor: COLORS.border, alignItems: 'center',
  },
  resetBtnText: { color: COLORS.text, fontWeight: '600' },
  applyBtn: {
    flex: 2, paddingVertical: 12, borderRadius: 10,
    backgroundColor: COLORS.primary, alignItems: 'center',
  },
  applyBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});

export default UserListScreen;
