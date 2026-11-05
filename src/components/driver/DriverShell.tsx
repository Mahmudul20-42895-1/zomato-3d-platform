'use client';

import React from 'react';
import DriverBottomNav from './DriverBottomNav';
import DriverAuthGate from './DriverAuthGate';
import { useAuthStore } from '@/lib/store';

interface DriverShellProps {
  children: React.ReactNode;
  hideNav?: boolean;
}

export default function DriverShell({ children, hideNav = false }: DriverShellProps) {
  const { currentUser, isAuthenticated } = useAuthStore();

  const isCourierAuthorized = isAuthenticated && currentUser?.role === 'DELIVERY_PARTNER';

  return (
    <div className="w-full flex-1 flex justify-center bg-[#07090D] min-h-screen">
      {/* Mobile-first centered frame container: 360px-430px */}
      <div className="w-full max-w-[430px] min-h-screen bg-[#0B0E17] border-x border-amber-500/20 shadow-2xl relative flex flex-col pb-20">
        <div className="flex-1 flex flex-col">
          {!isCourierAuthorized ? <DriverAuthGate /> : children}
        </div>
        {isCourierAuthorized && !hideNav && <DriverBottomNav />}
      </div>
    </div>
  );
}
