'use client';

import React, { useState } from 'react';
import {
  Lock,
  ShieldCheck,
  AlertTriangle,
  Activity,
  Database,
  Server,
  RefreshCw,
  Search,
  CheckCircle2
} from 'lucide-react';
import { AuditLog } from '@/types';

export default function SuperAdminAuditPage() {
  const [logs] = useState<AuditLog[]>([
    {
      id: 'log_01',
      actorName: 'Elena Rostova (Super Admin)',
      actorRole: 'SUPER_ADMIN',
      action: 'APPROVE_SHOP_KYC',
      target: 'The Burger Theory & Co.',
      details: 'Health inspection certification approved; store status elevated to APPROVED.',
      timestamp: '2026-11-01 02:45:10 UTC',
      ipAddress: '198.51.100.42',
    },
    {
      id: 'log_02',
      actorName: 'Security Automated Sentinel',
      actorRole: 'SUPER_ADMIN',
      action: 'RATE_LIMIT_FIREWALL_BLOCK',
      target: 'API /api/orders/checkout',
      details: 'Blocked 45 burst requests from unauthenticated IP address 203.0.113.19.',
      timestamp: '2026-11-01 02:18:04 UTC',
      ipAddress: '203.0.113.19',
    },
    {
      id: 'log_03',
      actorName: 'Alex Rivera (Courier)',
      actorRole: 'DELIVERY_PARTNER',
      action: 'DELIVERY_OTP_VERIFIED',
      target: 'Order #ZM-2026-9041',
      details: 'Verified 4-digit drop-off OTP with customer Sophia Martinez; status updated to DELIVERED.',
      timestamp: '2026-11-01 01:50:33 UTC',
      ipAddress: '172.56.21.80',
    },
    {
      id: 'log_04',
      actorName: 'Chef Marcus Vance',
      actorRole: 'SHOP_OWNER',
      action: 'MENU_PRICE_ADJUSTED',
      target: 'Dish #food_1 (Cyber Truffle Burger)',
      details: 'Sale price set to $15.99; 4K video showcase enabled.',
      timestamp: '2026-11-01 00:35:12 UTC',
      ipAddress: '104.28.19.12',
    },
    {
      id: 'log_05',
      actorName: 'System Database Automation',
      actorRole: 'SUPER_ADMIN',
      action: 'POSTGRES_HOURLY_SNAPSHOT',
      target: 'Supabase Cloud Cluster',
      details: 'Point-in-time recovery backup created successfully; WAL archives verified.',
      timestamp: '2026-11-01 00:00:00 UTC',
      ipAddress: '127.0.0.1',
    },
  ]);

  const [filterQuery, setFilterQuery] = useState('');

  const filtered = logs.filter(
    (l) =>
      l.action.toLowerCase().includes(filterQuery.toLowerCase()) ||
      l.actorName.toLowerCase().includes(filterQuery.toLowerCase()) ||
      l.details.toLowerCase().includes(filterQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="pb-2 border-b border-white/5">
        <h1 className="text-xl font-extrabold text-white">Security Telemetry & System Audit Trail</h1>
        <p className="text-xs text-neutral-400">
          Cryptographically logged administrative mutations, authorization failures, and database snapshot health.
        </p>
      </div>

      {/* Telemetry Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-3xl bg-[#121622] border border-white/5 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-neutral-400 text-xs">
            <span>Database Replication</span>
            <Database className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-black text-white">Primary + 2 Replicas</div>
          <p className="text-[10px] text-emerald-400 font-medium">Synced • 0ms lag</p>
        </div>

        <div className="p-4 rounded-3xl bg-[#121622] border border-white/5 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-neutral-400 text-xs">
            <span>SSL / TLS Security</span>
            <Lock className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-xl font-black text-white">TLS 1.3 Strict</div>
          <p className="text-[10px] text-purple-300 font-medium">HSTS Active • 2048-bit RSA</p>
        </div>

        <div className="p-4 rounded-3xl bg-[#121622] border border-white/5 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-neutral-400 text-xs">
            <span>Threat Detection</span>
            <ShieldCheck className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-xl font-black text-white">Zero Critical CVEs</div>
          <p className="text-[10px] text-neutral-400">Next scheduled scan in 4h</p>
        </div>
      </div>

      {/* Filter */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
        <input
          type="text"
          value={filterQuery}
          onChange={(e) => setFilterQuery(e.target.value)}
          placeholder="Filter audit logs by keyword or action..."
          className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#121622] border border-white/10 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-purple-500"
        />
      </div>

      {/* Audit Log Stream Cards */}
      <div className="rounded-3xl bg-[#121622] border border-white/5 overflow-hidden shadow-xl p-4 space-y-3">
        {filtered.map((log) => (
          <div
            key={log.id}
            className="p-3.5 rounded-2xl bg-black/30 border border-white/5 space-y-2 text-xs font-mono"
          >
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="font-bold text-purple-300 px-2 py-0.5 rounded bg-purple-500/20 text-[11px]">
                {log.action}
              </span>
              <span className="text-[10px] text-neutral-500">{log.timestamp}</span>
            </div>

            <p className="text-white font-sans text-xs">{log.details}</p>

            <div className="flex items-center justify-between pt-1 border-t border-white/5 text-[10px] text-neutral-400 font-sans">
              <span>Actor: {log.actorName}</span>
              <span className="font-mono">IP: {log.ipAddress}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
