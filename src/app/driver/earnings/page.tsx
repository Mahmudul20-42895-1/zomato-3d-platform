'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  DollarSign,
  TrendingUp,
  Calendar,
  CreditCard,
  ArrowUpRight,
  Download,
  CheckCircle2
} from 'lucide-react';
import DriverShell from '@/components/driver/DriverShell';
import { MOCK_DELIVERY_PARTNER } from '@/lib/mock-data';

export default function DriverEarningsPage() {
  const [partner] = useState(MOCK_DELIVERY_PARTNER);
  const [payoutRequested, setPayoutRequested] = useState(false);

  return (
    <DriverShell>
      {/* Header */}
      <div className="p-4 border-b border-amber-500/20 bg-[#0E121B] flex items-center justify-between">
        <div>
          <h1 className="text-sm font-bold text-white">Earnings & Payouts</h1>
          <p className="text-[11px] text-neutral-400">Direct bank deposit every Tuesday</p>
        </div>
        <button
          onClick={() => alert('Downloading PDF tax summary...')}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300"
        >
          <Download className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 space-y-4 pb-24">
        {/* Main Available Payout Card */}
        <div className="p-5 rounded-3xl bg-gradient-to-br from-amber-600/40 via-orange-600/30 to-red-600/30 border border-amber-500/40 space-y-3 shadow-xl">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] text-amber-300 font-bold uppercase tracking-wider block">
                Available Wallet Balance
              </span>
              <div className="text-3xl font-black text-white mt-0.5">
                ${partner.todayEarnings.toFixed(2)}
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
              Ready for Payout
            </span>
          </div>

          <p className="text-[11px] text-neutral-300">
            Earnings include base delivery pay + distance allowance + 100% customer tips.
          </p>

          <button
            onClick={() => setPayoutRequested(true)}
            disabled={payoutRequested}
            className="w-full py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-black font-black text-xs shadow-lg transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            {payoutRequested ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Payout Requested to Chase Bank (...8492)
              </>
            ) : (
              <>
                <ArrowUpRight className="w-4 h-4" />
                Instant Cashout to Bank
              </>
            )}
          </button>
        </div>

        {/* Timeframe Breakdown Grid */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-3 rounded-2xl bg-[#141823] border border-white/5 space-y-1">
            <span className="text-[10px] text-neutral-400 block font-bold">Today</span>
            <span className="text-sm font-black text-white">${partner.todayEarnings.toFixed(2)}</span>
            <span className="text-[9px] text-emerald-400 block">7 Trips</span>
          </div>

          <div className="p-3 rounded-2xl bg-[#141823] border border-white/5 space-y-1">
            <span className="text-[10px] text-neutral-400 block font-bold">This Week</span>
            <span className="text-sm font-black text-white">$540.20</span>
            <span className="text-[9px] text-emerald-400 block">42 Trips</span>
          </div>

          <div className="p-3 rounded-2xl bg-[#141823] border border-white/5 space-y-1">
            <span className="text-[10px] text-neutral-400 block font-bold">All Time</span>
            <span className="text-sm font-black text-white">${partner.totalEarnings.toFixed(0)}</span>
            <span className="text-[9px] text-amber-400 block">{partner.totalDeliveries} Trips</span>
          </div>
        </div>

        {/* Recent Payout Settlements */}
        <div className="p-4 rounded-3xl bg-[#141823] border border-white/5 space-y-3">
          <h3 className="text-xs font-black uppercase tracking-wider text-neutral-400">
            Recent Trip Settlements
          </h3>

          <div className="space-y-2.5">
            {[
              { id: '1', shop: 'The Burger Theory', time: '1:45 PM', amount: 11.20, tip: 3.00 },
              { id: '2', shop: 'Fire & Slice Pizza', time: '12:15 PM', amount: 14.50, tip: 4.50 },
              { id: '3', shop: 'Tokyo Ramen Bar', time: '11:00 AM', amount: 9.80, tip: 2.00 },
            ].map((trip) => (
              <div
                key={trip.id}
                className="p-2.5 rounded-xl bg-black/20 border border-white/5 flex items-center justify-between text-xs"
              >
                <div>
                  <h4 className="font-bold text-white">{trip.shop}</h4>
                  <p className="text-[10px] text-neutral-400">Completed at {trip.time}</p>
                </div>
                <div className="text-right">
                  <span className="font-extrabold text-emerald-400 block">
                    +${trip.amount.toFixed(2)}
                  </span>
                  <span className="text-[10px] text-amber-400 font-semibold">
                    (incl. ${trip.tip.toFixed(2)} tip)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DriverShell>
  );
}
