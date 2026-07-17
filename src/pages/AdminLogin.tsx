import { useState } from 'react';
import { Eye, EyeOff, LogIn, ShieldAlert } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { navigate } from '../lib/router';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { AUTHORIZED_ADMIN_EMAILS } from '../lib/auth';

export function AdminLogin() {
  const { session, isAuthorized } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (session && isAuthorized) {
    navigate('#/admin');
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { error: err } = await supabase.auth.signInWithPassword({ email, password });
      if (err) throw err;
      navigate('#/admin');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'An error occurred';
      if (message.includes('Invalid login credentials')) {
        setError('Invalid email or password');
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 relative overflow-hidden">
      {/* Ambient blobs */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-red/20 rounded-full blur-3xl"></div>
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-gray-700/20 rounded-full blur-3xl"></div>
      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <Logo size="lg" />
        </div>

        {/* Card */}
        <div className="bg-white/70 dark:bg-white/5 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden border border-white/40 dark:border-white/10">
          {/* Header */}
          <div className="bg-brand-red px-8 py-6">
            <h1 className="text-white text-2xl font-black">Admin Login</h1>
            <p className="text-gray-300 text-sm mt-1">Nirbhid Vichar Admin Panel</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-8 space-y-5">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
                {error}
              </div>
            )}

            {/* Authorized-only notice */}
            <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-lg px-4 py-3 flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-amber-800 dark:text-amber-300 text-xs font-semibold">
                  Only authorized administrators can log in
                </p>
                <p className="text-amber-600 dark:text-amber-400/70 text-xs mt-0.5">
                  {AUTHORIZED_ADMIN_EMAILS.join(', ')}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full px-4 py-3 rounded-xl bg-white/60 dark:bg-white/5 border border-white/40 dark:border-white/10 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-red focus:border-transparent transition-all placeholder-gray-400"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  minLength={6}
                  className="w-full px-4 py-3 pr-12 rounded-xl bg-white/60 dark:bg-white/5 border border-white/40 dark:border-white/10 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-red focus:border-transparent transition-all placeholder-gray-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700"
                >
                  {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-brand-red text-white rounded-xl font-bold text-base hover:bg-brand-red-dark transition-colors disabled:opacity-60 flex items-center justify-center gap-2 shadow-lg shadow-brand-red/20"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              ) : (
                <><LogIn className="w-5 h-5" /> Login</>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate('#/')}
              className="w-full py-2 text-gray-500 hover:text-gray-700 text-sm transition-colors"
            >
              ← Back to Website
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
