'use client';

import React, { useState } from 'react';
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle,
  Bike,
  Printer,
  ChevronRight,
  AlertCircle,
  User,
  MapPin,
  Sparkles,
  Phone
} from 'lucide-react';
import { useOrderStore } from '@/lib/store';
import { Order, OrderStatus } from '@/types';

export default function ShopAdminOrdersPage() {
  const { orders, updateOrderStatus } = useOrderStore();
  const [rejectingOrderId, setRejectingOrderId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('Kitchen currently at maximum capacity');
  const [activeReceiptModalOrder, setActiveReceiptModalOrder] = useState<Order | null>(null);

  const handleAccept = (orderId: string) => {
    updateOrderStatus(orderId, 'PREPARING');
  };

  const handleMarkReady = (orderId: string) => {
    updateOrderStatus(orderId, 'READY_FOR_PICKUP');
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingOrderId) return;
    updateOrderStatus(rejectingOrderId, 'REJECTED', rejectionReason);
    setRejectingOrderId(null);
  };

  // Filter into Kanban columns
  const incomingOrders = orders.filter((o) => o.status === 'PLACED' || o.status === 'PENDING_ACCEPTANCE');
  const preparingOrders = orders.filter((o) => o.status === 'ACCEPTED' || o.status === 'PREPARING');
  const readyOrders = orders.filter((o) => o.status === 'READY_FOR_PICKUP' || o.status === 'DRIVER_ASSIGNED');
  const completedOrders = orders.filter((o) => o.status === 'PICKED_UP' || o.status === 'ON_THE_WAY' || o.status === 'DELIVERED');

  const printReceipt = (order: Order) => {
    setActiveReceiptModalOrder(order);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div>
          <h1 className="text-xl font-extrabold text-white">Live Kitchen Dispatch Board</h1>
          <p className="text-xs text-neutral-400">
            Real-time multi-stage order lifecycle. Transitions automatically broadcast to customer & rider apps.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            Supabase Realtime Active
          </span>
        </div>
      </div>

      {/* Kanban Board Columns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        {/* ========================================================= */}
        {/* COL 1: INCOMING ORDERS                                     */}
        {/* ========================================================= */}
        <div className="p-4 rounded-3xl bg-[#121622] border border-white/10 space-y-3 min-h-[500px]">
          <div className="flex items-center justify-between pb-2 border-b border-white/5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <h2 className="text-xs font-black uppercase tracking-wider text-white">Incoming Orders</h2>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-white/10 text-xs font-bold text-neutral-300">
              {incomingOrders.length}
            </span>
          </div>

          {incomingOrders.length === 0 ? (
            <div className="py-12 text-center text-xs text-neutral-500">
              No new incoming orders
            </div>
          ) : (
            <div className="space-y-3">
              {incomingOrders.map((order) => (
                <div
                  key={order.id}
                  className="p-4 rounded-2xl bg-[#181D2B] border border-amber-500/40 space-y-3 shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-amber-400">#{order.orderNumber}</span>
                    <span className="text-[10px] text-neutral-400">Just now</span>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-white">{order.customerName}</h4>
                    <p className="text-[11px] text-neutral-400">{order.customerPhone}</p>
                  </div>

                  {/* Items preview */}
                  <div className="space-y-1 text-xs border-y border-white/5 py-2">
                    {order.items.map((i) => (
                      <div key={i.id} className="flex justify-between text-neutral-300">
                        <span>{i.quantity}x {i.foodName}</span>
                        <span>${i.totalPrice.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs font-bold text-white">
                    <span>Order Value</span>
                    <span className="text-emerald-400">${order.totalAmount.toFixed(2)}</span>
                  </div>

                  {/* Action Buttons: Accept / Reject */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      onClick={() => setRejectingOrderId(order.id)}
                      className="py-2 rounded-xl bg-white/5 hover:bg-red-500/20 text-neutral-400 hover:text-red-400 text-xs font-bold border border-white/5 transition-all"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => handleAccept(order.id)}
                      className="py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-md shadow-emerald-500/30 transition-all flex items-center justify-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Accept
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ========================================================= */}
        {/* COL 2: IN KITCHEN (PREPARING)                             */}
        {/* ========================================================= */}
        <div className="p-4 rounded-3xl bg-[#121622] border border-white/10 space-y-3 min-h-[500px]">
          <div className="flex items-center justify-between pb-2 border-b border-white/5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-pulse" />
              <h2 className="text-xs font-black uppercase tracking-wider text-white">In Kitchen (Prep)</h2>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-white/10 text-xs font-bold text-neutral-300">
              {preparingOrders.length}
            </span>
          </div>

          {preparingOrders.length === 0 ? (
            <div className="py-12 text-center text-xs text-neutral-500">
              No orders cooking
            </div>
          ) : (
            <div className="space-y-3">
              {preparingOrders.map((order) => (
                <div
                  key={order.id}
                  className="p-4 rounded-2xl bg-[#181D2B] border border-blue-500/40 space-y-3 shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-blue-400">#{order.orderNumber}</span>
                    <span className="flex items-center gap-1 text-[11px] text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full">
                      <Clock className="w-3 h-3" /> ~14 mins
                    </span>
                  </div>

                  <div className="space-y-1 text-xs border-y border-white/5 py-2">
                    {order.items.map((i) => (
                      <div key={i.id} className="space-y-0.5">
                        <div className="flex justify-between font-bold text-white">
                          <span>{i.quantity}x {i.foodName}</span>
                          <span>${i.totalPrice.toFixed(2)}</span>
                        </div>
                        {i.customizationsSummary.length > 0 && (
                          <p className="text-[10px] text-neutral-400">
                            {i.customizationsSummary.join(', ')}
                          </p>
                        )}
                        {i.removedIngredients.length > 0 && (
                          <p className="text-[10px] text-red-400 line-through">
                            No {i.removedIngredients.join(', ')}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => printReceipt(order)}
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white text-xs flex items-center gap-1"
                      title="Print Kitchen Ticket"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Ticket
                    </button>

                    <button
                      onClick={() => handleMarkReady(order.id)}
                      className="px-4 py-2 rounded-xl bg-blue-500 hover:bg-blue-600 text-white text-xs font-bold shadow-md shadow-blue-500/30 transition-all"
                    >
                      Mark Ready for Pickup
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ========================================================= */}
        {/* COL 3: READY FOR PICKUP                                   */}
        {/* ========================================================= */}
        <div className="p-4 rounded-3xl bg-[#121622] border border-white/10 space-y-3 min-h-[500px]">
          <div className="flex items-center justify-between pb-2 border-b border-white/5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
              <h2 className="text-xs font-black uppercase tracking-wider text-white">Ready for Pickup</h2>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-white/10 text-xs font-bold text-neutral-300">
              {readyOrders.length}
            </span>
          </div>

          {readyOrders.length === 0 ? (
            <div className="py-12 text-center text-xs text-neutral-500">
              No orders waiting
            </div>
          ) : (
            <div className="space-y-3">
              {readyOrders.map((order) => (
                <div
                  key={order.id}
                  className="p-4 rounded-2xl bg-[#181D2B] border border-purple-500/40 space-y-3 shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-purple-400">#{order.orderNumber}</span>
                    <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full">
                      Bagged & Sealed
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-black/30 border border-white/5 text-xs space-y-1">
                    <span className="text-[10px] text-neutral-400 block font-bold">Assigned Courier</span>
                    <div className="flex items-center justify-between">
                      <span className="text-white font-bold">{order.assignedDriverName || 'Dispatching Rider...'}</span>
                      <span className="text-[10px] text-amber-400">ETA 3 mins</span>
                    </div>
                  </div>

                  <button
                    onClick={() => updateOrderStatus(order.id, 'ON_THE_WAY')}
                    className="w-full py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-1.5"
                  >
                    <Bike className="w-3.5 h-3.5" />
                    Hand Over to Courier
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ========================================================= */}
        {/* COL 4: OUT FOR DELIVERY & COMPLETED                       */}
        {/* ========================================================= */}
        <div className="p-4 rounded-3xl bg-[#121622] border border-white/10 space-y-3 min-h-[500px]">
          <div className="flex items-center justify-between pb-2 border-b border-white/5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <h2 className="text-xs font-black uppercase tracking-wider text-white">Out for Delivery</h2>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-white/10 text-xs font-bold text-neutral-300">
              {completedOrders.length}
            </span>
          </div>

          <div className="space-y-3">
            {completedOrders.map((order) => (
              <div
                key={order.id}
                className="p-4 rounded-2xl bg-[#181D2B] border border-emerald-500/20 space-y-2.5 text-xs shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-white">#{order.orderNumber}</span>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                    {order.status === 'DELIVERED' ? '✓ Delivered' : '🛵 On Way'}
                  </span>
                </div>

                <div className="text-neutral-400 text-[11px]">
                  <span>Customer: {order.customerName}</span>
                  <span className="block mt-0.5">Drop: {order.deliveryAddress.area}</span>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-white/5">
                  <span className="font-black text-white">${order.totalAmount.toFixed(2)}</span>
                  <button
                    onClick={() => printReceipt(order)}
                    className="text-[11px] text-neutral-400 hover:text-white flex items-center gap-1"
                  >
                    <Printer className="w-3 h-3" />
                    Receipt
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Reject Order Reason Modal */}
      {rejectingOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-[#121622] border border-red-500/40 rounded-3xl p-5 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-white">Specify Rejection Reason</h3>
            <form onSubmit={handleConfirmReject} className="space-y-3">
              <textarea
                required
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectingOrderId(null)}
                  className="px-4 py-2 rounded-xl bg-white/5 text-neutral-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
                >
                  Confirm Reject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Receipt Modal */}
      {activeReceiptModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white text-black rounded-3xl p-6 shadow-2xl space-y-4 font-mono text-xs">
            <div className="text-center pb-3 border-b-2 border-dashed border-neutral-300">
              <h2 className="text-base font-black uppercase">THE BURGER THEORY & CO.</h2>
              <p className="text-[11px] text-neutral-600">452 Broadway Avenue, Soho, NY</p>
              <p className="text-[11px] text-neutral-600">Tel: +1 (555) 839-2041</p>
              <div className="mt-2 text-xs font-bold bg-neutral-100 py-1 rounded">
                ORDER #{activeReceiptModalOrder.orderNumber}
              </div>
            </div>

            <div className="space-y-1 text-[11px]">
              <div>Diner: {activeReceiptModalOrder.customerName} ({activeReceiptModalOrder.customerPhone})</div>
              <div>Address: {activeReceiptModalOrder.deliveryAddress.completeAddress}</div>
              <div>Time: {new Date(activeReceiptModalOrder.createdAt).toLocaleTimeString()}</div>
            </div>

            <div className="space-y-1.5 border-t border-b border-dashed border-neutral-300 py-3">
              {activeReceiptModalOrder.items.map((i) => (
                <div key={i.id} className="flex justify-between">
                  <span>{i.quantity}x {i.foodName}</span>
                  <span>${i.totalPrice.toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1 text-right">
              <div>Subtotal: ${activeReceiptModalOrder.subtotal.toFixed(2)}</div>
              <div>Delivery: ${activeReceiptModalOrder.deliveryFee.toFixed(2)}</div>
              <div className="text-sm font-black border-t border-neutral-300 pt-1">
                TOTAL: ${activeReceiptModalOrder.totalAmount.toFixed(2)}
              </div>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-xl bg-black text-white font-bold text-xs"
              >
                Print to Kitchen Printer
              </button>
              <button
                onClick={() => setActiveReceiptModalOrder(null)}
                className="px-4 py-2.5 rounded-xl bg-neutral-200 text-neutral-800 font-bold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
