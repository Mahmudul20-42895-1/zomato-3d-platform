'use client';

import React from 'react';
import UnifiedZomatoAuthView from '@/components/auth/UnifiedZomatoAuthView';

export default function DriverAuthGate() {
  return (
    <div className="w-full min-h-[580px] flex flex-col justify-center items-center p-3">
      <div className="w-full max-w-[420px]">
        <UnifiedZomatoAuthView
          initialRole="DELIVERY_PARTNER"
          initialScreen="login"
        />
      </div>
    </div>
  );
}