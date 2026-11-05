'use client';

import React from 'react';
import CustomerBottomNav from './CustomerBottomNav';

interface CustomerShellProps {
  children: React.ReactNode;
  hideNav?: boolean;
}

export default function CustomerShell({ children, hideNav = false }: CustomerShellProps) {
  return (
    <div className="w-full flex-1 flex justify-center bg-[#09090D] min-h-screen">
      {/*
        Phone-frame container.
        KEY: overflow-hidden + relative so the SideDrawer (absolute positioned)
        clips to this container instead of spilling full-viewport.
      */}
      <div
        id="phone-frame"
        className="w-full max-w-[430px] h-screen bg-[#0D0D12] border-x border-white/[0.06] shadow-2xl relative flex flex-col overflow-hidden"
      >
        {/* Scrollable content area */}
        <div className="flex-1 flex flex-col overflow-y-auto overflow-x-hidden">
          {children}
        </div>

        {!hideNav && <CustomerBottomNav />}
      </div>
    </div>
  );
}
