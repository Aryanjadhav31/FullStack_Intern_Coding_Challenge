import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, X, Star } from 'lucide-react';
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
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Users</h1>
          <p className="text-xs text-gray-500 mt-0.5">Manage user accounts and roles.</p>
        </div>

        <button
          onClick={() => setIsAddUserOpen(true)}
          className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-xs font-medium transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add User</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Search Name</label>
          <input
            type="text"
            value={nameFilter}
            onChange={(e) => {
              setNameFilter(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by name..."
            className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-md text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Search Email</label>
          <input
            type="text"
            value={emailFilter}
            onChange={(e) => {
              setEmailFilter(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by email..."
            className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-md text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Search Address</label>
          <input
            type="text"
            value={addressFilter}
            onChange={(e) => {
              setAddressFilter(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by address..."
            className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-md text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Role</label>
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-md text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Roles</option>
            <option value="ADMIN">ADMIN</option>
            <option value="STORE_OWNER">STORE_OWNER</option>
            <option value="NORMAL_USER">NORMAL_USER</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
          {error}
        </div>
      )}

      {/* User Table */}
      <div className="bg-white border border-gray-200 rounded-lg shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="custom-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('name')} className="cursor-pointer select-none">
                  Name {sortBy === 'name' ? (order === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th onClick={() => handleSort('email')} className="cursor-pointer select-none">
                  Email {sortBy === 'email' ? (order === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th onClick={() => handleSort('address')} className="cursor-pointer select-none">
                  Address {sortBy === 'address' ? (order === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th onClick={() => handleSort('role')} className="cursor-pointer select-none">
                  Role {sortBy === 'role' ? (order === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th>Store Rating</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-gray-500 text-xs">
                    Loading users...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-gray-500 text-xs">
                    No users found matching filters.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id}>
                    <td className="font-semibold text-gray-900">{user.name}</td>
                    <td className="text-gray-600 font-mono text-xs">{user.email}</td>
                    <td className="text-gray-600 truncate max-w-xs">{user.address}</td>
                    <td>
                      <Badge role={user.role} />
                    </td>
                    <td>
                      {user.role === 'STORE_OWNER' ? (
                        user.storeRating !== null ? (
                          <span className="text-xs font-semibold text-gray-900">
                            ★ {user.storeRating.toFixed(1)}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">No ratings</span>
                        )
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                    <td className="text-right">
                      <button
                        onClick={() => handleViewUserDetail(user.id)}
                        className="px-2.5 py-1 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 rounded text-xs font-medium transition-colors"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 bg-white">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
          <div className="bg-white border border-gray-200 rounded-lg max-w-md w-full p-6 shadow-lg relative">
            <button
              onClick={() => setSelectedUserDetail(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 rounded-md hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>

            {loadingDetail ? (
              <div className="text-center py-8 text-gray-500 text-xs">Loading user record...</div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                  <div>
                    <h2 className="text-base font-bold text-gray-900">{selectedUserDetail.name}</h2>
                    <p className="text-xs text-gray-500 font-mono mt-0.5">{selectedUserDetail.email}</p>
                  </div>
                  <Badge role={selectedUserDetail.role} />
                </div>

                <div className="space-y-2 text-xs text-gray-700 bg-gray-50 p-3 rounded-md border border-gray-200">
                  <div>
                    <span className="font-semibold text-gray-900">Address: </span>
                    <span>{selectedUserDetail.address}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-900">Joined: </span>
                    <span>{new Date(selectedUserDetail.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {selectedUserDetail.role === 'STORE_OWNER' && (
                  <div className="pt-2">
                    <h4 className="text-xs font-bold text-gray-900 mb-2">Owned Stores & Ratings:</h4>
                    {selectedUserDetail.ownedStores && selectedUserDetail.ownedStores.length > 0 ? (
                      <div className="space-y-2">
                        {selectedUserDetail.ownedStores.map((s) => (
                          <div
                            key={s.id}
                            className="p-3 rounded bg-gray-50 border border-gray-200 flex items-center justify-between text-xs"
                          >
                            <div>
                              <p className="font-semibold text-gray-900">{s.name}</p>
                              <p className="text-[11px] text-gray-500">{s.address}</p>
                            </div>
                            <div className="text-right">
                              <div className="font-bold text-gray-900">
                                ★ {s.averageRating !== null ? s.averageRating.toFixed(1) : 'N/A'}
                              </div>
                              <p className="text-[10px] text-gray-500">{s.ratingsCount} ratings</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-500">No store linked to this owner.</p>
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
