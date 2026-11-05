'use client';

import React from 'react';
import UnifiedZomatoAuthView from '@/components/auth/UnifiedZomatoAuthView';

export default function RegisterPage() {
  return (
    <div className="w-full min-h-screen bg-[#0D0D12] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-[420px]">
        <UnifiedZomatoAuthView
          initialScreen="register"
          initialRole="CUSTOMER"
        />
      </div>
    </div>
  );
}