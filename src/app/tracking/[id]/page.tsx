'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  X,
  Phone,
  MessageSquare,
  ShieldCheck,
  Copy,
  Check,
  HelpCircle,
  ShoppingBag,
  Store,
  MapPin,
  ChevronRight,
  RefreshCw,
  Bike,
  Sparkles
} from 'lucide-react';
import CustomerShell from '@/components/customer/CustomerShell';
import { useOrderStore, useShopCatalogStore } from '@/lib/store';
import { OrderStatus } from '@/types';

export default function OrderTrackingPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;

  const { orders, activeOrder, simulateDriverMove, updateOrderStatus } = useOrderStore();
  const [copiedOrderNumber, setCopiedOrderNumber] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [riderNote, setRiderNote] = useState('');
  const [isNoteSaved, setIsNoteSaved] = useState(false);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);

  const order = orders.find((o) => o.id === orderId) || activeOrder;
  const { shops } = useShopCatalogStore();

  const currentShop = order ? shops.find((s) => s.id === order.shopId) : null;
  const restaurantName =
    order?.shopName && order.shopName !== 'Selected Restaurant'
      ? order.shopName
      : (currentShop?.name || 'Fire & Slice Artisanal Pizzeria');

  // Auto-tick simulated driver movement every 6 seconds when in transit
  useEffect(() => {
    if (!order || order.status !== 'ON_THE_WAY') return;
    const interval = setInterval(() => {
      simulateDriverMove();
    }, 6000);
    return () => clearInterval(interval);
  }, [order?.status, simulateDriverMove]);

  if (!order) {
    return (
      <CustomerShell>
        <div className="flex-1 flex flex-col bg-[#0E0E12] items-center justify-center p-8 text-center space-y-4" style={{ fontFamily: "'Manrope', sans-serif" }}>
          <div className="w-16 h-16 rounded-[18px] bg-[#16161D] flex items-center justify-center border border-white/[0.06]">
            <ShoppingBag className="w-7 h-7 text-neutral-400" />
          </div>
          <div className="space-y-1">
            <h2 className="text-[17px] font-bold text-white">Order not found</h2>
            <p className="text-[13px] text-neutral-400 max-w-[240px]">
              We couldn&apos;t find this order in your active orders history.
            </p>
          </div>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-xl bg-white hover:bg-neutral-200 text-black text-[13px] font-semibold transition-all active:scale-95"
          >
            Return to Homepage
          </Link>
        </div>
      </CustomerShell>
    );
  }

  // 4 Main Segment Progress Stages matching modern delivery apps
  const STAGES = [
    { key: 'PLACED', label: 'Order placed' },
    { key: 'PREPARING', label: 'Preparing order' },
    { key: 'ON_THE_WAY', label: 'On the way' },
    { key: 'DELIVERED', label: 'Delivered' },
  ];

  const getStageIndex = (status: OrderStatus) => {
    switch (status) {
      case 'PLACED':
      case 'PENDING_ACCEPTANCE':
        return 0;
      case 'ACCEPTED':
      case 'PREPARING':
      case 'READY_FOR_PICKUP':
        return 1;
      case 'DRIVER_ASSIGNED':
      case 'DRIVER_ACCEPTED':
      case 'PICKED_UP':
      case 'ON_THE_WAY':
      case 'ARRIVED_AT_CUSTOMER':
        return 2;
      case 'DELIVERED':
        return 3;
      default:
        return 1;
    }
  };

  const activeStageIdx = getStageIndex(order.status);

  // Status message title & description
  const getStatusText = () => {
    switch (activeStageIdx) {
      case 0:
        return {
          title: 'Order Confirmed',
          desc: 'Sent to the kitchen, preparing ingredients.',
        };
      case 1:
        return {
          title: 'Preparing your order.',
          desc: 'Your rider will pick it up once it&apos;s ready.',
        };
      case 2:
        return {
          title: 'Your order is on the way!',
          desc: `${order.assignedDriverName || 'Your rider'} is delivering to your address.`,
        };
      case 3:
        return {
          title: 'Order Delivered!',
          desc: 'Enjoy your handcrafted meal. Please rate your experience.',
        };
      default:
        return {
          title: 'Preparing your order.',
          desc: 'Your rider will pick it up once it&apos;s ready.',
        };
    }
  };

  const statusInfo = getStatusText();

  const handleCopyOrderNumber = () => {
    navigator.clipboard?.writeText(order.orderNumber);
    setCopiedOrderNumber(true);
    setTimeout(() => setCopiedOrderNumber(false), 2000);
  };

  return (
    <CustomerShell hideNav>
      <div className="flex-1 flex flex-col bg-[#0E0E12] text-slate-200" style={{ fontFamily: "'Manrope', sans-serif" }}>

        {/* Top Header - Matches Reference Image (X on left, Your order & Restaurant in center, Help on right) */}
        <header className="px-4 pt-4 pb-3 border-b border-white/[0.06] flex items-center justify-between bg-[#0E0E12]">
          <button
            onClick={() => router.push('/')}
            className="w-8 h-8 rounded-full bg-[#16161D] border border-white/[0.06] flex items-center justify-center text-slate-300 hover:text-white transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="text-center">
            <h1 className="font-bold text-white text-[16px] leading-tight">
              Your order
            </h1>
            <p className="text-[#8E8E98] text-[11px] truncate max-w-[210px] leading-tight mt-0.5">
              {restaurantName}
            </p>
          </div>

          <button
            onClick={() => setIsHelpOpen(true)}
            className="text-[13px] font-semibold text-[#E53935] hover:text-red-400 transition-colors"
          >
            Help
          </button>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-20">

          {/* Top ETA & Hero Illustration */}
          <section className="text-center space-y-3 pt-1">
            <div>
              <p className="text-[12px] font-medium text-[#8E8E98]">
                Estimated time of delivery
              </p>
              <h2 className="text-[26px] font-extrabold text-white tracking-tight mt-0.5">
                {order.status === 'DELIVERED' ? 'Arrived' : '20 - 30 min'}
              </h2>
            </div>

            {/* Cute Packaging Graphic Mascot */}
            <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-b from-[#1C1C24] to-[#121217] border border-white/[0.08] shadow-2xl flex items-center justify-center relative overflow-hidden group">
                {/* Decorative glow */}
                <div className="absolute inset-0 bg-[#E53935]/10 rounded-full blur-xl pointer-events-none" />

                {/* Animated Mascot / Delivery Graphic */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-12 h-14 bg-gradient-to-b from-[#E53935] to-[#C62828] rounded-xl shadow-lg flex flex-col items-center justify-center text-white border border-white/20 relative">
                    {/* Receipt tab */}
                    <div className="w-8 h-2 bg-white/30 rounded-t -mt-3 mb-1" />
                    {/* Checkmark badge */}
                    <div className="w-6 h-6 rounded-full bg-white text-[#E53935] flex items-center justify-center shadow-md">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 4-Segmented Progress Bar */}
            <div className="space-y-2 pt-1">
              <div className="flex gap-1.5 px-6">
                {STAGES.map((s, idx) => {
                  const isDone = idx <= activeStageIdx;
                  return (
                    <div
                      key={s.key}
                      className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                        isDone ? 'bg-[#E53935]' : 'bg-white/[0.12]'
                      }`}
                    />
                  );
                })}
              </div>

              {/* Status Message */}
              <div className="space-y-0.5 pt-1">
                <h3 className="text-[14px] font-bold text-white">
                  {statusInfo.title}
                </h3>
                <p className="text-[12px] text-[#8E8E98] max-w-[280px] mx-auto leading-relaxed">
                  {statusInfo.desc}
                </p>
              </div>
            </div>
          </section>

          {/* Action Card 1: Contact your rider */}
          <section className="bg-[#16161D] border border-white/[0.06] rounded-2xl p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#E53935]/15 border border-[#E53935]/30 flex items-center justify-center text-[#E53935] flex-shrink-0">
                <Bike className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h4 className="font-semibold text-white text-[13px] leading-tight truncate">
                  Contact your rider
                </h4>
                <p className="text-[11px] text-[#8E8E98] truncate leading-tight mt-0.5">
                  {riderNote ? `Note: "${riderNote}"` : (order.assignedDriverName ? `${order.assignedDriverName} (${order.assignedDriverVehicle || 'Motorcycle'})` : 'Add delivery instructions')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0 pl-2">
              {order.assignedDriverPhone && (
                <a
                  href={`tel:${order.assignedDriverPhone}`}
                  className="w-8 h-8 rounded-full bg-white/[0.05] hover:bg-white/10 text-slate-200 flex items-center justify-center transition-colors"
                  title="Call rider"
                >
                  <Phone className="w-4 h-4" />
                </a>
              )}
              <button
                type="button"
                onClick={() => setIsNoteModalOpen(true)}
                className="w-8 h-8 rounded-full bg-white/[0.05] hover:bg-white/10 text-[#E53935] flex items-center justify-center transition-colors"
                title="Message rider"
              >
                <MessageSquare className="w-4 h-4" />
              </button>
            </div>
          </section>

          {/* Order Details Section (Exact match to reference layout) */}
          <section className="bg-[#16161D] border border-white/[0.06] rounded-2xl p-4 space-y-3">
            <h3 className="font-bold text-white text-[14px]">
              Order details
            </h3>

            <div className="space-y-2 text-[13px]">
              {/* Order Number Row */}
              <div className="flex items-center justify-between">
                <span className="text-[#8E8E98]">Your order number</span>
                <button
                  type="button"
                  onClick={handleCopyOrderNumber}
                  className="flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-md bg-[#0D0D12] border border-white/[0.08] text-slate-200 hover:border-white/20 transition-all"
                >
                  <span>{order.orderNumber}</span>
                  {copiedOrderNumber ? (
                    <Check className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <Copy className="w-3 h-3 text-[#8E8E98]" />
                  )}
                </button>
              </div>

              {/* Order From Row */}
              <div className="flex items-center justify-between">
                <span className="text-[#8E8E98]">Your order from</span>
                <span className="font-semibold text-[#E53935] text-[13px] truncate max-w-[200px]">
                  {restaurantName}
                </span>
              </div>

              {/* Delivery Address Row */}
              <div className="flex items-start justify-between gap-2 pt-1 border-t border-white/[0.04]">
                <span className="text-[#8E8E98]">Delivery address</span>
                <span className="text-slate-200 text-right text-[12px] truncate max-w-[200px]">
                  {order.deliveryAddress?.completeAddress || '180 Hudson St, New York'}
                </span>
              </div>
            </div>

            {/* Items List */}
            <div className="pt-2 border-t border-white/[0.04] space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8E8E98] block">
                Items ({order.items.reduce((s, i) => s + i.quantity, 0)})
              </span>
              <div className="space-y-2">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-[13px]">
                    <span className="text-white truncate max-w-[220px]">
                      {item.quantity}x {item.foodName}
                    </span>
                    <span className="font-medium text-slate-200">
                      ${item.totalPrice.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bill Snapshot */}
            <div className="pt-2 border-t border-white/[0.06] space-y-1.5 text-[12px]">
              <div className="flex justify-between text-[#8E8E98]">
                <span>Subtotal</span>
                <span className="text-slate-200">${order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#8E8E98]">
                <span>Delivery Fee</span>
                <span className="text-slate-200">
                  {order.deliveryFee === 0 ? 'Free' : `$${order.deliveryFee.toFixed(2)}`}
                </span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Discount</span>
                  <span>-${order.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-2 border-t border-white/[0.06] text-[14px]">
                <span className="font-bold text-white">Total paid</span>
                <span className="font-extrabold text-white">
                  ${order.totalAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </section>

          {/* Live Simulator Floating Action */}
          <div className="text-center pt-2">
            <button
              onClick={simulateDriverMove}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-[11px] text-neutral-400 hover:text-white border border-white/[0.06] transition-all"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Simulate Next Stage</span>
            </button>
          </div>

        </main>

        {/* Message / Delivery Instructions Modal */}
        {isNoteModalOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
            <div className="w-full max-w-[400px] bg-[#16161D] border border-white/[0.08] rounded-t-2xl sm:rounded-2xl p-4 shadow-2xl space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
                <h3 className="text-[14px] font-semibold text-white">Instructions for Rider</h3>
                <button
                  onClick={() => setIsNoteModalOpen(false)}
                  className="w-7 h-7 rounded-full bg-white/[0.05] hover:bg-white/10 text-neutral-400 hover:text-white flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <textarea
                value={riderNote}
                onChange={(e) => setRiderNote(e.target.value)}
                placeholder="e.g. Ring the bell twice, leave on porch table..."
                rows={3}
                className="w-full p-2.5 rounded-xl bg-[#0D0D12] border border-white/[0.08] text-white text-[12px] focus:outline-none focus:border-white/30"
              />

              <button
                onClick={() => {
                  setIsNoteSaved(true);
                  setIsNoteModalOpen(false);
                }}
                className="w-full py-2.5 rounded-xl bg-white text-black font-semibold text-[13px] hover:bg-neutral-200 transition-colors"
              >
                Save Instructions
              </button>
            </div>
          </div>
        )}

        {/* Help Modal */}
        {isHelpOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
            <div className="w-full max-w-[400px] bg-[#16161D] border border-white/[0.08] rounded-t-2xl sm:rounded-2xl p-4 shadow-2xl space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#E53935]" />
                  <h3 className="text-[14px] font-semibold text-white">Order Support</h3>
                </div>
                <button
                  onClick={() => setIsHelpOpen(false)}
                  className="w-7 h-7 rounded-full bg-white/[0.05] hover:bg-white/10 text-neutral-400 hover:text-white flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2 text-[12px] text-neutral-300">
                <p>Have an issue with this order? Our support team is active 24/7.</p>
                <div className="p-3 rounded-xl bg-[#0D0D12] border border-white/[0.06] space-y-1">
                  <div className="text-[11px] text-[#8E8E98]">Restaurant Phone</div>
                  <div className="font-semibold text-white">{order.shopPhone || '+1 (555) 839-2041'}</div>
                </div>
              </div>

              <button
                onClick={() => {
                  alert('Connecting to live chat support...');
                  setIsHelpOpen(false);
                }}
                className="w-full py-2.5 rounded-xl bg-[#E53935] hover:bg-[#D32F2F] text-white font-semibold text-[13px] transition-colors"
              >
                Chat with Support
              </button>
            </div>
          </div>
        )}

      </div>
    </CustomerShell>
  );
}
