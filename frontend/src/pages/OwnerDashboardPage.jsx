import React, { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import api from '../services/api';
import StatCard from '../components/StatCard';
import StarRating from '../components/StarRating';

export const OwnerDashboardPage = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOwnerDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/owner/dashboard');
      setDashboardData(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load store owner dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOwnerDashboard();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-gray-500 text-xs">
        Loading store dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (!dashboardData?.hasStore) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="bg-white p-8 rounded-lg border border-gray-200 shadow-xs space-y-3">
          <h2 className="text-lg font-bold text-gray-900">No Store Assigned</h2>
          <p className="text-xs text-gray-500 max-w-md mx-auto">
            Your Store Owner account is currently not assigned to any store outlet. Please contact the administrator to link your store.
          </p>
        </div>
      </div>
    );
  }

  const { store, averageRating, totalRatings, raters } = dashboardData;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-900">{store.name}</h1>
        <p className="text-xs text-gray-500 mt-0.5">{store.address} • {store.email}</p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <StatCard
          title="Average Rating"
          value={averageRating !== null ? `${averageRating.toFixed(1)} / 5.0` : 'No Ratings'}
          subtitle="Average rating score across customer reviews"
        />
        <StatCard
          title="Total Ratings"
          value={totalRatings}
          subtitle="Total customer reviews received"
        />
      </div>

      {/* Customer Ratings Table */}
      <div className="bg-white border border-gray-200 rounded-lg shadow-xs overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-sm font-bold text-gray-900">Customer Ratings</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Email</th>
                <th>Rating</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {raters.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center py-8 text-gray-500 text-xs">
                    No customer ratings yet.
                  </td>
                </tr>
              ) : (
                raters.map((rater) => (
                  <tr key={rater.ratingId}>
                    <td className="font-semibold text-gray-900">{rater.name}</td>
                    <td className="text-gray-600 font-mono text-xs">{rater.email}</td>
                    <td>
                      <StarRating value={rater.rating} readOnly size="sm" showLabel={false} />
                    </td>
                    <td className="text-gray-500 text-xs">
                      {new Date(rater.ratedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboardPage;
