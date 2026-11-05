'use client';

import React from 'react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import SuperAdminAuthGate from '@/components/admin/SuperAdminAuthGate';
import { useAuthStore } from '@/lib/store';

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { currentUser, isAuthenticated } = useAuthStore();

  // Strict Super Admin Gatekeeper
  if (!isAuthenticated || !currentUser || currentUser.role !== 'SUPER_ADMIN') {
    return <SuperAdminAuthGate />;
  }

  return (
    <div className="w-full min-h-screen bg-[#07090D] flex">
      {/* 280px Enterprise Sidebar */}
      <AdminSidebar />

      {/* Main Admin Console Area (Desktop First 1280px-1920px) */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#0A0C13]">
        <AdminHeader />
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}
