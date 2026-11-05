'use client';

import React, { useState, useEffect } from 'react';
import {
  Bike,
  Store,
  MapPin,
  Clock,
  DollarSign,
  AlertCircle,
  X,
  Check
} from 'lucide-react';
import { Order } from '@/types';

interface IncomingOrderModalProps {
  order: Order | null;
  isOpen: boolean;
  onAccept: (order: Order) => void;
  onDecline: () => void;
}

export default function IncomingOrderModal({
  order,
  isOpen,
  onAccept,
  onDecline,
}: IncomingOrderModalProps) {
  const [timeLeft, setTimeLeft] = useState(30);

  useEffect(() => {
    if (!isOpen) {
      setTimeLeft(30);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer);
          onDecline();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, onDecline]);

  if (!isOpen || !order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-md p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-[430px] bg-[#121622] border-t sm:border border-amber-500/30 rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl space-y-4">
        {/* Top Header with Pulse & Countdown */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-amber-400 animate-ping" />
            <span className="text-xs font-black uppercase tracking-wider text-amber-300">
              New Delivery Opportunity
            </span>
          </div>

          <div className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 font-mono font-bold text-xs border border-amber-500/30">
            {timeLeft}s to accept
          </div>
        </div>

        {/* Payout & Distance Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-600/30 via-orange-600/30 to-red-600/30 border border-amber-500/40 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-amber-300 font-bold uppercase block">
              Driver Trip Earnings
            </span>
            <span className="text-2xl font-black text-white">
              ${(order.deliveryFee + 4.50).toFixed(2)}
            </span>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-neutral-400 block">Est. Time</span>
            <span className="text-sm font-extrabold text-white">18 mins (4.2 km)</span>
          </div>
        </div>

        {/* Pickup & Drop Details */}
        <div className="space-y-3 p-3.5 rounded-2xl bg-black/30 border border-white/5 text-xs">
          {/* Pickup */}
          <div className="flex items-start gap-3">
            <div className="p-1.5 rounded-xl bg-amber-500/20 text-amber-400 mt-0.5">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-neutral-400 uppercase font-bold block">
                Pickup from Restaurant
              </span>
              <p className="text-sm font-bold text-white">{order.shopName}</p>
              <p className="text-[11px] text-neutral-400">{order.shopAddress}</p>
            </div>
          </div>

          <div className="ml-4 w-0.5 h-4 bg-white/10" />

          {/* Dropoff */}
          <div className="flex items-start gap-3">
            <div className="p-1.5 rounded-xl bg-emerald-500/20 text-emerald-400 mt-0.5">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-neutral-400 uppercase font-bold block">
                Deliver to Customer
              </span>
              <p className="text-sm font-bold text-white">{order.deliveryAddress.area}</p>
              <p className="text-[11px] text-neutral-400 line-clamp-1">
                {order.deliveryAddress.completeAddress}
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons: Accept / Decline */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            onClick={onDecline}
            className="py-3 px-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 font-bold text-xs active:scale-95 transition-all"
          >
            Decline
          </button>

          <button
            onClick={() => onAccept(order)}
            className="py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black text-xs shadow-xl shadow-amber-500/30 hover:opacity-95 active:scale-95 transition-all flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            Accept Order
          </button>
        </div>
      </div>
    </div>
  );
}
