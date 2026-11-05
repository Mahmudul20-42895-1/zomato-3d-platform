'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Compass, ShoppingBag, Heart, User, ShoppingCart } from 'lucide-react';
import { useCartStore } from '@/lib/store';

export default function CustomerBottomNav() {
  const pathname = usePathname();
  const { items } = useCartStore();
  const cartItemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const navItems = [
    { label: 'Home', href: '/', icon: Home },
    { label: 'Explore', href: '/explore', icon: Compass },
    { label: 'Orders', href: '/orders', icon: ShoppingBag },
    { label: 'Saved', href: '/explore?tab=favorites', icon: Heart },
    { label: 'Profile', href: '/profile', icon: User },
  ];

  return (
    <div className="fixed bottom-4 left-0 right-0 z-40 px-4 pointer-events-none flex justify-center">
      {/* Floating Island Capsule Bar */}
      <nav
        aria-label="Customer Navigation"
        className="pointer-events-auto w-full max-w-[380px] bg-[#121218]/90 backdrop-blur-2xl border border-white/10 rounded-full py-2 px-3 flex items-center justify-around shadow-2xl shadow-black/60 relative"
      >
        {navItems.map((item) => {
          const isActive =
            item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href.split('?')[0]);
          const Icon = item.icon;

          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 px-3 transition-colors relative ${
                isActive
                  ? 'text-white font-semibold'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'stroke-[2.2]' : 'stroke-[1.5]'}`} />
              <span className="text-[10px] mt-0.5 tracking-tight font-medium">
                {item.label}
              </span>

              {/* Clean solid red indicator dot for active state (No neon glow) */}
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-[#E23744] absolute -bottom-0.5" />
              )}
            </Link>
          );
        })}

        {/* Floating Cart Indicator if cart has items and not on checkout/cart */}
        {cartItemCount > 0 && pathname !== '/cart' && pathname !== '/checkout' && (
          <Link
            href="/cart"
            className="absolute -top-11 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E23744] hover:bg-[#d02936] text-white shadow-xl shadow-[#E23744]/30 border border-white/20 active:scale-95 transition-all text-xs font-bold"
          >
            <ShoppingCart className="w-3.5 h-3.5 stroke-[2]" />
            <span>{cartItemCount}</span>
          </Link>
        )}
      </nav>
    </div>
  );
}
