'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, ShoppingCart, Bell, ChevronDown, AlignLeft } from 'lucide-react';
import { useAuthStore, useCartStore, useLocationStore } from '@/lib/store';
import LocationModal from './LocationModal';
import SideDrawer from './SideDrawer';

interface CustomerHeaderProps {
  onSearchChange?: (term: string) => void;
}

export default function CustomerHeader({ onSearchChange }: CustomerHeaderProps) {
  const { isAuthenticated } = useAuthStore();
  const { items } = useCartStore();
  const { selectedAddress } = useLocationStore();
  const [locationOpen, setLocationOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => { setHydrated(true); }, []);

  const cartCount = hydrated ? items.length : 0;
  const area = selectedAddress?.area || 'Tribeca';
  const city = selectedAddress?.city || 'New York';

  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-[#0D0D12]/95 backdrop-blur-xl border-b border-white/[0.06] px-4 pt-3.5 pb-3 space-y-2.5">
        {/* Top Row: Hamburger | Location Pill | Cart + Bell */}
        <div className="flex items-center justify-between gap-2">

          {/* Left: Hamburger — opens SideDrawer */}
          <button
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg text-neutral-300 hover:text-white hover:bg-white/[0.06] active:scale-90 transition-all"
          >
            {/* Three-bar hamburger icon with red accent on top bar */}
            <span className="flex flex-col gap-[4px]">
              <span className="block w-4 h-[1.5px] rounded-full bg-[#B91C1C]" />
              <span className="block w-4 h-[1.5px] rounded-full bg-neutral-300" />
              <span className="block w-2.5 h-[1.5px] rounded-full bg-neutral-400" />
            </span>
          </button>

          {/* Center: Location Pill */}
          <button
            onClick={() => setLocationOpen(true)}
            className="flex-1 flex items-center justify-center gap-1 min-w-0"
            aria-label="Change delivery location"
          >
            <div className="text-left min-w-0">
              <p className="text-[10px] font-semibold text-white leading-tight truncate max-w-[140px]">
                {area}
              </p>
              <p className="text-[10px] text-neutral-400 leading-tight truncate max-w-[140px]">
                {city}
              </p>
            </div>
            <ChevronDown className="w-3 h-3 text-neutral-400 flex-shrink-0 stroke-[2]" />
          </button>

          {/* Right: Cart + Bell */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <Link
              href="/cart"
              className="relative w-8 h-8 flex items-center justify-center rounded-lg text-neutral-300 hover:text-white hover:bg-white/[0.06] transition-colors active:scale-90"
              aria-label="Cart"
            >
              <ShoppingCart className="w-4 h-4 stroke-[1.5]" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-[14px] px-[3px] rounded-full bg-[#B91C1C] text-white text-[9px] font-bold flex items-center justify-center leading-none">
                  {cartCount}
                </span>
              )}
            </Link>

            <button
              aria-label="Notifications"
              className="w-8 h-8 flex items-center justify-center rounded-lg text-neutral-300 hover:text-white hover:bg-white/[0.06] transition-colors active:scale-90"
            >
              <Bell className="w-4 h-4 stroke-[1.5]" />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400 stroke-[1.5]" />
          <input
            type="text"
            placeholder="Search for shops & restaurants"
            onChange={(e) => onSearchChange?.(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/[0.05] border border-white/[0.08] text-[11px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/20 focus:bg-white/[0.07] transition-all"
          />
        </div>
      </header>

      {/* Modals */}
      <LocationModal isOpen={locationOpen} onClose={() => setLocationOpen(false)} />
      <SideDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
