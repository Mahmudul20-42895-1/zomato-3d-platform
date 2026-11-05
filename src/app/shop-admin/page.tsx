'use client';

import React from 'react';
import Link from 'next/link';
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Clock,
  Star,
  Plus,
  ChevronRight,
  Flame,
  CheckCircle2,
  Sparkles,
  ArrowUpRight
} from 'lucide-react';
import { MOCK_FOODS, MOCK_ACTIVE_ORDER } from '@/lib/mock-data';
import { useOrderStore } from '@/lib/store';

export default function ShopAdminOverviewPage() {
  const { orders } = useOrderStore();

  const kpis = [
    { label: "Today's Net Revenue", value: '$1,842.50', change: '+14.2%', isPositive: true, icon: DollarSign },
    { label: 'Active Kitchen Orders', value: '3 in prep', change: 'Normal queue', isPositive: true, icon: ShoppingBag },
    { label: 'Average Prep Time', value: '16.4 mins', change: '-2.1 mins', isPositive: true, icon: Clock },
    { label: 'Customer Satisfaction', value: '4.9 / 5.0', change: '482 reviews', isPositive: true, icon: Star },
  ];

  return (
    <div className="space-y-6">
      {/* Top Welcome & Quick Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div>
          <h1 className="text-xl font-extrabold text-white">Kitchen Overview & Analytics</h1>
          <p className="text-xs text-neutral-400">Welcome back, Chef Marcus. Kitchen operations are running smoothly.</p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/shop-admin/orders"
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-1.5"
          >
            <ShoppingBag className="w-4 h-4" />
            Open Kanban Board
          </Link>
          <Link
            href="/shop-admin/menu"
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white font-semibold text-xs border border-white/10 transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Add New Dish
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="p-5 rounded-3xl bg-[#141823] border border-white/5 space-y-2 shadow-xl hover:border-emerald-500/30 transition-all"
            >
              <div className="flex items-center justify-between text-neutral-400">
                <span className="text-xs font-semibold">{kpi.label}</span>
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-white">{kpi.value}</div>
              <div className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                {kpi.change}
              </div>
            </div>
          );
        })}
      </div>

      {/* Revenue Performance & Live Orders Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Performance Visual Bar Chart */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-[#141823] border border-white/5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-white">Today's Hourly Order Volume</h2>
              <p className="text-xs text-neutral-400">Peak dining rush hours (Lunch 12-2 PM, Dinner 7-9 PM)</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-bold">
              Peak: 8:00 PM ($420/hr)
            </span>
          </div>

          {/* Graphical Bar visualization */}
          <div className="h-44 w-full flex items-end gap-2 pt-6 pb-2 border-b border-white/5">
            {[
              { time: '11am', val: 35 },
              { time: '12pm', val: 78 },
              { time: '1pm', val: 95 },
              { time: '2pm', val: 60 },
              { time: '3pm', val: 25 },
              { time: '4pm', val: 30 },
              { time: '5pm', val: 55 },
              { time: '6pm', val: 82 },
              { time: '7pm', val: 100 },
              { time: '8pm', val: 92 },
              { time: '9pm', val: 70 },
              { time: '10pm', val: 40 },
            ].map((bar) => (
              <div key={bar.time} className="flex-1 flex flex-col items-center gap-2 group">
                <div className="relative w-full flex items-end justify-center h-32">
                  <div
                    style={{ height: `${bar.val}%` }}
                    className="w-full max-w-[28px] rounded-t-lg bg-gradient-to-t from-emerald-600 to-teal-400 group-hover:from-emerald-500 group-hover:to-teal-300 transition-all relative"
                  >
                    <span className="absolute -top-7 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-black/80 px-1.5 py-0.5 rounded text-[9px] text-white font-mono pointer-events-none transition-opacity">
                      {bar.val}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] text-neutral-400">{bar.time}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-neutral-400 pt-1">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
              Online Orders Fulfilled
            </span>
            <span>Total Orders Today: 58</span>
          </div>
        </div>

        {/* Top 3D Dishes Leaderboard */}
        <div className="p-6 rounded-3xl bg-[#141823] border border-white/5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-white">Top Handcrafted Dishes</h2>
            <Link href="/shop-admin/menu" className="text-xs text-emerald-400 hover:underline">
              View All
            </Link>
          </div>

          <div className="space-y-3">
            {MOCK_FOODS.slice(0, 4).map((food, idx) => (
              <div
                key={food.id}
                className="p-3 rounded-2xl bg-black/20 border border-white/5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold text-neutral-500">#{idx + 1}</span>
                  <div className="w-10 h-10 rounded-xl overflow-hidden bg-black/40 flex-shrink-0">
                    <img src={food.imageUrl} alt={food.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="truncate">
                    <h3 className="text-xs font-bold text-white truncate max-w-[120px]">{food.name}</h3>
                    <p className="text-[10px] text-neutral-400">${food.price.toFixed(2)}</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs font-black text-emerald-400">
                    ${(food.price * (30 - idx * 5)).toFixed(0)}
                  </span>
                  <span className="text-[10px] text-neutral-400 block">{30 - idx * 5} sold</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
