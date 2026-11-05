'use client';

import React, { useState } from 'react';
import {
  Store,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Search,
  Filter,
  Star,
  Percent,
  ExternalLink
} from 'lucide-react';
import { MOCK_SHOPS } from '@/lib/mock-data';
import { Shop, ShopStatus } from '@/types';

export default function SuperAdminShopsPage() {
  const [shops, setShops] = useState<Shop[]>([
    ...MOCK_SHOPS,
    {
      id: 'shop_pending_1',
      ownerId: 'user_shop_new',
      name: 'Tandoori Nights Bistro',
      slug: 'tandoori-nights',
      description: 'Clay-oven charcoal smoked chicken tikka, buttery naan breads & saffron biryanis.',
      logoUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=200',
      bannerUrl: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=1200',
      addressLine: '320 Lexington Avenue',
      city: 'New York',
      area: 'Midtown East',
      latitude: 40.7505,
      longitude: -73.9765,
      phone: '+1 (555) 604-3321',
      status: 'PENDING',
      isOpen: false,
      openingTime: '12:00',
      closingTime: '23:00',
      minimumOrder: 20.00,
      baseDeliveryFee: 3.00,
      deliveryRadiusKm: 8.0,
      commissionRate: 15.0,
      rating: 5.0,
      reviewCount: 0,
      estimatedDeliveryMins: 25,
      tags: ['Indian', 'Curry', 'Biryani', 'Tandoori'],
    },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [editingCommissionId, setEditingCommissionId] = useState<string | null>(null);
  const [commissionVal, setCommissionVal] = useState('15.0');

  const handleUpdateStatus = (shopId: string, newStatus: ShopStatus) => {
    setShops(shops.map((s) => (s.id === shopId ? { ...s, status: newStatus } : s)));
  };

  const handleSaveCommission = (shopId: string) => {
    setShops(
      shops.map((s) =>
        s.id === shopId ? { ...s, commissionRate: parseFloat(commissionVal) } : s
      )
    );
    setEditingCommissionId(null);
  };

  const filtered = shops.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.area.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div>
          <h1 className="text-xl font-extrabold text-white">Merchant Partners & Approval Center</h1>
          <p className="text-xs text-neutral-400">
            Verify restaurant business permits, food hygiene licenses, and adjust individual platform take-rates.
          </p>
        </div>
      </div>

      {/* Search Input */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by restaurant name or neighborhood..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#121622] border border-white/10 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-purple-500"
          />
        </div>

        <span className="text-xs font-bold text-neutral-400">
          {filtered.length} Total Registered
        </span>
      </div>

      {/* Table */}
      <div className="rounded-3xl bg-[#121622] border border-white/5 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-black/30 border-b border-white/5 text-[10px] uppercase font-black tracking-wider text-neutral-400">
              <tr>
                <th className="p-4">Merchant</th>
                <th className="p-4">Location</th>
                <th className="p-4">Commission</th>
                <th className="p-4">Rating</th>
                <th className="p-4">KYC / Approval Status</th>
                <th className="p-4 text-right">Administrative Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-neutral-300">
              {filtered.map((shop) => (
                <tr key={shop.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl overflow-hidden bg-black/40 flex-shrink-0">
                        <img src={shop.logoUrl} alt={shop.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <span className="font-bold text-white block">{shop.name}</span>
                        <span className="text-[10px] text-neutral-400 font-mono">{shop.phone}</span>
                      </div>
                    </div>
                  </td>

                  <td className="p-4">
                    <span className="text-white font-medium block">{shop.area}</span>
                    <span className="text-[10px] text-neutral-400">{shop.city}</span>
                  </td>

                  <td className="p-4">
                    {editingCommissionId === shop.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          step="0.5"
                          value={commissionVal}
                          onChange={(e) => setCommissionVal(e.target.value)}
                          className="w-16 px-2 py-1 rounded bg-black/40 border border-white/20 text-white font-mono text-xs"
                        />
                        <button
                          onClick={() => handleSaveCommission(shop.id)}
                          className="px-2 py-1 rounded bg-purple-600 text-white font-bold text-[10px]"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingCommissionId(shop.id);
                          setCommissionVal(shop.commissionRate.toString());
                        }}
                        className="font-mono font-bold text-purple-300 hover:underline flex items-center gap-1"
                        title="Click to adjust commission"
                      >
                        {shop.commissionRate}% <Percent className="w-3 h-3 text-neutral-500" />
                      </button>
                    )}
                  </td>

                  <td className="p-4">
                    <div className="flex items-center gap-1 text-emerald-400 font-bold">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      {shop.rating} ({shop.reviewCount})
                    </div>
                  </td>

                  <td className="p-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                        shop.status === 'APPROVED'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : shop.status === 'PENDING'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse'
                          : 'bg-red-500/20 text-red-400 border border-red-500/30'
                      }`}
                    >
                      {shop.status}
                    </span>
                  </td>

                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {shop.status === 'PENDING' ? (
                        <>
                          <button
                            onClick={() => handleUpdateStatus(shop.id, 'APPROVED')}
                            className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Approve Store
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(shop.id, 'REJECTED')}
                            className="px-3 py-1.5 rounded-xl bg-red-600/30 hover:bg-red-600 text-red-300 hover:text-white font-bold text-xs transition-all"
                          >
                            Reject
                          </button>
                        </>
                      ) : shop.status === 'APPROVED' ? (
                        <button
                          onClick={() => handleUpdateStatus(shop.id, 'SUSPENDED')}
                          className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-red-500/20 text-neutral-400 hover:text-red-400 text-xs font-semibold transition-all"
                        >
                          Suspend Store
                        </button>
                      ) : (
                        <button
                          onClick={() => handleUpdateStatus(shop.id, 'APPROVED')}
                          className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-400 hover:text-white text-xs font-semibold transition-all"
                        >
                          Re-activate
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
