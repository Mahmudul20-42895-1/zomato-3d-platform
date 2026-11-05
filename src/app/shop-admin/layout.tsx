'use client';

import React from 'react';
import ShopSidebar from '@/components/shop/ShopSidebar';
import ShopHeader from '@/components/shop/ShopHeader';
import ShopAuthGate from '@/components/shop/ShopAuthGate';
import { useAuthStore } from '@/lib/store';

export default function ShopAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { currentUser, isAuthenticated } = useAuthStore();

  // Strict Shop Owner Authentication Barrier
  if (!isAuthenticated || !currentUser || currentUser.role !== 'SHOP_OWNER') {
    return <ShopAuthGate />;
  }

  return (
    <div className="w-full min-h-screen bg-[#07090D] flex">
      {/* 260px Left Sidebar */}
      <ShopSidebar />

      {/* Main Content Area (Desktop First 1280px-1920px) */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#0B0D13]">
        <ShopHeader />
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}
