import React, { useEffect, useState } from 'react';
import { Store, Star, Users, MapPin, Mail, RefreshCw, Calendar, AlertCircle } from 'lucide-react';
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
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-slate-400 text-xs">
        Loading store analytics dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (!dashboardData?.hasStore) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="glass-panel p-12 rounded-3xl border border-slate-800 space-y-4">
          <Store className="w-12 h-12 text-amber-400 mx-auto" />
          <h2 className="text-xl font-bold text-white">No Store Linked To Account</h2>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Your Store Owner account is currently not assigned to any store outlet. Please contact the System Administrator to link your store.
          </p>
        </div>
      </div>
    );
  }

  const { store, averageRating, totalRatings, raters } = dashboardData;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Banner Card */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Store className="w-6 h-6 text-amber-400" />
            <h1 className="text-2xl font-extrabold text-white tracking-tight">{store.name}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
            <span className="flex items-center space-x-1">
              <Mail className="w-3.5 h-3.5 text-slate-500" />
              <span>{store.email}</span>
            </span>
            <span className="flex items-center space-x-1">
              <MapPin className="w-3.5 h-3.5 text-slate-500" />
              <span>{store.address}</span>
            </span>
          </div>
        </div>

        <button
          onClick={fetchOwnerDashboard}
          className="flex items-center space-x-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-colors shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Ratings</span>
        </button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <StatCard
          title="Overall Store Rating"
          value={averageRating !== null ? `${averageRating.toFixed(1)} / 5.0` : 'No Ratings Yet'}
          icon={Star}
          color="amber"
          subtitle="Computed average rating score across all customers"
        />
        <StatCard
          title="Total Ratings Received"
          value={totalRatings}
          icon={Users}
          color="indigo"
          subtitle="Number of unique customer reviews"
        />
      </div>

      {/* Customer Ratings Table */}
      <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden shadow-2xl space-y-4 p-6">
        <div>
          <h2 className="text-base font-extrabold text-white tracking-tight">Customer Ratings Breakdown</h2>
          <p className="text-xs text-slate-400 mt-0.5">List of customers who submitted a rating for your store</p>
        </div>

        <div className="overflow-x-auto">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Customer Name</th>
                <th>Customer Email</th>
                <th>Rating Score</th>
                <th>Submission Date</th>
              </tr>
            </thead>
            <tbody>
              {raters.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center py-8 text-slate-500 text-xs">
                    No customer ratings submitted for your store yet.
                  </td>
                </tr>
              ) : (
                raters.map((rater) => (
                  <tr key={rater.ratingId} className="hover:bg-slate-900/50 transition-colors">
                    <td className="font-bold text-slate-100">{rater.name}</td>
                    <td className="text-slate-300 font-mono text-xs">{rater.email}</td>
                    <td>
                      <StarRating value={rater.rating} readOnly size="sm" />
                    </td>
                    <td className="text-slate-400 text-xs flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      <span>{new Date(rater.ratedAt).toLocaleDateString()}</span>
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
