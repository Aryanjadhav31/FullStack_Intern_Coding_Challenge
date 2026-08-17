import React, { useCallback, useEffect, useState } from 'react';
import { Search, MapPin, AlertCircle, CheckCircle2, Store } from 'lucide-react';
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
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1, limit: 9 });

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
          limit: 9,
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
      const isExistingRating = stores.find((s) => s.id === storeId)?.myRating !== null;

      // Update store state locally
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
        text: isExistingRating ? 'Rating updated.' : 'Rating saved.',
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Page Header */}
      <div className="pb-4 border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-900">Stores</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Browse stores, view ratings and submit your feedback.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={nameFilter}
            onChange={(e) => {
              setNameFilter(e.target.value);
              setPage(1);
            }}
            placeholder="Search by store name..."
            className="w-full pl-9 pr-3 py-1.5 bg-white border border-gray-300 rounded-md text-xs text-gray-950 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="relative flex-1 w-full">
          <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={addressFilter}
            onChange={(e) => {
              setAddressFilter(e.target.value);
              setPage(1);
            }}
            placeholder="Search by address..."
            className="w-full pl-9 pr-3 py-1.5 bg-white border border-gray-300 rounded-md text-xs text-gray-950 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-white border border-gray-300 text-xs text-gray-700 rounded-md px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="name">Sort by Name</option>
            <option value="address">Sort by Address</option>
            <option value="overallRating">Sort by Overall Rating</option>
          </select>

          <button
            type="button"
            onClick={() => setOrder(order === 'asc' ? 'desc' : 'asc')}
            className="px-2.5 py-1.5 bg-white border border-gray-300 text-xs font-medium text-gray-700 rounded-md hover:bg-gray-50 transition-colors uppercase"
          >
            {order}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center space-x-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {/* Stores Grid Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div key={idx} className="bg-white p-5 rounded-lg border border-gray-200 h-44 animate-pulse flex flex-col justify-between">
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-100 rounded w-1/2"></div>
              </div>
              <div className="h-6 bg-gray-100 rounded w-full"></div>
            </div>
          ))}
        </div>
      ) : stores.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-lg border border-gray-200 shadow-xs">
          <Store className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-gray-900">No stores found.</h3>
          <p className="text-xs text-gray-500 mt-1">Try changing your search parameters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {stores.map((store) => {
            const hasMsg = ratingMessage && ratingMessage.storeId === store.id;
            return (
              <div
                key={store.id}
                className="bg-white p-5 rounded-lg border border-gray-200 shadow-xs flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-gray-900">{store.name}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">{store.address}</p>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                    <span className="text-gray-500 font-medium">Overall Rating:</span>
                    <span className="font-bold text-gray-900">
                      {store.overallRating !== null ? (
                        <span>★ {store.overallRating.toFixed(1)} <span className="text-gray-400 font-normal">({store.totalRatingsCount})</span></span>
                      ) : (
                        <span className="text-gray-400 font-normal">Not rated</span>
                      )}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-700">Your rating:</span>
                    <StarRating
                      value={store.myRating || 0}
                      onChange={(newRating) => handleRatingSubmit(store.id, newRating)}
                      size="md"
                    />
                  </div>

                  {hasMsg && (
                    <div
                      className={`text-xs p-2 rounded flex items-center space-x-1.5 font-medium ${
                        ratingMessage.type === 'success'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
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
