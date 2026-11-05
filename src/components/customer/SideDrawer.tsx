'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import {
  X,
  Home,
  ShoppingBag,
  MapPin,
  Heart,
  Bell,
  Settings,
  HelpCircle,
  LogOut,
  User,
  ChevronRight,
} from 'lucide-react';
import { useAuthStore } from '@/lib/store';

interface SideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const NAV_ITEMS = [
  { label: 'Home',          href: '/',           icon: Home },
  { label: 'My Orders',     href: '/orders',     icon: ShoppingBag },
  { label: 'Saved Address', href: '/profile',    icon: MapPin },
  { label: 'Favourites',    href: '/profile',    icon: Heart },
  { label: 'Notifications', href: '/profile',    icon: Bell },
  { label: 'Settings',      href: '/profile',    icon: Settings },
  { label: 'Help & Support',href: '/profile',    icon: HelpCircle },
];

export default function SideDrawer({ isOpen, onClose }: SideDrawerProps) {
  const { currentUser, isAuthenticated, logout } = useAuthStore();

  /* lock body scroll while open */
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else         document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  /* close on Escape */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <>
      {/* ── Backdrop ── */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden="true"
      />

      {/* ── Drawer Panel ── */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={`fixed top-0 left-0 h-full w-[72vw] max-w-[280px] z-50 flex flex-col
          bg-[#0D0D12] border-r border-white/[0.07] shadow-2xl
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* ── Header ── */}
        <div className="flex items-center justify-between px-4 pt-5 pb-4 border-b border-white/[0.06]">
          {/* Brand mark */}
          <div className="flex items-center gap-1.5">
            <span className="text-[13px] font-black tracking-widest text-white">ZOMATO</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#B91C1C]" />
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-full text-neutral-400 hover:text-white hover:bg-white/[0.08] transition-colors active:scale-90"
            aria-label="Close menu"
          >
            <X className="w-4 h-4 stroke-[1.5]" />
          </button>
        </div>

        {/* ── User Profile Strip ── */}
        <Link
          href="/profile"
          onClick={onClose}
          className="flex items-center gap-3 px-4 py-3.5 border-b border-white/[0.06] hover:bg-white/[0.04] transition-colors"
        >
          <div className="w-9 h-9 rounded-full bg-[#B91C1C]/20 border border-[#B91C1C]/40 flex items-center justify-center flex-shrink-0">
            {isAuthenticated && currentUser?.avatarUrl ? (
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.fullName}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <User className="w-4 h-4 text-[#B91C1C]" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[12px] font-semibold text-white truncate">
              {isAuthenticated && currentUser ? currentUser.fullName : 'Guest User'}
            </p>
            <p className="text-[10px] text-neutral-500 truncate">
              {isAuthenticated && currentUser ? currentUser.email : 'Sign in to your account'}
            </p>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-500 flex-shrink-0" />
        </Link>

        {/* ── Nav Items ── */}
        <nav className="flex-1 overflow-y-auto py-2">
          {NAV_ITEMS.map(({ label, href, icon: Icon }) => (
            <Link
              key={label}
              href={href}
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-3 text-neutral-300 hover:text-white hover:bg-white/[0.05] transition-colors group"
            >
              <div className="w-7 h-7 rounded-lg bg-white/[0.05] group-hover:bg-[#B91C1C]/15 flex items-center justify-center transition-colors flex-shrink-0">
                <Icon className="w-3.5 h-3.5 stroke-[1.5] group-hover:text-[#B91C1C] transition-colors" />
              </div>
              <span className="text-[11px] font-medium">{label}</span>
            </Link>
          ))}
        </nav>

        {/* ── Footer: Logout / Login ── */}
        <div className="px-4 py-4 border-t border-white/[0.06]">
          {isAuthenticated ? (
            <button
              onClick={() => { logout(); onClose(); }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[#B91C1C] border border-[#B91C1C]/30 hover:bg-[#B91C1C]/10 transition-colors active:scale-95"
            >
              <LogOut className="w-3.5 h-3.5 stroke-[1.5]" />
              <span className="text-[11px] font-semibold">Log out</span>
            </button>
          ) : (
            <Link
              href="/auth/login"
              onClick={onClose}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#B91C1C] text-white hover:bg-[#991B1B] transition-colors active:scale-95"
            >
              <User className="w-3.5 h-3.5 stroke-[1.5]" />
              <span className="text-[11px] font-semibold">Sign In</span>
            </Link>
          )}
          <p className="text-center text-[9px] text-neutral-600 mt-3">v1.0.0 · Zomato Platform</p>
        </div>
      </aside>
    </>
  );
}
