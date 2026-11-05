'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Layers,
  ShoppingBag,
  Tag,
  Star,
  Settings,
  Store,
  Power,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';
import { MOCK_SHOPS } from '@/lib/mock-data';

export default function ShopSidebar() {
  const pathname = usePathname();
  const shop = MOCK_SHOPS[0]; // The Burger Theory & Co.
  const [isOpen, setIsOpen] = useState(shop.isOpen);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Overview', href: '/shop-admin', icon: LayoutDashboard },
    { label: 'Live Orders (Kanban)', href: '/shop-admin/orders', icon: ShoppingBag, badge: 'Live' },
    { label: 'Food Menu & Media', href: '/shop-admin/menu', icon: UtensilsCrossed },
    { label: 'Add-on Groups', href: '/shop-admin/addons', icon: Layers },
    { label: 'Discounts & Offers', href: '/shop-admin/offers', icon: Tag },
    { label: 'Customer Reviews', href: '/shop-admin/reviews', icon: Star },
    { label: 'Store Settings', href: '/shop-admin/settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Drawer Trigger for Tablet/Mobile */}
      <div className="lg:hidden fixed bottom-4 right-4 z-50">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-3.5 rounded-2xl bg-emerald-500 text-white shadow-2xl flex items-center justify-center"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-[#0E121B] border-r border-white/10 flex flex-col justify-between p-4 transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="space-y-6">
          {/* Shop Brand Header */}
          <div className="flex items-center gap-3 pb-4 border-b border-white/10">
            <div className="w-11 h-11 rounded-2xl overflow-hidden border-2 border-emerald-500/40 flex-shrink-0 shadow-md">
              <img src={shop.logoUrl} alt={shop.name} className="w-full h-full object-cover" />
            </div>
            <div className="truncate">
              <h2 className="text-xs font-black text-white truncate">{shop.name}</h2>
              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block">
                Kitchen Portal
              </span>
            </div>
          </div>

          {/* Store Open / Close Status Toggle */}
          <div className="p-3 rounded-2xl bg-black/40 border border-white/5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-400 font-medium">Kitchen State</span>
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                isOpen ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
              }`}>
                {isOpen ? 'ACCEPTING ORDERS' : 'STORE CLOSED'}
              </span>
            </div>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`w-full py-1.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                isOpen
                  ? 'bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 border border-emerald-500/30'
                  : 'bg-red-500/10 text-red-300 hover:bg-red-500/20 border border-red-500/30'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              {isOpen ? 'Close Kitchen' : 'Open Kitchen Now'}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navLinks.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-500/30'
                      : 'text-neutral-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="px-1.5 py-0.2 rounded-md bg-white/20 text-white text-[9px] font-black uppercase">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer info */}
        <div className="p-3 rounded-2xl bg-black/20 border border-white/5 text-[11px] text-neutral-400">
          <div className="flex items-center justify-between">
            <span>Commission Rate</span>
            <span className="font-bold text-white">15.0%</span>
          </div>
          <div className="flex items-center justify-between mt-1">
            <span>Rating</span>
            <span className="text-emerald-400 font-bold">⭐ {shop.rating}</span>
          </div>
        </div>
      </aside>
    </>
  );
}
