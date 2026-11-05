'use client';

import React, { useState } from 'react';
import {
  ShoppingBag,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Bike,
  Store
} from 'lucide-react';
import { useOrderStore } from '@/lib/store';
import { Order } from '@/types';

export default function SuperAdminOrdersPage() {
  const { orders, updateOrderStatus } = useOrderStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [refundNotice, setRefundNotice] = useState<string | null>(null);

  const handleForceRefund = (order: Order) => {
    if (confirm(`Authorize immediate manual refund of $${order.totalAmount.toFixed(2)} to customer?`)) {
      updateOrderStatus(order.id, 'CANCELLED', 'Refund authorized by Super Admin dispute resolution');
      setRefundNotice(`✓ Refund of $${order.totalAmount.toFixed(2)} credited back to ${order.customerName}`);
      setTimeout(() => setRefundNotice(null), 3000);
    }
  };

  const filtered = orders.filter(
    (o) =>
      o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.shopName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div>
          <h1 className="text-xl font-extrabold text-white">Global Order Center & Dispute Resolution</h1>
          <p className="text-xs text-neutral-400">
            Monitor real-time transactions, mediate diner-kitchen delivery disputes, and execute authorized reversals.
          </p>
        </div>

        {refundNotice && (
          <span className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 font-bold text-xs border border-emerald-500/30">
            {refundNotice}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by order ID, customer name, or merchant..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#121622] border border-white/10 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-purple-500"
          />
        </div>

        <span className="text-xs font-bold text-neutral-400">
          {filtered.length} Orders Loaded
        </span>
      </div>

      <div className="rounded-3xl bg-[#121622] border border-white/5 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-black/30 border-b border-white/5 text-[10px] uppercase font-black tracking-wider text-neutral-400">
              <tr>
                <th className="p-4">Order ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Restaurant</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Dispute Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-neutral-300">
              {filtered.map((order) => (
                <tr key={order.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 font-mono font-bold text-white">
                    #{order.orderNumber}
                  </td>

                  <td className="p-4">
                    <span className="font-bold text-white block">{order.customerName}</span>
                    <span className="text-[10px] text-neutral-400">{order.customerPhone}</span>
                  </td>

                  <td className="p-4">
                    <span className="font-bold text-white block">{order.shopName}</span>
                    <span className="text-[10px] text-neutral-400">{order.deliveryAddress.area}</span>
                  </td>

                  <td className="p-4">
                    <span className="font-black text-white font-mono">
                      ${order.totalAmount.toFixed(2)}
                    </span>
                    <span className="text-[10px] text-neutral-400 block">
                      Paid via {order.paymentMethod}
                    </span>
                  </td>

                  <td className="p-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                        order.status === 'DELIVERED'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : order.status === 'CANCELLED'
                          ? 'bg-red-500/20 text-red-400'
                          : 'bg-amber-500/20 text-amber-300 animate-pulse'
                      }`}
                    >
                      {order.status.replace(/_/g, ' ')}
                    </span>
                  </td>

                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {order.status !== 'CANCELLED' ? (
                        <button
                          onClick={() => handleForceRefund(order)}
                          className="px-3 py-1.5 rounded-xl bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white font-bold text-xs transition-all flex items-center gap-1"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Issue Refund
                        </button>
                      ) : (
                        <span className="text-[11px] text-neutral-500 font-semibold">
                          Refund Settled
                        </span>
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
