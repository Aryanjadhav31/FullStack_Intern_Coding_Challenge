import React, { useCallback, useEffect, useState } from 'react';
import { Store, Search, Filter, RefreshCw, MapPin, Star, AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import StarRating from '../components/StarRating';
import Pagination from '../components/Pagination';

export const UserStoresPage = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [ratingMessage, setRatingMessage] = useState(null);

  // Search & Filter State
  const [nameFilter, setNameFilter] = useState('');
  const [addressFilter, setAddressFilter] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('asc');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1, limit: 10 });

  const fetchStores = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/stores', {
        params: {
          name: nameFilter,
          address: addressFilter,
          sortBy,
          order,
          page,
          limit: 6,
        },
      });
      setStores(response.data.stores);
      setPagination(response.data.pagination);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch stores list');
    } finally {
      setLoading(false);
    }
  }, [nameFilter, addressFilter, sortBy, order, page]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleRatingSubmit = async (storeId, newRating) => {
    try {
      const response = await api.post(`/stores/${storeId}/ratings`, { rating: newRating });
      const { overallRating, myRating } = response.data;

      // Update store locally
      setStores((prevStores) =>
        prevStores.map((s) =>
          s.id === storeId
            ? { ...s, overallRating, myRating, totalRatingsCount: s.totalRatingsCount + (s.myRating ? 0 : 1) }
            : s
        )
      );

      setRatingMessage({
        storeId,
        type: 'success',
        text: `Rating updated to ${newRating} star${newRating > 1 ? 's' : ''}!`,
      });

      setTimeout(() => setRatingMessage(null), 2500);
    } catch (err) {
      setRatingMessage({
        storeId,
        type: 'error',
        text: err.response?.data?.error || 'Failed to submit rating',
      });
      setTimeout(() => setRatingMessage(null), 3000);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 glass-panel rounded-3xl border border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>Explore Stores & Submit Ratings</span>
            <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Star className="w-5 h-5 fill-indigo-400" />
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Browse registered stores across the platform, view aggregated user feedback, and submit your rating.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchStores}
          className="flex items-center space-x-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-colors shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={nameFilter}
            onChange={(e) => {
              setNameFilter(e.target.value);
              setPage(1);
            }}
            placeholder="Search store by name..."
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="relative flex-1 w-full">
          <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={addressFilter}
            onChange={(e) => {
              setAddressFilter(e.target.value);
              setPage(1);
            }}
            placeholder="Search by store address..."
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500"
          >
            <option value="name">Sort by Name</option>
            <option value="address">Sort by Address</option>
            <option value="overallRating">Sort by Overall Rating</option>
            <option value="myRating">Sort by My Rating</option>
          </select>

          <button
            type="button"
            onClick={() => setOrder(order === 'asc' ? 'desc' : 'asc')}
            className="px-3 py-2 bg-slate-950 border border-slate-800 text-xs font-bold text-slate-300 rounded-xl hover:bg-slate-900 transition-colors uppercase"
          >
            {order}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium flex items-center space-x-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {/* Stores Grid Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div key={idx} className="glass-card p-6 rounded-2xl h-52 animate-pulse flex flex-col justify-between">
              <div className="space-y-3">
                <div className="h-5 bg-slate-800 rounded w-3/4"></div>
                <div className="h-3 bg-slate-800/60 rounded w-1/2"></div>
              </div>
              <div className="h-8 bg-slate-800/40 rounded w-full"></div>
            </div>
          ))}
        </div>
      ) : stores.length === 0 ? (
        <div className="glass-panel p-12 text-center rounded-3xl border border-slate-800">
          <Store className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white">No Stores Found</h3>
          <p className="text-xs text-slate-400 mt-1">Try adjusting your name or address search filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stores.map((store) => {
            const hasMsg = ratingMessage && ratingMessage.storeId === store.id;
            return (
              <div
                key={store.id}
                className="glass-card p-6 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-5 relative overflow-hidden"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-base font-extrabold text-white tracking-tight">{store.name}</h3>
                      <p className="text-xs text-indigo-400 font-medium mt-0.5">{store.email}</p>
                    </div>
                    <div className="px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 text-right">
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">Overall</div>
                      <div className="text-sm font-black text-amber-400 flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span>{store.overallRating !== null ? store.overallRating.toFixed(1) : 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start space-x-2 text-xs text-slate-300 mt-3 bg-slate-950/60 p-2.5 rounded-xl border border-slate-900">
                    <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{store.address}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-300">Your Rating:</span>
                    <StarRating
                      value={store.myRating || 0}
                      onChange={(newRating) => handleRatingSubmit(store.id, newRating)}
                      size="md"
                    />
                  </div>

                  {hasMsg && (
                    <div
                      className={`text-[11px] p-2 rounded-lg flex items-center space-x-1.5 font-medium ${
                        ratingMessage.type === 'success'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}
                    >
                      {ratingMessage.type === 'success' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5" />
                      )}
                      <span>{ratingMessage.text}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      <Pagination
        currentPage={pagination.page}
        totalPages={pagination.totalPages}
        totalItems={pagination.total}
        limit={pagination.limit}
        onPageChange={(newPage) => setPage(newPage)}
      />
    </div>
  );
};

export default UserStoresPage;
