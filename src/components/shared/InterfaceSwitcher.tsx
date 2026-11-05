'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Smartphone, Bike, Store, ShieldAlert, Sparkles, RefreshCw } from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import { UserRole } from '@/types';

export default function InterfaceSwitcher() {
  const pathname = usePathname();
  const { currentUser, setRole } = useAuthStore();

  const interfaces: {
    name: string;
    href: string;
    icon: any;
    role: UserRole;
    type: 'MOBILE-FIRST' | 'DESKTOP-FIRST';
    color: string;
  }[] = [
    {
      name: 'Customer App',
      href: '/',
      icon: Smartphone,
      role: 'CUSTOMER',
      type: 'MOBILE-FIRST',
      color: 'from-rose-500 to-zomato-600',
    },
    {
      name: 'Delivery Partner',
      href: '/driver',
      icon: Bike,
      role: 'DELIVERY_PARTNER',
      type: 'MOBILE-FIRST',
      color: 'from-amber-500 to-orange-600',
    },
    {
      name: 'Shop Owner',
      href: '/shop-admin',
      icon: Store,
      role: 'SHOP_OWNER',
      type: 'DESKTOP-FIRST',
      color: 'from-emerald-500 to-teal-600',
    },
    {
      name: 'Super Admin',
      href: '/super-admin',
      icon: ShieldAlert,
      role: 'SUPER_ADMIN',
      type: 'DESKTOP-FIRST',
      color: 'from-purple-600 to-indigo-700',
    },
  ];

  const currentActive = interfaces.find((item) =>
    item.href === '/' ? pathname === '/' || pathname.startsWith('/shop/') || pathname.startsWith('/cart') || pathname.startsWith('/tracking') || pathname.startsWith('/orders') || pathname.startsWith('/explore') || pathname.startsWith('/profile') || pathname.startsWith('/checkout')
    : pathname.startsWith(item.href)
  ) || interfaces[0];

  return (
    <aside aria-label="Interface Switcher" className="w-full bg-[#08090D] border-b border-brand-border/60 px-3 py-2 text-xs flex flex-wrap items-center justify-between gap-3 shadow-2xl relative z-50">
      {/* Brand & Active Interface Badge */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 font-black text-white text-sm tracking-wider">
          <span className="w-2.5 h-2.5 rounded-full bg-zomato-500 animate-pulse" />
          <span className="bg-gradient-to-r from-red-500 via-orange-400 to-yellow-400 bg-clip-text text-transparent">
            ZOMATO 3D
          </span>
          <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-white/10 text-neutral-300">
            v2.0
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-white/10 text-neutral-400">
          <span>Active Interface:</span>
          <span className="font-semibold text-white px-2 py-0.5 rounded bg-brand-surface border border-white/10 flex items-center gap-1.5">
            <currentActive.icon className="w-3.5 h-3.5 text-zomato-400" />
            {currentActive.name}
            <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold ${
              currentActive.type === 'MOBILE-FIRST' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
            }`}>
              {currentActive.type}
            </span>
          </span>
        </div>
      </div>

      {/* Interface Navigation Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 scrollbar-none">
        {interfaces.map((item) => {
          const isActive =
            item.href === '/'
              ? pathname === '/' || pathname.startsWith('/shop/') || pathname.startsWith('/cart') || pathname.startsWith('/tracking') || pathname.startsWith('/orders') || pathname.startsWith('/explore') || pathname.startsWith('/profile') || pathname.startsWith('/checkout')
              : pathname.startsWith(item.href);

          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setRole(item.role)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-medium transition-all duration-200 whitespace-nowrap ${
                isActive
                  ? `bg-gradient-to-r ${item.color} text-white shadow-lg shadow-black/40 font-semibold scale-105`
                  : 'text-neutral-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </div>

      {/* User Context & Role Pill */}
      <div className="hidden md:flex items-center gap-2">
        <div className="flex items-center gap-1.5 text-neutral-400">
          <span className="text-[11px]">Logged as:</span>
          <span className="text-white font-medium truncate max-w-[120px]">{currentUser?.fullName || 'Guest'}</span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zomato-500/20 text-zomato-400 border border-zomato-500/30">
            {currentUser?.role || 'GUEST'}
          </span>
        </div>
      </div>
    </aside>
  );
}
