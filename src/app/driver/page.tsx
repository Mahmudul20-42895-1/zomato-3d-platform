'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bike,
  Power,
  DollarSign,
  TrendingUp,
  Star,
  MapPin,
  Clock,
  Compass,
  ChevronRight,
  Sparkles,
  Bell
} from 'lucide-react';
import DriverShell from '@/components/driver/DriverShell';
import IncomingOrderModal from '@/components/driver/IncomingOrderModal';
import { MOCK_DELIVERY_PARTNER, MOCK_ACTIVE_ORDER } from '@/lib/mock-data';
import { useOrderStore } from '@/lib/store';
import { Order } from '@/types';

export default function DriverDashboardPage() {
  const router = useRouter();
  const { activeOrder, updateOrderStatus } = useOrderStore();

  const [isOnline, setIsOnline] = useState(true);
  const [partner, setPartner] = useState(MOCK_DELIVERY_PARTNER);
  const [incomingOrder, setIncomingOrder] = useState<Order | null>(null);

  const handleToggleOnline = () => {
    setIsOnline(!isOnline);
    setPartner((prev) => ({ ...prev, isOnline: !isOnline }));
  };

  const handleSimulateIncomingRequest = () => {
    setIncomingOrder(activeOrder || MOCK_ACTIVE_ORDER);
  };

  const handleAcceptOrder = (order: Order) => {
    updateOrderStatus(order.id, 'DRIVER_ACCEPTED');
    setIncomingOrder(null);
    router.push('/driver/active');
  };

  return (
    <DriverShell>
      {/* Top Driver Header */}
      <header className="p-4 border-b border-amber-500/20 bg-[#0E121B] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl overflow-hidden border border-amber-500/40 shadow-md">
            <img src={partner.avatarUrl} alt={partner.fullName} className="w-full h-full object-cover" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white">{partner.fullName}</h1>
            <p className="text-[11px] text-amber-400 font-medium">{partner.vehicleType} ({partner.vehicleNumber})</p>
          </div>
        </div>

        {/* Online / Offline Toggle Button */}
        <button
          onClick={handleToggleOnline}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-2xl text-xs font-black transition-all ${
            isOnline
              ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/40 ring-2 ring-emerald-500/20'
              : 'bg-neutral-800 text-neutral-400 border border-neutral-700'
          }`}
        >
          <Power className="w-3.5 h-3.5 stroke-[3]" />
          <span>{isOnline ? 'ONLINE' : 'OFFLINE'}</span>
        </button>
      </header>

      <div className="p-4 space-y-4 pb-24">
        {/* Earnings & Quick Stats Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 rounded-3xl bg-gradient-to-br from-[#1C2232] to-[#121622] border border-amber-500/20 space-y-1 shadow-lg">
            <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">
              Today's Payout
            </span>
            <div className="text-2xl font-black text-white">
              ${partner.todayEarnings.toFixed(2)}
            </div>
            <p className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> +18% vs yesterday
            </p>
          </div>

          <div className="p-4 rounded-3xl bg-gradient-to-br from-[#1C2232] to-[#121622] border border-amber-500/20 space-y-1 shadow-lg">
            <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">
              Completed Trips
            </span>
            <div className="text-2xl font-black text-white">
              {partner.todayDeliveries}
            </div>
            <p className="text-[11px] text-neutral-400 flex items-center gap-1">
              <Star className="w-3 h-3 text-amber-400 fill-current" />
              {partner.rating} Driver Rating
            </p>
          </div>
        </div>

        {/* Active In-Transit Trip Banner (if ongoing) */}
        {activeOrder && activeOrder.status !== 'DELIVERED' && activeOrder.status !== 'CANCELLED' && (
          <div className="p-4 rounded-3xl bg-gradient-to-r from-amber-600/30 via-orange-600/30 to-red-600/30 border border-amber-500/50 space-y-3 shadow-xl animate-pulse-subtle">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-400 text-black">
                Active Order in Progress
              </span>
              <span className="text-xs font-mono font-bold text-white">
                #{activeOrder.orderNumber}
              </span>
            </div>

            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white">{activeOrder.shopName}</h3>
              <p className="text-xs text-neutral-300">Deliver to: {activeOrder.deliveryAddress.area}</p>
            </div>

            <Link
              href="/driver/active"
              className="w-full py-2.5 px-4 rounded-2xl bg-amber-500 hover:bg-amber-600 text-black font-black text-xs flex items-center justify-center gap-2 shadow-lg transition-all"
            >
              <span>Open Navigation & Verify OTP</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* Live Radar Scanner / Searching Mode */}
        {isOnline ? (
          <div className="p-6 rounded-3xl bg-[#141823] border border-amber-500/20 text-center space-y-4 shadow-xl relative overflow-hidden">
            {/* Radar Pulsing Rings */}
            <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-2 border-amber-500/20 animate-ping" />
              <div className="absolute -inset-4 rounded-full border border-amber-500/10 animate-pulse" />
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-2xl">
                <Compass className="w-8 h-8 animate-spin-slow stroke-[2]" />
              </div>
            </div>

            <div className="space-y-1">
              <h2 className="text-base font-extrabold text-white">Scanning for Nearby Deliveries</h2>
              <p className="text-xs text-neutral-400 max-w-[260px] mx-auto">
                You are in a High Demand Zone (Soho & Greenwich Village). Average wait: &lt; 2 mins.
              </p>
            </div>

            {/* Test Simulation Button */}
            <button
              onClick={handleSimulateIncomingRequest}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-white/5 hover:bg-white/10 text-amber-300 border border-amber-500/30 text-xs font-bold transition-all active:scale-95"
            >
              <Bell className="w-3.5 h-3.5" />
              Simulate Incoming Delivery Request
            </button>
          </div>
        ) : (
          <div className="p-8 rounded-3xl bg-[#141823] border border-white/5 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto text-2xl text-neutral-500">
              💤
            </div>
            <h2 className="text-base font-bold text-white">You are Currently Offline</h2>
            <p className="text-xs text-neutral-400">
              Toggle your status to ONLINE above to start receiving instant delivery orders.
            </p>
          </div>
        )}
      </div>

      {/* Incoming Order Modal */}
      <IncomingOrderModal
        order={incomingOrder}
        isOpen={!!incomingOrder}
        onAccept={handleAcceptOrder}
        onDecline={() => setIncomingOrder(null)}
      />
    </DriverShell>
  );
}
