'use client';

import React, { useState } from 'react';
import { Search, Shield, Bell, AlertTriangle, Power, LogOut } from 'lucide-react';
import { useAuthStore } from '@/lib/store';

export default function AdminHeader() {
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const { currentUser, logout } = useAuthStore();

  return (
    <header className="sticky top-0 z-30 h-16 w-full bg-[#0A0C12]/90 backdrop-blur-xl border-b border-purple-500/20 px-6 flex items-center justify-between">
      {/* Search Input */}
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Search stores, couriers, orders, customer emails..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#141824] border border-white/10 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-purple-500"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Maintenance Mode Toggle */}
        <button
          onClick={() => {
            const next = !maintenanceMode;
            setMaintenanceMode(next);
            alert(next ? '⚠️ Maintenance Mode ENABLED for customer apps.' : '✓ Maintenance Mode DISABLED. Platforms live.');
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
            maintenanceMode
              ? 'bg-red-500/20 text-red-400 border-red-500/40 animate-pulse'
              : 'bg-white/5 text-neutral-400 border-white/10 hover:text-white'
          }`}
        >
          <Power className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">
            {maintenanceMode ? 'Maintenance ACTIVE' : 'Maintenance: Off'}
          </span>
        </button>

        {/* Global Commission Take-Rate Pill */}
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/10 text-purple-300 border border-purple-500/20 text-xs font-bold">
          <span>Platform Take: 15.0%</span>
        </div>

        {/* Super Admin Avatar & Logout */}
        <div className="flex items-center gap-2 pl-2 border-l border-white/10">
          <div className="w-9 h-9 rounded-xl overflow-hidden border border-purple-500/40">
            <img
              src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150'}
              alt={currentUser?.fullName || 'Super Admin'}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="hidden lg:block text-left">
            <span className="text-xs font-bold text-white block">{currentUser?.fullName}</span>
            <span className="text-[10px] text-purple-400 font-mono">
              ID: {currentUser?.adminId || 'SUPER_ADMIN'}
            </span>
          </div>
          <button
            onClick={() => logout()}
            title="Log Out of Super Admin Console"
            className="p-2 rounded-xl text-neutral-400 hover:text-red-400 hover:bg-red-500/10 transition-colors ml-1"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
