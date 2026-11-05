'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ShieldAlert,
  Lock,
  UserCheck,
  KeyRound,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { useAuthStore } from '@/lib/store';

export default function SuperAdminAuthGate() {
  const { superAdminLogin } = useAuthStore();
  const [adminIdentifier, setAdminIdentifier] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsLoading(true);

    if (!adminIdentifier.trim() || !adminPassword.trim()) {
      setErrorMessage('Please provide both your Super Admin ID/Email and Master Password.');
      setIsLoading(false);
      return;
    }

    const res = superAdminLogin(adminIdentifier, adminPassword);
    setIsLoading(false);

    if (!res.success) {
      setErrorMessage(res.message);
      return;
    }

    setSuccessMessage(`Authorization verified! Welcome, ${res.user?.fullName}. Opening Platform Central Control...`);
  };

  return (
    <div className="w-full min-h-screen bg-[#06080F] flex flex-col justify-center items-center p-4 selection:bg-purple-500 selection:text-white">
      {/* Top Warning Banner */}
      <div className="w-full max-w-md mb-4 flex items-center justify-between p-3 rounded-2xl bg-black/60 border border-purple-500/20 text-xs text-neutral-400">
        <span className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-purple-400 shrink-0" />
          <span>Restricted Super Admin Area. Unauthorized access prohibited.</span>
        </span>
        <Link
          href="/"
          className="text-purple-400 hover:text-purple-300 font-bold flex items-center gap-1 hover:underline ml-2 shrink-0"
        >
          Customer App <ExternalLink className="w-3 h-3" />
        </Link>
      </div>

      <div className="w-full max-w-md rounded-3xl bg-[#0D101C] border border-purple-500/20 shadow-2xl overflow-hidden p-6 sm:p-8 space-y-6">
        {/* Brand & Security Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 shadow-inner">
            <KeyRound className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white tracking-wide">Super Admin Security Gate</h1>
            <p className="text-xs text-neutral-400 mt-1">
              Enter your designated Platform Admin ID and Master Password to authenticate platform control permissions.
            </p>
          </div>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3.5 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Success Alert */}
        {successMessage && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleAdminLogin} className="space-y-4 text-xs">
          <div>
            <label className="text-neutral-300 block mb-1 font-semibold">
              Super Admin ID or Email
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={adminIdentifier}
                onChange={(e) => setAdminIdentifier(e.target.value)}
                placeholder="ADMIN007 or superadmin@zomato3d.com"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white font-mono placeholder-neutral-500 focus:outline-none focus:border-purple-500"
              />
              <UserCheck className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <label className="text-neutral-300 block mb-1 font-semibold">
              Master Admin Password
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white font-mono placeholder-neutral-500 focus:outline-none focus:border-purple-500"
              />
              <Lock className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
            </div>
          </div>

          {/* Quick Demo Pill */}
          <div className="p-3 rounded-2xl bg-purple-950/30 border border-purple-500/20 text-[11px] text-neutral-400 space-y-1">
            <span className="text-purple-300 font-bold block">Master Super Admin Credentials:</span>
            <p className="font-mono text-[10px] text-neutral-300">
              Admin ID: ADMIN007 (or superadmin@zomato3d.com)<br />
              Master Pass: admin123password
            </p>
            <button
              type="button"
              onClick={() => {
                setAdminIdentifier('ADMIN007');
                setAdminPassword('admin123password');
              }}
              className="text-[10px] text-purple-400 hover:underline font-bold"
            >
              Auto-fill Master Admin credentials
            </button>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-xs shadow-lg shadow-purple-600/30 transition-all flex items-center justify-center gap-2"
          >
            {isLoading ? 'Verifying Security Tokens...' : 'Authorize Admin Access'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
