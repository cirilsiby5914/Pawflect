import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export const AdminLoginPage: React.FC = () => {
  const { isAdmin, loginAdmin, loading } = useAuth();
  const { isSupabaseLive } = useStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState('admin@pawflect.com');
  const [password, setPassword] = useState('pawflect2026');
  const [error, setError] = useState('');

  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await loginAdmin(email, password);
    if (res.ok) {
      navigate('/admin');
    } else {
      setError(res.error || 'Login failed');
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-[2rem] p-8 sm:p-10 border border-[#EFE3D3] shadow-[0_18px_50px_rgba(74,37,17,0.08)] space-y-6"
      >
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-[#FAF3E8] border border-[#EBDCCB] flex items-center justify-center mx-auto mb-3">
            <ShieldCheck className="w-7 h-7 text-[#E89611]" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#2D1508]">Admin Studio</h1>
          <p className="text-xs text-[#7A543E]">
            Sign in to manage products, pricing, inventory, and orders.
          </p>
        </div>

        {!isSupabaseLive && (
          <div className="p-3.5 rounded-2xl bg-[#FAF3E8] border border-[#EBDCCB] text-xs text-[#4A2511] space-y-1">
            <p className="font-semibold flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-[#E89611]" />
              <span>Local Demo Mode Active</span>
            </p>
            <p className="text-[#7A543E]">
              Email: <code className="font-semibold text-[#2D1508]">admin@pawflect.com</code> ·
              Password: <code className="font-semibold text-[#2D1508]">pawflect2026</code>
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#4A2511] mb-1.5">Admin Email</label>
            <input
              id="admin-email-input"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-[#FAF3E8] border border-[#E2D2BF] text-sm focus:outline-none focus:border-[#E89611]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A2511] mb-1.5">Password</label>
            <input
              id="admin-password-input"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-[#FAF3E8] border border-[#E2D2BF] text-sm focus:outline-none focus:border-[#E89611]"
            />
          </div>

          {error && (
            <p className="text-xs text-red-600 font-medium bg-red-50 px-3.5 py-2 rounded-xl border border-red-200">
              {error}
            </p>
          )}

          <button
            id="admin-login-submit"
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-[#4A2511] text-[#FFF9F0] font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#E89611] transition-colors shadow-md cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            <span>{loading ? 'Signing in...' : 'Sign In to Dashboard'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </motion.div>
    </div>
  );
};
