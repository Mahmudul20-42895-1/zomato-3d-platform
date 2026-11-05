'use client';

import React, { useState } from 'react';
import { Volume2, VolumeX, Bell, Search, RefreshCw, ChefHat, LogOut, Store } from 'lucide-react';
import { useAuthStore, useShopCatalogStore } from '@/lib/store';

export default function ShopHeader() {
  const [audioAlerts, setAudioAlerts] = useState(true);
  const { currentUser, logout } = useAuthStore();
  const { shops, activeShopId, setActiveShopId, toggleShopOpen } = useShopCatalogStore();

  const currentShop =
    shops.find((s) => s.id === activeShopId || (currentUser?.shopSlug && s.slug === currentUser.shopSlug)) ||
    shops[0];

  return (
    <header className="sticky top-0 z-30 h-16 w-full bg-[#0B0D13]/90 backdrop-blur-xl border-b border-white/10 px-6 flex items-center justify-between">
      {/* Left Search / Store Title */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-white">
          <ChefHat className="w-5 h-5 text-emerald-400" />
          <span className="font-extrabold text-sm hidden sm:inline">
            {currentUser?.shopName || 'Merchant Operations Console'}
          </span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Instant 1-Click Store Open / Closed Button */}
        {currentShop && (
          <button
            onClick={() => toggleShopOpen(currentShop.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all shadow-sm ${
              currentShop.isOpen
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 hover:bg-emerald-500/30'
                : 'bg-rose-500/20 text-rose-400 border-rose-500/40 hover:bg-rose-500/30'
            }`}
            title="Click to immediately toggle restaurant Open/Closed for customers"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                currentShop.isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
              }`}
            />
            <span>{currentShop.isOpen ? 'STORE OPEN' : 'STORE CLOSED'}</span>
          </button>
        )}

        {/* Audio Alert Toggle */}
        <button
          onClick={() => setAudioAlerts(!audioAlerts)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
            audioAlerts
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              : 'bg-white/5 text-neutral-400 border-white/5'
          }`}
          title="Toggle audio chime for incoming orders"
        >
          {audioAlerts ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{audioAlerts ? 'Audio Chime ON' : 'Muted'}</span>
        </button>

        {/* Live Orders Counter Badge */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-300 border border-amber-500/30 text-xs font-bold">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
          <span>3 Active Orders</span>
        </div>

        {/* Profile Avatar & Info */}
        <div className="flex items-center gap-2 pl-2 border-l border-white/10">
          <div className="w-9 h-9 rounded-xl overflow-hidden border border-emerald-500/30">
            <img
              src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=150'}
              alt={currentUser?.fullName || 'Shop Owner'}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="hidden md:block text-left">
            <span className="text-xs font-bold text-white block truncate max-w-[120px]">
              {currentUser?.fullName}
            </span>
            <span className="text-[10px] text-emerald-400 font-mono">Shop Owner</span>
          </div>
          <button
            onClick={() => logout()}
            title="Log Out of Merchant Console"
            className="p-2 rounded-xl text-neutral-400 hover:text-red-400 hover:bg-red-500/10 transition-colors ml-1"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
