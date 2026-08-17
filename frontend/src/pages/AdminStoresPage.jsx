import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import api from '../services/api';
import Pagination from '../components/Pagination';
import AdminAddStoreModal from '../components/AdminAddStoreModal';

export const AdminStoresPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & Sorting
  const [nameFilter, setNameFilter] = useState('');
  const [emailFilter, setEmailFilter] = useState('');
  const [addressFilter, setAddressFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1, limit: 10 });

  const [isAddStoreOpen, setIsAddStoreOpen] = useState(false);

  useEffect(() => {
    if (searchParams.get('action') === 'create') {
      setIsAddStoreOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/admin/stores', {
        params: {
          name: nameFilter,
          email: emailFilter,
          address: addressFilter,
          sortBy,
          order,
          page,
          limit: 10,
        },
      });
      setStores(response.data.stores);
      setPagination(response.data.pagination);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch stores');
    } finally {
      setLoading(false);
    }
  }, [nameFilter, emailFilter, addressFilter, sortBy, order, page]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setOrder('asc');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Stores</h1>
          <p className="text-xs text-gray-500 mt-0.5">Manage registered stores and assigned owners.</p>
        </div>

        <button
          onClick={() => setIsAddStoreOpen(true)}
          className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-xs font-medium transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Store</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Search Name</label>
          <input
            type="text"
            value={nameFilter}
            onChange={(e) => {
              setNameFilter(e.target.value);
              setPage(1);
            }}
            placeholder="Filter store name..."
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
            placeholder="Filter store email..."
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
            placeholder="Filter store address..."
            className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-md text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Store Table */}
      <div className="bg-white border border-gray-200 rounded-lg shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="custom-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('name')} className="cursor-pointer select-none">
                  Store Name {sortBy === 'name' ? (order === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th onClick={() => handleSort('email')} className="cursor-pointer select-none">
                  Email {sortBy === 'email' ? (order === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th onClick={() => handleSort('address')} className="cursor-pointer select-none">
                  Address {sortBy === 'address' ? (order === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th onClick={() => handleSort('overallRating')} className="cursor-pointer select-none">
                  Average Rating {sortBy === 'overallRating' ? (order === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th>Owner</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-gray-500 text-xs">
                    Loading stores...
                  </td>
                </tr>
              ) : stores.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-gray-500 text-xs">
                    No stores found matching filters.
                  </td>
                </tr>
              ) : (
                stores.map((store) => (
                  <tr key={store.id}>
                    <td className="font-semibold text-gray-900">{store.name}</td>
                    <td className="text-gray-600 font-mono text-xs">{store.email}</td>
                    <td className="text-gray-600 truncate max-w-xs">{store.address}</td>
                    <td>
                      {store.overallRating !== null ? (
                        <span className="text-xs font-semibold text-gray-900">
                          ★ {store.overallRating.toFixed(1)} <span className="text-gray-400 font-normal">({store.totalRatingsCount})</span>
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">No ratings</span>
                      )}
                    </td>
                    <td>
                      {store.owner ? (
                        <div className="text-xs">
                          <p className="font-semibold text-gray-900">{store.owner.name}</p>
                          <p className="text-[11px] text-gray-500 font-mono">{store.owner.email}</p>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">Unassigned</span>
                      )}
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

      {/* Add Store Modal */}
      <AdminAddStoreModal
        isOpen={isAddStoreOpen}
        onClose={() => setIsAddStoreOpen(false)}
        onSuccess={fetchStores}
      />
    </div>
  );
};

export default AdminStoresPage;
