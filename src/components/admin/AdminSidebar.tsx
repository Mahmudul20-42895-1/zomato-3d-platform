'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ShieldAlert,
  BarChart3,
  Store,
  Bike,
  Users,
  ShoppingBag,
  Palette,
  FileCheck2,
  Lock,
  Menu,
  X,
  Activity
} from 'lucide-react';

export default function AdminSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const adminNav = [
    { label: 'Platform Overview', href: '/super-admin', icon: BarChart3 },
    { label: 'Shop Approvals', href: '/super-admin/shops', icon: Store, badge: '2 Pending' },
    { label: 'Driver KYC & Fleets', href: '/super-admin/drivers', icon: Bike, badge: '1 New' },
    { label: 'User Directory & Roles', href: '/super-admin/users', icon: Users },
    { label: 'Global Orders & Disputes', href: '/super-admin/orders', icon: ShoppingBag },
    { label: 'CMS & Website Content', href: '/super-admin/cms', icon: Palette },
    { label: 'Security & Audit Logs', href: '/super-admin/audit', icon: Lock },
  ];

  return (
    <>
      {/* Mobile Drawer Button */}
      <div className="lg:hidden fixed bottom-4 right-4 z-50">
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-3.5 rounded-2xl bg-purple-600 text-white shadow-2xl flex items-center justify-center"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-72 bg-[#0A0C12] border-r border-purple-500/20 flex flex-col justify-between p-4 transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center gap-3 pb-4 border-b border-white/10">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-purple-600/30">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white tracking-wider">SUPER ADMIN</h2>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-mono text-neutral-400">Governance Console</span>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {adminNav.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-purple-600 text-white font-bold shadow-lg shadow-purple-600/30'
                      : 'text-neutral-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[9px] font-bold border border-amber-500/30">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* System Health Telemetry Card */}
        <div className="p-3.5 rounded-2xl bg-[#121520] border border-white/5 space-y-2 text-xs">
          <div className="flex items-center justify-between text-neutral-400">
            <span className="flex items-center gap-1.5 font-bold text-white text-[11px]">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              Database Health
            </span>
            <span className="text-emerald-400 font-mono text-[10px]">99.98%</span>
          </div>
          <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
            <div className="bg-emerald-400 h-full w-[99%]" />
          </div>
          <div className="flex justify-between text-[10px] text-neutral-400">
            <span>Latency: 14ms</span>
            <span>PostgreSQL 16</span>
          </div>
        </div>
      </aside>
    </>
  );
}
