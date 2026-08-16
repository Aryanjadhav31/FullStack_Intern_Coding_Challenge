import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Users, UserPlus, Search, Filter, RefreshCw, Eye, Star, X, MapPin, Mail, Shield } from 'lucide-react';
import api from '../services/api';
import Badge from '../components/Badge';
import Pagination from '../components/Pagination';
import AdminAddUserModal from '../components/AdminAddUserModal';

export const AdminUsersPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & Sorting
  const [nameFilter, setNameFilter] = useState('');
  const [emailFilter, setEmailFilter] = useState('');
  const [addressFilter, setAddressFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1, limit: 10 });

  // Modals
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [selectedUserDetail, setSelectedUserDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    if (searchParams.get('action') === 'create') {
      setIsAddUserOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/admin/users', {
        params: {
          name: nameFilter,
          email: emailFilter,
          address: addressFilter,
          role: roleFilter,
          sortBy,
          order,
          page,
          limit: 10,
        },
      });
      setUsers(response.data.users);
      setPagination(response.data.pagination);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  }, [nameFilter, emailFilter, addressFilter, roleFilter, sortBy, order, page]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setOrder('asc');
    }
  };

  const handleViewUserDetail = async (userId) => {
    setLoadingDetail(true);
    setSelectedUserDetail(null);
    try {
      const response = await api.get(`/admin/users/${userId}`);
      setSelectedUserDetail(response.data.user);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to load user detail');
    } finally {
      setLoadingDetail(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 glass-panel rounded-3xl border border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-400" />
            <span>User Governance & Directory</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">Manage system administrators, store owners, and normal customers</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchUsers}
            className="p-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl transition-colors"
            title="Refresh Table"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setIsAddUserOpen(true)}
            className="flex items-center space-x-2 px-4 py-2.5 gradient-btn text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/20"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add New User</span>
          </button>
        </div>
      </div>

      {/* Multi-column Filter Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">Filter Name</label>
          <input
            type="text"
            value={nameFilter}
            onChange={(e) => {
              setNameFilter(e.target.value);
              setPage(1);
            }}
            placeholder="Search name..."
            className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">Filter Email</label>
          <input
            type="text"
            value={emailFilter}
            onChange={(e) => {
              setEmailFilter(e.target.value);
              setPage(1);
            }}
            placeholder="Search email..."
            className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">Filter Address</label>
          <input
            type="text"
            value={addressFilter}
            onChange={(e) => {
              setAddressFilter(e.target.value);
              setPage(1);
            }}
            placeholder="Search address..."
            className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">Filter Role</label>
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500"
          >
            <option value="">All Roles</option>
            <option value="ADMIN">System Admin</option>
            <option value="STORE_OWNER">Store Owner</option>
            <option value="NORMAL_USER">Customer</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium">
          {error}
        </div>
      )}

      {/* User Table */}
      <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="custom-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('name')} className="cursor-pointer hover:text-white">
                  Name {sortBy === 'name' ? (order === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th onClick={() => handleSort('email')} className="cursor-pointer hover:text-white">
                  Email {sortBy === 'email' ? (order === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th onClick={() => handleSort('address')} className="cursor-pointer hover:text-white">
                  Address {sortBy === 'address' ? (order === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th onClick={() => handleSort('role')} className="cursor-pointer hover:text-white">
                  Role {sortBy === 'role' ? (order === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th>Store Rating</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-slate-500 text-xs">
                    Loading user records...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-slate-500 text-xs">
                    No users match specified filter conditions.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="font-bold text-slate-100">{user.name}</td>
                    <td className="text-slate-300 font-mono text-xs">{user.email}</td>
                    <td className="text-slate-400 truncate max-w-xs">{user.address}</td>
                    <td>
                      <Badge role={user.role} />
                    </td>
                    <td>
                      {user.role === 'STORE_OWNER' ? (
                        user.storeRating !== null ? (
                          <div className="flex items-center space-x-1 text-xs font-bold text-amber-400">
                            <Star className="w-3.5 h-3.5 fill-amber-400" />
                            <span>{user.storeRating.toFixed(1)}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-500">No Ratings</span>
                        )
                      ) : (
                        <span className="text-xs text-slate-600">—</span>
                      )}
                    </td>
                    <td className="text-right">
                      <button
                        onClick={() => handleViewUserDetail(user.id)}
                        className="inline-flex items-center space-x-1 px-2.5 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 rounded-lg text-xs font-semibold transition-colors"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Details</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4">
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.total}
            limit={pagination.limit}
            onPageChange={(newPage) => setPage(newPage)}
          />
        </div>
      </div>

      {/* Add User Modal */}
      <AdminAddUserModal
        isOpen={isAddUserOpen}
        onClose={() => setIsAddUserOpen(false)}
        onSuccess={fetchUsers}
      />

      {/* View User Detail Modal */}
      {(selectedUserDetail || loadingDetail) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setSelectedUserDetail(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            {loadingDetail ? (
              <div className="text-center py-8 text-slate-400 text-xs">Loading user info...</div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-2xl border border-indigo-500/20">
                    <Shield className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">{selectedUserDetail.name}</h2>
                    <Badge role={selectedUserDetail.role} />
                  </div>
                </div>

                <div className="space-y-2 text-xs text-slate-300 bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                  <div className="flex items-center space-x-2">
                    <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                    <span>{selectedUserDetail.email}</span>
                  </div>
                  <div className="flex items-start space-x-2 pt-1">
                    <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    <span>{selectedUserDetail.address}</span>
                  </div>
                </div>

                {selectedUserDetail.role === 'STORE_OWNER' && (
                  <div className="pt-2">
                    <h4 className="text-xs font-bold text-slate-300 mb-2">Owned Stores & Ratings:</h4>
                    {selectedUserDetail.ownedStores && selectedUserDetail.ownedStores.length > 0 ? (
                      <div className="space-y-2">
                        {selectedUserDetail.ownedStores.map((s) => (
                          <div
                            key={s.id}
                            className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
                          >
                            <div>
                              <p className="font-bold text-slate-100">{s.name}</p>
                              <p className="text-[10px] text-slate-400">{s.address}</p>
                            </div>
                            <div className="text-right">
                              <div className="flex items-center space-x-1 font-extrabold text-amber-400">
                                <Star className="w-3.5 h-3.5 fill-amber-400" />
                                <span>{s.averageRating !== null ? s.averageRating.toFixed(1) : 'N/A'}</span>
                              </div>
                              <p className="text-[10px] text-slate-500">{s.ratingsCount} ratings</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 italic">No store currently linked to this owner.</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsersPage;
