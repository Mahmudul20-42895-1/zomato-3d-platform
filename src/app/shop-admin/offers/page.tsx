'use client';

import React, { useState } from 'react';
import { Tag, Plus, Trash2, Calendar, CheckCircle2, Percent } from 'lucide-react';
import { Coupon } from '@/types';

export default function ShopAdminOffersPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([
    {
      id: 'c1',
      code: 'THEORY20',
      description: '20% off all handcrafted brioche burgers',
      discountPercent: 20,
      minOrderAmount: 25.00,
      shopId: 'shop_1',
      expiresAt: '2027-12-31T23:59:59Z',
      isActive: true,
      usageCount: 148,
    },
    {
      id: 'c2',
      code: 'TRUFFLE5',
      description: '$5.00 flat discount on truffle feast specials',
      fixedDiscountAmount: 5.00,
      minOrderAmount: 30.00,
      shopId: 'shop_1',
      expiresAt: '2027-06-30T23:59:59Z',
      isActive: true,
      usageCount: 89,
    },
  ]);

  const [code, setCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState('15');
  const [minOrder, setMinOrder] = useState('20.00');

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code) return;

    const newCoupon: Coupon = {
      id: 'c_' + Date.now(),
      code: code.trim().toUpperCase(),
      description: `${discountPercent}% off gourmet orders over $${minOrder}`,
      discountPercent: parseFloat(discountPercent),
      minOrderAmount: parseFloat(minOrder),
      shopId: 'shop_1',
      expiresAt: new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString(),
      isActive: true,
      usageCount: 0,
    };

    setCoupons([...coupons, newCoupon]);
    setCode('');
  };

  const handleDelete = (id: string) => {
    setCoupons(coupons.filter((c) => c.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="pb-2 border-b border-white/5">
        <h1 className="text-xl font-extrabold text-white">Discounts, Coupons & Promotions</h1>
        <p className="text-xs text-neutral-400">
          Create promotional vouchers to attract new diners and drive repeat orders.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create Coupon Form */}
        <div className="p-5 rounded-3xl bg-[#141823] border border-white/5 space-y-4 shadow-xl h-fit">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Tag className="w-4 h-4 text-emerald-400" />
            <span>Create Promotional Code</span>
          </div>

          <form onSubmit={handleCreateCoupon} className="space-y-3 text-xs">
            <div>
              <label className="text-neutral-400 block mb-1">Coupon Promo Code</label>
              <input
                required
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. FLASH30, WEEKEND"
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white font-mono font-bold uppercase focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-neutral-400 block mb-1">Discount %</label>
                <input
                  required
                  type="number"
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-neutral-400 block mb-1">Min Order ($)</label>
                <input
                  required
                  type="number"
                  value={minOrder}
                  onChange={(e) => setMinOrder(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-lg mt-2"
            >
              Launch Promotion
            </button>
          </form>
        </div>

        {/* Active Coupons List */}
        <div className="lg:col-span-2 space-y-3">
          <h2 className="text-xs font-black uppercase tracking-wider text-neutral-400">
            Active Restaurant Promotions ({coupons.length})
          </h2>

          <div className="space-y-3">
            {coupons.map((coupon) => (
              <div
                key={coupon.id}
                className="p-4 rounded-3xl bg-[#141823] border border-white/5 flex items-center justify-between gap-4 shadow-lg text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-black text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-xl border border-emerald-500/30">
                      {coupon.code}
                    </span>
                    <span className="text-[10px] text-neutral-400">
                      Used {coupon.usageCount} times
                    </span>
                  </div>
                  <p className="text-neutral-300">{coupon.description}</p>
                  <p className="text-[10px] text-neutral-500">
                    Min order: ${coupon.minOrderAmount?.toFixed(2)} • Expires:{' '}
                    {new Date(coupon.expiresAt).toLocaleDateString()}
                  </p>
                </div>

                <button
                  onClick={() => handleDelete(coupon.id)}
                  className="p-2 rounded-xl text-neutral-400 hover:text-red-400 hover:bg-white/5"
                  title="Remove Coupon"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
