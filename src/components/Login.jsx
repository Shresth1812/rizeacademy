import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { GraduationCap, Lock, Mail, Loader2, Play } from 'lucide-react';

export const Login = () => {
  const { login, isDemoMode } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;

    setAuthLoading(true);
    const result = await login(email, password);
    setAuthLoading(false);
  };

  const handleQuickLogin = async () => {
    setEmail('admin@rizeacademy.com');
    setPassword('admin123');
    setAuthLoading(true);
    await login('admin@rizeacademy.com', 'admin123');
    setAuthLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Decorative Gradients */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-indigo-900/30 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-blue-900/30 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-8 shadow-2xl flex flex-col items-center">
        {/* Logo */}
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 to-blue-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 mb-6">
          <GraduationCap className="w-9 h-9 text-white" />
        </div>

        {/* Title */}
        <h1 className="text-2xl font-bold text-white text-center mb-1">Rize Academy</h1>
        <p className="text-slate-400 text-sm text-center mb-8">Coaching Institute Management System</p>

        {isDemoMode && (
          <div className="w-full bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4 mb-6 text-indigo-200 text-xs leading-relaxed flex flex-col gap-2">
            <span className="font-semibold text-indigo-300 flex items-center gap-1.5">
              <Play className="w-3.5 h-3.5 fill-indigo-300" />
              Demo Mode Active
            </span>
            <span>
              Supabase env keys are not fully configured yet. You can sign in instantly using any email with password <code className="bg-slate-950 px-1.5 py-0.5 rounded text-white font-mono">admin123</code>.
            </span>
            <button
              onClick={handleQuickLogin}
              type="button"
              className="mt-1 py-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 transition-colors text-white font-medium rounded-lg text-center"
            >
              One-Click Admin Login
            </button>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-slate-300 text-xs font-semibold uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-slate-900/60 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-slate-300 text-xs font-semibold uppercase tracking-wider">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-900/60 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={authLoading}
            className="w-full bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600 active:scale-[0.98] transition-all text-white font-semibold py-3 rounded-xl shadow-lg shadow-indigo-500/10 flex items-center justify-center gap-2 mt-2 disabled:opacity-50 disabled:pointer-events-none"
          >
            {authLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
