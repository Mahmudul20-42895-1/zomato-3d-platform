'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Radar, Bike, DollarSign, History, User } from 'lucide-react';

export default function DriverBottomNav() {
  const pathname = usePathname();

  const navItems = [
    { label: 'Radar', href: '/driver', icon: Radar },
    { label: 'Deliveries', href: '/driver/active', icon: Bike },
    { label: 'Earnings', href: '/driver/earnings', icon: DollarSign },
    { label: 'History', href: '/driver/history', icon: History },
    { label: 'Profile', href: '/driver/profile', icon: User },
  ];

  return (
    <nav aria-label="Driver Navigation" className="fixed bottom-0 left-0 right-0 z-40 max-w-[430px] mx-auto bg-[#0A0D14]/95 backdrop-blur-xl border-t border-amber-500/20 px-3 py-2 flex items-center justify-around shadow-2xl pb-safe">
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        const Icon = item.icon;

        return (
          <Link
            key={item.label}
            href={item.href}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all duration-200 relative ${
              isActive
                ? 'text-amber-400 scale-110 font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} />
            <span className="text-[10px] mt-1 tracking-tight">{item.label}</span>
            {isActive && (
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 absolute -bottom-0.5" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
