import React, { useEffect, useState, useCallback } from 'react';
import { Users, Store as StoreIcon, Star, Plus, Trash2, X, Search } from 'lucide-react';
import DataTable from '../components/DataTable';
import {
  getDashboardStatsApi,
  listUsersApi,
  createUserApi,
  deleteUserApi,
  listAvailableStoreOwnersApi,
  listStoresAdminApi,
  createStoreApi,
  deleteStoreApi,
} from '../api/adminApi';

const emptyUserForm = { name: '', email: '', password: '', address: '', role: 'NORMAL_USER' };
const emptyStoreForm = { name: '', email: '', address: '', ownerId: '' };

const AdminDashboard = () => {
  const [tab, setTab] = useState('users'); // 'users' | 'stores'
  const [stats, setStats] = useState(null);

  // Users table state
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [userSortBy, setUserSortBy] = useState('name');
  const [userOrder, setUserOrder] = useState('asc');
  const [usersLoading, setUsersLoading] = useState(true);

  // Stores table state
  const [stores, setStores] = useState([]);
  const [storeSearch, setStoreSearch] = useState('');
  const [storeSortBy, setStoreSortBy] = useState('name');
  const [storeOrder, setStoreOrder] = useState('asc');
  const [storesLoading, setStoresLoading] = useState(true);

  // Modals
  const [showUserModal, setShowUserModal] = useState(false);
  const [userForm, setUserForm] = useState(emptyUserForm);
  const [userFormErrors, setUserFormErrors] = useState({});
  const [userFormError, setUserFormError] = useState('');

  const [showStoreModal, setShowStoreModal] = useState(false);
  const [storeForm, setStoreForm] = useState(emptyStoreForm);
  const [availableOwners, setAvailableOwners] = useState([]);
  const [storeFormError, setStoreFormError] = useState('');

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await getDashboardStatsApi();
      setStats(data);
    } catch {
      /* stats are non-critical; ignore silently */
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const { data } = await listUsersApi({
        search: userSearch || undefined,
        role: roleFilter || undefined,
        sortBy: userSortBy,
        order: userOrder,
      });
      setUsers(data);
    } finally {
      setUsersLoading(false);
    }
  }, [userSearch, roleFilter, userSortBy, userOrder]);

  const fetchStores = useCallback(async () => {
    setStoresLoading(true);
    try {
      const { data } = await listStoresAdminApi({
        search: storeSearch || undefined,
        sortBy: storeSortBy,
        order: storeOrder,
      });
      setStores(data);
    } finally {
      setStoresLoading(false);
    }
  }, [storeSearch, storeSortBy, storeOrder]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    const t = setTimeout(fetchUsers, 300);
    return () => clearTimeout(t);
  }, [fetchUsers]);

  useEffect(() => {
    const t = setTimeout(fetchStores, 300);
    return () => clearTimeout(t);
  }, [fetchStores]);

  const handleUserSort = (key) => {
    if (userSortBy === key) setUserOrder(userOrder === 'asc' ? 'desc' : 'asc');
    else {
      setUserSortBy(key);
      setUserOrder('asc');
    }
  };

  const handleStoreSort = (key) => {
    if (storeSortBy === key) setStoreOrder(storeOrder === 'asc' ? 'desc' : 'asc');
    else {
      setStoreSortBy(key);
      setStoreOrder('asc');
    }
  };

  const openUserModal = () => {
    setUserForm(emptyUserForm);
    setUserFormErrors({});
    setUserFormError('');
    setShowUserModal(true);
  };

  const validateUserForm = () => {
    const errs = {};
    if (userForm.name.trim().length < 20 || userForm.name.trim().length > 60)
      errs.name = 'Name must be 20-60 characters.';
    if (userForm.address.trim().length === 0 || userForm.address.length > 400)
      errs.address = 'Address is required, max 400 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userForm.email)) errs.email = 'Enter a valid email.';
    if (
      userForm.password.length < 8 ||
      userForm.password.length > 16 ||
      !/[A-Z]/.test(userForm.password) ||
      !/[!@#$%^&*(),.?":{}|<>_\-+=[\];'`~\\/]/.test(userForm.password)
    )
      errs.password = '8-16 chars, 1 uppercase, 1 special character.';
    setUserFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setUserFormError('');
    if (!validateUserForm()) return;
    try {
      await createUserApi(userForm);
      setShowUserModal(false);
      fetchUsers();
      fetchStats();
    } catch (err) {
      setUserFormError(err.response?.data?.message || 'Failed to create user.');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user? This cannot be undone.')) return;
    await deleteUserApi(id);
    fetchUsers();
    fetchStats();
  };

  const openStoreModal = async () => {
    setStoreForm(emptyStoreForm);
    setStoreFormError('');
    try {
      const { data } = await listAvailableStoreOwnersApi();
      setAvailableOwners(data);
    } catch {
      setAvailableOwners([]);
    }
    setShowStoreModal(true);
  };

  const handleCreateStore = async (e) => {
    e.preventDefault();
    setStoreFormError('');
    if (!storeForm.ownerId) {
      setStoreFormError('Please select a store owner.');
      return;
    }
    try {
      await createStoreApi(storeForm);
      setShowStoreModal(false);
      fetchStores();
      fetchStats();
    } catch (err) {
      setStoreFormError(err.response?.data?.message || 'Failed to create store.');
    }
  };

  const handleDeleteStore = async (id) => {
    if (!window.confirm('Delete this store? This cannot be undone.')) return;
    await deleteStoreApi(id);
    fetchStores();
    fetchStats();
  };

  const userColumns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    { key: 'role', label: 'Role', sortable: true },
    { key: 'rating', label: 'Rating', sortable: false },
    { key: 'actions', label: '', sortable: false },
  ];

  const storeColumns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    { key: 'rating', label: 'Rating', sortable: true },
    { key: 'actions', label: '', sortable: false },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold mb-6">Admin dashboard</h1>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard icon={<Users className="w-5 h-5" />} label="Total users" value={stats?.totalUsers ?? '—'} />
        <StatCard icon={<StoreIcon className="w-5 h-5" />} label="Total stores" value={stats?.totalStores ?? '—'} />
        <StatCard icon={<Star className="w-5 h-5" />} label="Total ratings" value={stats?.totalRatings ?? '—'} />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-5 border-b border-gray-200">
        {['users', 'stores'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition ${
              tab === t ? 'border-brand-600 text-brand-700' : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            {t === 'users' ? 'Users' : 'Stores'}
          </button>
        ))}
      </div>

      {tab === 'users' ? (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div className="flex gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search name, email, address"
                  className="pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-md w-64 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="text-sm border border-gray-300 rounded-md px-2 focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                <option value="">All roles</option>
                <option value="ADMIN">Admin</option>
                <option value="NORMAL_USER">Normal user</option>
                <option value="STORE_OWNER">Store owner</option>
              </select>
            </div>
            <button
              onClick={openUserModal}
              className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium rounded-md px-4 py-2"
            >
              <Plus className="w-4 h-4" /> Add user
            </button>
          </div>

          <DataTable
            columns={userColumns}
            rows={usersLoading ? [] : users}
            sortBy={userSortBy}
            order={userOrder}
            onSort={handleUserSort}
            emptyMessage={usersLoading ? 'Loading users…' : 'No users found.'}
            renderRow={(u) => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">{u.name}</td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3 max-w-xs truncate" title={u.address}>
                  {u.address}
                </td>
                <td className="px-4 py-3">
                  <RoleBadge role={u.role} />
                </td>
                <td className="px-4 py-3">{u.role === 'STORE_OWNER' ? u.rating ?? 'No ratings' : '—'}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => handleDeleteUser(u.id)}
                    className="text-red-500 hover:text-red-700"
                    title="Delete user"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            )}
          />
        </>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={storeSearch}
                onChange={(e) => setStoreSearch(e.target.value)}
                placeholder="Search name, email, address"
                className="pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-md w-64 focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>
            <button
              onClick={openStoreModal}
              className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium rounded-md px-4 py-2"
            >
              <Plus className="w-4 h-4" /> Add store
            </button>
          </div>

          <DataTable
            columns={storeColumns}
            rows={storesLoading ? [] : stores}
            sortBy={storeSortBy}
            order={storeOrder}
            onSort={handleStoreSort}
            emptyMessage={storesLoading ? 'Loading stores…' : 'No stores found.'}
            renderRow={(s) => (
              <tr key={s.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">{s.name}</td>
                <td className="px-4 py-3">{s.email}</td>
                <td className="px-4 py-3 max-w-xs truncate" title={s.address}>
                  {s.address}
                </td>
                <td className="px-4 py-3">{s.rating !== null ? `${s.rating} / 5` : 'No ratings'}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => handleDeleteStore(s.id)}
                    className="text-red-500 hover:text-red-700"
                    title="Delete store"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            )}
          />
        </>
      )}

      {/* Add user modal */}
      {showUserModal && (
        <Modal title="Add user" onClose={() => setShowUserModal(false)}>
          {userFormError && (
            <div className="mb-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {userFormError}
            </div>
          )}
          <form onSubmit={handleCreateUser} className="space-y-3">
            <FormField
              label="Name (20-60 chars)"
              value={userForm.name}
              onChange={(v) => setUserForm({ ...userForm, name: v })}
              error={userFormErrors.name}
            />
            <FormField
              label="Email"
              type="email"
              value={userForm.email}
              onChange={(v) => setUserForm({ ...userForm, email: v })}
              error={userFormErrors.email}
            />
            <FormField
              label="Address (max 400 chars)"
              value={userForm.address}
              onChange={(v) => setUserForm({ ...userForm, address: v })}
              error={userFormErrors.address}
              textarea
            />
            <FormField
              label="Password (8-16 chars, 1 uppercase, 1 special)"
              type="password"
              value={userForm.password}
              onChange={(v) => setUserForm({ ...userForm, password: v })}
              error={userFormErrors.password}
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <select
                value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                <option value="NORMAL_USER">Normal user</option>
                <option value="ADMIN">Admin</option>
                <option value="STORE_OWNER">Store owner</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full bg-brand-600 hover:bg-brand-700 text-white font-medium rounded-md py-2 text-sm transition mt-2"
            >
              Create user
            </button>
          </form>
        </Modal>
      )}

      {/* Add store modal */}
      {showStoreModal && (
        <Modal title="Add store" onClose={() => setShowStoreModal(false)}>
          {storeFormError && (
            <div className="mb-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {storeFormError}
            </div>
          )}
          <form onSubmit={handleCreateStore} className="space-y-3">
            <FormField
              label="Store name"
              value={storeForm.name}
              onChange={(v) => setStoreForm({ ...storeForm, name: v })}
            />
            <FormField
              label="Store email"
              type="email"
              value={storeForm.email}
              onChange={(v) => setStoreForm({ ...storeForm, email: v })}
            />
            <FormField
              label="Address (max 400 chars)"
              value={storeForm.address}
              onChange={(v) => setStoreForm({ ...storeForm, address: v })}
              textarea
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Store owner</label>
              <select
                value={storeForm.ownerId}
                onChange={(e) => setStoreForm({ ...storeForm, ownerId: e.target.value })}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                <option value="">Select an unassigned store owner…</option>
                {availableOwners.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name} ({o.email})
                  </option>
                ))}
              </select>
              {availableOwners.length === 0 && (
                <p className="text-xs text-gray-500 mt-1">
                  No unassigned store owners available. Create a user with the "Store owner" role first.
                </p>
              )}
            </div>
            <button
              type="submit"
              className="w-full bg-brand-600 hover:bg-brand-700 text-white font-medium rounded-md py-2 text-sm transition mt-2"
            >
              Create store
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

const StatCard = ({ icon, label, value }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm flex items-center gap-4">
    <div className="bg-brand-100 text-brand-700 rounded-lg p-3">{icon}</div>
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-semibold">{value}</p>
    </div>
  </div>
);

const RoleBadge = ({ role }) => {
  const styles = {
    ADMIN: 'bg-purple-100 text-purple-700',
    NORMAL_USER: 'bg-blue-100 text-blue-700',
    STORE_OWNER: 'bg-amber-100 text-amber-700',
  };
  const labels = { ADMIN: 'Admin', NORMAL_USER: 'Normal user', STORE_OWNER: 'Store owner' };
  return <span className={`text-xs font-medium px-2 py-1 rounded-full ${styles[role]}`}>{labels[role]}</span>;
};

const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
    <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
          <X className="w-5 h-5" />
        </button>
      </div>
      {children}
    </div>
  </div>
);

const FormField = ({ label, value, onChange, type = 'text', error, textarea }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
    {textarea ? (
      <textarea
        required
        rows={2}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
      />
    ) : (
      <input
        type={type}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
      />
    )}
    {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
  </div>
);

export default AdminDashboard;
