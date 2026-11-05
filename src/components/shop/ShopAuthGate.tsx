'use client';

import React from 'react';
import UnifiedZomatoAuthView from '@/components/auth/UnifiedZomatoAuthView';

export default function ShopAuthGate() {
  return (
    <div className="w-full min-h-screen bg-[#090B0E] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-[420px]">
        <UnifiedZomatoAuthView
          initialRole="SHOP_OWNER"
          initialScreen="login"
        />
      </div>
    </div>
  );
}