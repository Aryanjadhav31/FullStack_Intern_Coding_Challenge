import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Store, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { validateLoginForm } from '../utils/validators';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
    setServerError('');
  };

  const handleQuickFill = (email, password) => {
    setFormData({ email, password });
    setErrors({});
    setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const validation = validateLoginForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    const result = await login(formData.email, formData.password);
    setIsSubmitting(false);

    if (result.success) {
      const userRole = result.user.role;
      if (userRole === 'ADMIN') {
        navigate('/admin');
      } else if (userRole === 'STORE_OWNER') {
        navigate('/owner');
      } else {
        navigate('/stores');
      }
    } else {
      setServerError(result.message);
      if (result.errors) {
        setErrors(result.errors);
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="max-w-md w-full bg-white p-8 rounded-lg border border-gray-200 shadow-sm">
        <div className="text-center mb-8">
          <div className="w-10 h-10 rounded-md bg-indigo-600 flex items-center justify-center mx-auto mb-3 text-white">
            <Store className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-gray-900">Store Rating Platform</h1>
          <p className="text-xs text-gray-500 mt-1">Sign in to your account</p>
        </div>

        {serverError && (
          <div className="p-3 rounded-md mb-6 bg-red-50 border border-red-200 text-red-700 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="name@example.com"
              className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2 px-4 rounded-md text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition-colors mt-2"
          >
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        {/* Demo Credentials Shortcuts */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-[11px] font-semibold text-gray-500 mb-2 uppercase tracking-wider text-center">
            Demo Credentials Quick Fill
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickFill('admin@storerating.com', 'Admin@12345')}
              className="px-2 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200 rounded text-xs font-medium transition-colors"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('owner.apex@storerating.com', 'Owner@12345')}
              className="px-2 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200 rounded text-xs font-medium transition-colors"
            >
              Store Owner
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('user.aashish@storerating.com', 'User@12345')}
              className="px-2 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200 rounded text-xs font-medium transition-colors"
            >
              Customer
            </button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            Don't have an account?{' '}
            <Link to="/signup" className="text-indigo-600 font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
