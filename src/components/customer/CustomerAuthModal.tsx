'use client';

import React from 'react';
import UnifiedZomatoAuthView from '@/components/auth/UnifiedZomatoAuthView';

interface CustomerAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  initialMode?: 'login' | 'register';
  customNotice?: string;
}

export default function CustomerAuthModal({
  isOpen,
  onClose,
  onSuccess,
  initialMode = 'login',
}: CustomerAuthModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-[420px] max-h-[95vh] overflow-y-auto scrollbar-none">
        <UnifiedZomatoAuthView
          initialRole="CUSTOMER"
          initialScreen={initialMode}
          isModal
          onClose={onClose}
          onSuccess={() => {
            onSuccess?.();
            onClose();
          }}
        />
      </div>
    </div>
  );
}