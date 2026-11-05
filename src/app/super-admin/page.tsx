'use client';

import React from 'react';
import Link from 'next/link';
import {
  DollarSign,
  Store,
  Bike,
  Users,
  TrendingUp,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Palette,
  ExternalLink
} from 'lucide-react';
import { MOCK_SHOPS, MOCK_ACTIVE_ORDER } from '@/lib/mock-data';

export default function SuperAdminOverviewPage() {
  const globalKpis = [
    { label: 'Platform GMV (Monthly)', value: '$128,490.00', change: '+22.4%', icon: DollarSign, color: 'text-emerald-400' },
    { label: 'Platform Net Commission (15%)', value: '$19,273.50', change: '+$3,400 vs last month', icon: TrendingUp, color: 'text-purple-400' },
    { label: 'Registered Food Merchants', value: '24 Shops', change: '2 Pending Review', icon: Store, color: 'text-amber-400' },
    { label: 'Active Courier Fleet', value: '42 Drivers', change: '1 Pending KYC', icon: Bike, color: 'text-blue-400' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div>
          <h1 className="text-xl font-extrabold text-white">Central Ecosystem Administration</h1>
          <p className="text-xs text-neutral-400">
            Real-time platform governance, financial settlement monitoring, and vendor approvals.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/super-admin/shops"
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-lg shadow-purple-600/30 transition-all flex items-center gap-1.5"
          >
            <Store className="w-4 h-4" />
            Review Pending Stores (2)
          </Link>
          <Link
            href="/super-admin/cms"
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white font-semibold text-xs border border-white/10 transition-all flex items-center gap-1.5"
          >
            <Palette className="w-4 h-4" />
            Edit App Banners
          </Link>
        </div>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {globalKpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="p-5 rounded-3xl bg-[#121622] border border-white/5 space-y-2 shadow-xl hover:border-purple-500/40 transition-all"
            >
              <div className="flex items-center justify-between text-neutral-400">
                <span className="text-xs font-semibold">{kpi.label}</span>
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-white">{kpi.value}</div>
              <div className="text-[11px] text-purple-300 font-medium">{kpi.change}</div>
            </div>
          );
        })}
      </div>

      {/* Financial & Activity Stream Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* GMV Volume Trends */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-[#121622] border border-white/5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-white">Platform Monthly Growth & Take-Rate</h2>
              <p className="text-xs text-neutral-400">Aggregated order values across all 24 restaurants</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-purple-500/15 text-purple-300 text-xs font-bold border border-purple-500/30">
              Q4 Forecast: $180,000 GMV
            </span>
          </div>

          <div className="h-44 w-full flex items-end gap-3 pt-6 pb-2 border-b border-white/5">
            {[
              { month: 'Jun', gmv: 45, comm: 6.7 },
              { month: 'Jul', gmv: 58, comm: 8.7 },
              { month: 'Aug', gmv: 72, comm: 10.8 },
              { month: 'Sep', gmv: 89, comm: 13.3 },
              { month: 'Oct', gmv: 110, comm: 16.5 },
              { month: 'Nov', gmv: 128, comm: 19.2 },
            ].map((col) => (
              <div key={col.month} className="flex-1 flex flex-col items-center gap-2 group">
                <div className="relative w-full flex items-end justify-center h-32 gap-1">
                  <div
                    style={{ height: `${col.gmv}%` }}
                    className="w-full max-w-[20px] rounded-t-md bg-purple-600 group-hover:bg-purple-500 transition-all"
                    title={`GMV: $${col.gmv}k`}
                  />
                  <div
                    style={{ height: `${col.comm * 2}%` }}
                    className="w-full max-w-[12px] rounded-t-md bg-amber-400 group-hover:bg-amber-300 transition-all"
                    title={`Commission: $${col.comm}k`}
                  />
                </div>
                <span className="text-[10px] text-neutral-400">{col.month}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-neutral-400 pt-1">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-purple-600" />
                Gross Merchandise Value (GMV)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-400" />
                Platform Net Cut (15%)
              </span>
            </div>
          </div>
        </div>

        {/* Live Admin Audit Activity Feed */}
        <div className="p-6 rounded-3xl bg-[#121622] border border-white/5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-white">System Security & Activity</h2>
            <Link href="/super-admin/audit" className="text-xs text-purple-400 hover:underline">
              All Logs
            </Link>
          </div>

          <div className="space-y-3">
            {[
              {
                title: 'New Shop Applied for Verification',
                sub: 'Tandoori Nights Bistro submitted health permit',
                time: '12m ago',
                icon: Store,
                color: 'text-amber-400',
              },
              {
                title: 'Driver KYC Documents Uploaded',
                sub: 'Sara Chen uploaded Motorcycle license',
                time: '34m ago',
                icon: Bike,
                color: 'text-blue-400',
              },
              {
                title: 'Dispute Refund Processed',
                sub: 'Refund $27.98 approved for Order #ZM-2026-8790',
                time: '1h ago',
                icon: CheckCircle2,
                color: 'text-emerald-400',
              },
              {
                title: 'Homepage Banner Updated',
                sub: 'CMS Hero updated by Elena Rostova',
                time: '2h ago',
                icon: Palette,
                color: 'text-purple-400',
              },
            ].map((event, idx) => {
              const Icon = event.icon;
              return (
                <div
                  key={idx}
                  className="p-3 rounded-2xl bg-black/20 border border-white/5 flex items-start gap-3 text-xs"
                >
                  <div className={`p-2 rounded-xl bg-white/5 ${event.color} mt-0.5`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white">{event.title}</h4>
                    <p className="text-[11px] text-neutral-400">{event.sub}</p>
                    <span className="text-[10px] text-neutral-500 mt-1 block">{event.time}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
