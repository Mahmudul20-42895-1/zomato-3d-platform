'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Navigation,
  Phone,
  Store,
  MapPin,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Bike,
  AlertCircle
} from 'lucide-react';
import DriverShell from '@/components/driver/DriverShell';
import { useOrderStore } from '@/lib/store';
import confetti from 'canvas-confetti';

export default function DriverActiveTripPage() {
  const router = useRouter();
  const { activeOrder, updateOrderStatus, verifyDeliveryOtp } = useOrderStore();

  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState(false);
  const [completedSuccess, setCompletedSuccess] = useState(false);

  if (!activeOrder) {
    return (
      <DriverShell>
        <div className="p-8 text-center space-y-4">
          <p className="text-sm text-neutral-400">No active delivery in progress.</p>
          <Link
            href="/driver"
            className="inline-block px-4 py-2 rounded-xl bg-amber-500 text-black text-xs font-bold"
          >
            Go to Radar
          </Link>
        </div>
      </DriverShell>
    );
  }

  // Delivery Step State
  // Step 1: Arrive at Shop -> Step 2: Food Picked Up -> Step 3: On The Way -> Step 4: Arrived at Customer -> Step 5: Verify OTP & Complete
  const isAtShop = activeOrder.status === 'DRIVER_ACCEPTED' || activeOrder.status === 'DRIVER_ASSIGNED';
  const isPickedUp = activeOrder.status === 'PICKED_UP';
  const isOnTheWay = activeOrder.status === 'ON_THE_WAY' || isPickedUp;
  const isDelivered = activeOrder.status === 'DELIVERED';

  const handleConfirmPickup = () => {
    updateOrderStatus(activeOrder.id, 'ON_THE_WAY');
  };

  const handleVerifyOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const success = verifyDeliveryOtp(activeOrder.id, otpInput);
    if (success) {
      setCompletedSuccess(true);
      try {
        confetti({ particleCount: 100, spread: 70 });
      } catch {}
      setTimeout(() => {
        router.push('/driver');
      }, 2000);
    } else {
      setOtpError(true);
    }
  };

  return (
    <DriverShell hideNav>
      {/* Top Header */}
      <div className="p-4 border-b border-amber-500/20 bg-[#0E121B] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/driver')}
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-sm font-bold text-white">Active Delivery Mission</h1>
            <p className="text-[11px] text-amber-400 font-mono">#{activeOrder.orderNumber}</p>
          </div>
        </div>

        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
          {activeOrder.status.replace(/_/g, ' ')}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-32">
        {/* Full-bleed GPS Navigation Card */}
        <div className="relative rounded-3xl overflow-hidden bg-[#0F141E] border border-amber-500/30 shadow-2xl h-52 flex flex-col justify-between p-4">
          <div className="absolute inset-0 bg-[radial-gradient(#F59E0B_1px,transparent_1px)] [background-size:20px_20px] opacity-20" />

          <div className="relative z-10 flex items-center justify-between">
            <div className="px-3 py-1 rounded-full bg-black/80 backdrop-blur-md text-[11px] font-bold text-white border border-white/10 flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
              <span>Turn Right onto Hudson St in 300m</span>
            </div>
            <span className="text-xs font-black text-amber-400 bg-amber-500/20 px-2.5 py-1 rounded-full">
              GPS Active
            </span>
          </div>

          {/* Map waypoint info */}
          <div className="relative z-10 p-3 rounded-2xl bg-black/70 backdrop-blur-md border border-white/10 flex items-center justify-between text-xs">
            <div>
              <span className="text-[10px] text-neutral-400 block">Next Destination</span>
              <span className="font-bold text-white">
                {isAtShop ? activeOrder.shopName : activeOrder.deliveryAddress.area}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-neutral-400 block">Trip Distance</span>
              <span className="font-bold text-amber-400">1.4 km remaining</span>
            </div>
          </div>
        </div>

        {/* Step 1: Restaurant Pickup Information */}
        <div className={`p-4 rounded-3xl border transition-all ${
          isAtShop ? 'bg-[#151924] border-amber-500/60 shadow-lg' : 'bg-black/20 border-white/5 opacity-70'
        }`}>
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-2xl bg-amber-500/20 text-amber-400 mt-0.5">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-neutral-400 font-bold uppercase block">Step 1: Restaurant Pickup</span>
                <h3 className="text-sm font-bold text-white">{activeOrder.shopName}</h3>
                <p className="text-xs text-neutral-400">{activeOrder.shopAddress}</p>
                <p className="text-[11px] text-emerald-400 font-semibold mt-1">
                  Food Order Packed & Sealed
                </p>
              </div>
            </div>

            <a
              href={`tel:${activeOrder.shopPhone}`}
              className="p-2.5 rounded-2xl bg-white/5 text-neutral-300 hover:text-white"
            >
              <Phone className="w-4 h-4" />
            </a>
          </div>

          {isAtShop && (
            <button
              onClick={handleConfirmPickup}
              className="w-full mt-3 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-black font-black text-xs shadow-lg transition-all flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              Confirm Food Picked Up from Kitchen
            </button>
          )}
        </div>

        {/* Step 2: Customer Dropoff & OTP Verification */}
        <div className={`p-4 rounded-3xl border transition-all ${
          isOnTheWay ? 'bg-[#151924] border-emerald-500/60 shadow-xl' : 'bg-black/20 border-white/5 opacity-70'
        }`}>
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-2xl bg-emerald-500/20 text-emerald-400 mt-0.5">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-neutral-400 font-bold uppercase block">Step 2: Customer Hand-off</span>
                <h3 className="text-sm font-bold text-white">{activeOrder.customerName}</h3>
                <p className="text-xs text-neutral-400">{activeOrder.deliveryAddress.completeAddress}</p>
                {activeOrder.deliveryAddress.deliveryInstructions && (
                  <p className="text-[11px] text-amber-300/80 italic mt-1">
                    Note: {activeOrder.deliveryAddress.deliveryInstructions}
                  </p>
                )}
              </div>
            </div>

            <a
              href={`tel:${activeOrder.customerPhone}`}
              className="p-2.5 rounded-2xl bg-white/5 text-neutral-300 hover:text-white"
            >
              <Phone className="w-4 h-4" />
            </a>
          </div>

          {/* OTP Verification Form */}
          {isOnTheWay && (
            <form onSubmit={handleVerifyOtpSubmit} className="mt-4 pt-3 border-t border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Enter Customer 4-Digit OTP
                </span>
                <span className="text-[10px] text-neutral-400">Ask diner for code</span>
              </div>

              <div className="flex gap-2">
                <input
                  required
                  type="text"
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => {
                    setOtpInput(e.target.value);
                    setOtpError(false);
                  }}
                  placeholder="e.g. 7482"
                  className="flex-1 px-4 py-2.5 rounded-2xl bg-black/40 border border-white/15 text-center text-lg font-mono font-black text-amber-400 tracking-widest focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-lg transition-all"
                >
                  Verify
                </button>
              </div>

              {otpError && (
                <p className="text-[11px] text-red-400 font-medium">
                  Invalid OTP. Please verify with the customer. (Hint: {activeOrder.deliveryOtp})
                </p>
              )}

              {completedSuccess && (
                <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-bold text-center">
                  🎉 OTP Verified! Delivery marked complete. Payout credited!
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </DriverShell>
  );
}
