'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import {
  Camera,
  ShoppingBag,
  MapPin,
  Settings,
  LogOut,
  ChevronRight,
  User,
  Check,
  ArrowLeft,
  X,
  LogIn
} from 'lucide-react';
import CustomerShell from '@/components/customer/CustomerShell';
import { useAuthStore, useLocationStore, useOrderStore } from '@/lib/store';
import LocationModal from '@/components/customer/LocationModal';
import CustomerAuthModal from '@/components/customer/CustomerAuthModal';

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200',
  'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200',
];

export default function ProfilePage() {
  const { currentUser, isAuthenticated, logout, updateProfile } = useAuthStore();
  const { addresses } = useLocationStore();
  const { orders } = useOrderStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [smsUpdatesEnabled, setSmsUpdatesEnabled] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Orders count
  const userOrdersCount = currentUser
    ? orders.filter((o) => o.customerId === currentUser.id).length
    : orders.length;

  // Handle avatar upload from device
  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateProfile({ avatarUrl: reader.result });
        showToast('Profile picture updated successfully!');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <CustomerShell>
      <div
        className="flex-1 flex flex-col bg-[#121418]"
        style={{ fontFamily: '"Times New Roman", Times, serif' }}
      >
        {/* Minimal Top Header */}
        <div className="px-4 py-3 border-b border-[#2D313E] flex items-center justify-between bg-[#121418]">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-[13px] text-[#9CA3AF] hover:text-[#F3F4F6] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 stroke-[1.5]" />
            <span>Home</span>
          </Link>
          <h1 className="text-[16px] font-bold text-[#F3F4F6]">Profile & Account</h1>
          <div className="w-10" />
        </div>

        {/* Main Content */}
        <div className="px-4 py-6 space-y-6 pb-28">
          {/* ========================================================= */}
          {/* TOP SECTION: AVATAR & BASIC CONTACT INFO                  */}
          {/* ========================================================= */}
          <div className="flex flex-col items-center text-center space-y-3">
            {/* Avatar with Camera Button */}
            <div className="relative group">
              <div className="w-20 h-20 rounded-full overflow-hidden border border-[#2D313E] bg-[#1C1F26] shadow-md flex items-center justify-center">
                {currentUser?.avatarUrl ? (
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.fullName || 'User Avatar'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-9 h-9 text-[#9CA3AF] stroke-[1.5]" />
                )}
              </div>

              {/* Change Picture Trigger */}
              {isAuthenticated && currentUser ? (
                <>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    title="Change Profile Picture"
                    className="absolute bottom-0 right-0 p-1.5 rounded-full bg-[#E53E3E] text-white shadow-md hover:bg-[#C53030] active:scale-95 transition-all border-2 border-[#121418]"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarFile}
                    className="hidden"
                  />
                </>
              ) : null}
            </div>

            {/* User Contact Info */}
            {isAuthenticated && currentUser ? (
              <div className="space-y-1">
                <h2 className="text-[18px] font-bold text-[#F3F4F6]">
                  {currentUser.fullName}
                </h2>
                <div className="flex flex-col items-center gap-0.5 text-[13px] text-[#9CA3AF]">
                  {currentUser.phone && (
                    <span className="font-mono">{currentUser.phone}</span>
                  )}
                  <span>{currentUser.email}</span>
                </div>

                {/* Avatar Preset Options */}
                <div className="pt-2 flex items-center justify-center gap-2">
                  <span className="text-[11px] text-[#9CA3AF]">Presets:</span>
                  {PRESET_AVATARS.slice(0, 4).map((av, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        updateProfile({ avatarUrl: av });
                        showToast('Avatar updated!');
                      }}
                      className="w-5 h-5 rounded-full overflow-hidden border border-[#2D313E] hover:scale-110 transition-transform"
                    >
                      <img src={av} alt="preset" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <h2 className="text-[18px] font-bold text-[#F3F4F6]">Welcome, Guest</h2>
                <p className="text-[13px] leading-[1.5] text-[#9CA3AF] max-w-xs">
                  Sign in to view your orders, saved addresses, and manage your account.
                </p>
                <button
                  type="button"
                  onClick={() => setIsAuthModalOpen(true)}
                  className="mt-2 px-5 py-2.5 rounded-[12px] bg-[#E53E3E] hover:bg-[#C53030] text-[#F3F4F6] font-semibold text-[13px] transition-all active:scale-95 flex items-center gap-1.5 mx-auto"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Sign In or Register
                </button>
              </div>
            )}
          </div>

          {/* ========================================================= */}
          {/* MINIMAL OPTIONS / LIST (Uniform 16px padding & 12px radius) */}
          {/* ========================================================= */}
          <div className="rounded-[12px] bg-[#1C1F26] border border-[#2D313E] divide-y divide-[#2D313E] overflow-hidden text-[13px]">
            {/* 1. Order History / Past Deliveries */}
            <Link
              href="/orders"
              className="w-full p-4 flex items-center justify-between hover:bg-[#121418]/50 transition-colors"
            >
              <div className="flex items-center gap-3 text-[#F3F4F6]">
                <div className="p-2 rounded-[8px] bg-[#121418] border border-[#2D313E] text-[#9CA3AF]">
                  <ShoppingBag className="w-4 h-4 stroke-[1.5]" />
                </div>
                <div className="text-left">
                  <span className="font-semibold block text-[#F3F4F6]">Order History / Past Deliveries</span>
                  <span className="text-[12px] text-[#9CA3AF]">View past orders and live tracking</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-[#9CA3AF]">
                <span className="text-[12px] font-mono font-bold">
                  {userOrdersCount}
                </span>
                <ChevronRight className="w-4 h-4 stroke-[1.5]" />
              </div>
            </Link>

            {/* 2. Saved Addresses */}
            <button
              type="button"
              onClick={() => setIsLocationModalOpen(true)}
              className="w-full p-4 flex items-center justify-between hover:bg-[#121418]/50 transition-colors text-left"
            >
              <div className="flex items-center gap-3 text-[#F3F4F6]">
                <div className="p-2 rounded-[8px] bg-[#121418] border border-[#2D313E] text-[#9CA3AF]">
                  <MapPin className="w-4 h-4 stroke-[1.5]" />
                </div>
                <div className="text-left">
                  <span className="font-semibold block text-[#F3F4F6]">Saved Addresses</span>
                  <span className="text-[12px] text-[#9CA3AF]">Manage home, work & other addresses</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-[#9CA3AF]">
                <span className="text-[12px] font-mono font-bold">
                  {addresses.length}
                </span>
                <ChevronRight className="w-4 h-4 stroke-[1.5]" />
              </div>
            </button>

            {/* 3. Settings / Preferences */}
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="w-full p-4 flex items-center justify-between hover:bg-[#121418]/50 transition-colors text-left"
            >
              <div className="flex items-center gap-3 text-[#F3F4F6]">
                <div className="p-2 rounded-[8px] bg-[#121418] border border-[#2D313E] text-[#9CA3AF]">
                  <Settings className="w-4 h-4 stroke-[1.5]" />
                </div>
                <div className="text-left">
                  <span className="font-semibold block text-[#F3F4F6]">Settings / Preferences</span>
                  <span className="text-[12px] text-[#9CA3AF]">Notifications and app preferences</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 stroke-[1.5] text-[#9CA3AF]" />
            </button>

            {/* 4. Log out / Sign out */}
            {isAuthenticated && currentUser ? (
              <button
                type="button"
                onClick={() => {
                  logout();
                  showToast('You have been logged out.');
                }}
                className="w-full p-4 flex items-center justify-between hover:bg-[#121418]/50 transition-colors text-left group"
              >
                <div className="flex items-center gap-3 text-[#E53E3E]">
                  <div className="p-2 rounded-[8px] bg-[#E53E3E]/10 border border-[#E53E3E]/30 text-[#E53E3E]">
                    <LogOut className="w-4 h-4 stroke-[1.5]" />
                  </div>
                  <div className="text-left">
                    <span className="font-semibold block">Log out / Sign out</span>
                    <span className="text-[12px] text-[#9CA3AF]">Securely sign out of this device</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 stroke-[1.5] text-[#9CA3AF] group-hover:text-[#E53E3E] transition-colors" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Settings Modal */}
        {isSettingsOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="w-full max-w-xs rounded-[12px] bg-[#121418] border border-[#2D313E] p-5 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-bold text-[#F3F4F6]">App Settings</h3>
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(false)}
                  className="p-1 rounded-full text-[#9CA3AF] hover:text-[#F3F4F6]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-[13px]">
                <div className="flex items-center justify-between py-1">
                  <div>
                    <p className="font-semibold text-[#F3F4F6]">Order Status Alerts</p>
                    <p className="text-[11px] text-[#9CA3AF]">Push notifications for live delivery</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notificationsEnabled}
                    onChange={(e) => setNotificationsEnabled(e.target.checked)}
                    className="rounded accent-[#E53E3E] w-4 h-4 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between py-1">
                  <div>
                    <p className="font-semibold text-[#F3F4F6]">SMS Notifications</p>
                    <p className="text-[11px] text-[#9CA3AF]">Driver arrival text messages</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={smsUpdatesEnabled}
                    onChange={(e) => setSmsUpdatesEnabled(e.target.checked)}
                    className="rounded accent-[#E53E3E] w-4 h-4 cursor-pointer"
                  />
                </div>

                <div className="pt-2 border-t border-[#2D313E] flex items-center justify-between text-[11px] text-[#9CA3AF]">
                  <span>App Version</span>
                  <span className="font-mono text-[#F3F4F6]">v2.5.0</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsSettingsOpen(false);
                  showToast('Settings saved.');
                }}
                className="w-full py-2.5 rounded-[10px] bg-[#E53E3E] text-white font-semibold text-[13px]"
              >
                Done
              </button>
            </div>
          </div>
        )}

        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#1C1F26] border border-[#2D313E] text-[13px] text-[#F3F4F6] font-semibold shadow-xl flex items-center gap-1.5 animate-in fade-in">
            <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[2.5]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Address Management Modal */}
        <LocationModal
          isOpen={isLocationModalOpen}
          onClose={() => setIsLocationModalOpen(false)}
        />

        {/* Auth Modal for Guests */}
        <CustomerAuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
        />
      </div>
    </CustomerShell>
  );
}