import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Store, ShoppingBag, Search, Filter, RefreshCw, Star, MapPin, Mail, UserCheck } from 'lucide-react';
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
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 glass-panel rounded-3xl border border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-emerald-400" />
            <span>Store Registry & Rating Oversight</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">Manage registered retail stores, overall ratings, and owner assignments</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchStores}
            className="p-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl transition-colors"
            title="Refresh Table"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setIsAddStoreOpen(true)}
            className="flex items-center space-x-2 px-4 py-2.5 gradient-btn text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/20"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Add New Store</span>
          </button>
        </div>
      </div>

      {/* Multi-column Filter Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">Filter Name</label>
          <input
            type="text"
            value={nameFilter}
            onChange={(e) => {
              setNameFilter(e.target.value);
              setPage(1);
            }}
            placeholder="Search store name..."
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
            placeholder="Search store email..."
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
            placeholder="Search store address..."
            className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:border-indigo-500"
          />
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Store Table */}
      <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="custom-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('name')} className="cursor-pointer hover:text-white">
                  Store Name {sortBy === 'name' ? (order === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th onClick={() => handleSort('email')} className="cursor-pointer hover:text-white">
                  Official Email {sortBy === 'email' ? (order === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th onClick={() => handleSort('address')} className="cursor-pointer hover:text-white">
                  Address {sortBy === 'address' ? (order === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th onClick={() => handleSort('overallRating')} className="cursor-pointer hover:text-white">
                  Overall Rating {sortBy === 'overallRating' ? (order === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th>Linked Store Owner</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-slate-500 text-xs">
                    Loading store records...
                  </td>
                </tr>
              ) : stores.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-slate-500 text-xs">
                    No stores match specified filter conditions.
                  </td>
                </tr>
              ) : (
                stores.map((store) => (
                  <tr key={store.id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="font-bold text-slate-100">{store.name}</td>
                    <td className="text-slate-300 font-mono text-xs">{store.email}</td>
                    <td className="text-slate-400 truncate max-w-xs">{store.address}</td>
                    <td>
                      {store.overallRating !== null ? (
                        <div className="flex items-center space-x-1 font-extrabold text-amber-400">
                          <Star className="w-3.5 h-3.5 fill-amber-400" />
                          <span>{store.overallRating.toFixed(1)}</span>
                          <span className="text-[10px] text-slate-500 font-normal">
                            ({store.totalRatingsCount})
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500 italic">No Ratings</span>
                      )}
                    </td>
                    <td>
                      {store.owner ? (
                        <div className="text-xs">
                          <p className="font-bold text-indigo-300">{store.owner.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{store.owner.email}</p>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-600 italic">Unassigned</span>
                      )}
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
