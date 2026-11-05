'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CreditCard,
  Banknote,
  ShoppingBag,
  MapPin,
  Check,
  Wallet,
  X
} from 'lucide-react';
import CustomerShell from '@/components/customer/CustomerShell';
import CustomerAuthModal from '@/components/customer/CustomerAuthModal';
import LocationModal from '@/components/customer/LocationModal';
import { useCartStore, useLocationStore, useAuthStore, useOrderStore, useShopCatalogStore } from '@/lib/store';
import { Order, PaymentMethod, User } from '@/types';
import confetti from 'canvas-confetti';

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  name: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeBg: string;
}[] = [
  {
    id: 'CARD',
    name: 'Online Card (Visa/Mastercard)',
    subtitle: '•••• 5678',
    icon: CreditCard,
    badgeBg: 'bg-blue-600',
  },
  {
    id: 'WALLET',
    name: 'Digital Wallet (GCash / Apple Pay)',
    subtitle: '63-9****60878',
    icon: Wallet,
    badgeBg: 'bg-sky-500',
  },
  {
    id: 'CASH_ON_DELIVERY',
    name: 'Cash on Delivery',
    subtitle: 'Pay at your door',
    icon: Banknote,
    badgeBg: 'bg-emerald-600',
  },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, shopId, shopName, subtotal, total, deliveryFee, platformFee, discountAmount, clearCart } = useCartStore();
  const { selectedAddress, detectCurrentGPS, isDetectingGPS } = useLocationStore();
  const { currentUser, isAuthenticated } = useAuthStore();
  const { placeOrder } = useOrderStore();

  const [hydrated, setHydrated] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('WALLET');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'locating' | 'success'>('idle');
  const [showSummary, setShowSummary] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const currentTotal = total();
  const currentSubtotal = subtotal();

  const activePayment = PAYMENT_OPTIONS.find((p) => p.id === paymentMethod) || PAYMENT_OPTIONS[0];
  const ActiveIcon = activePayment.icon;

  const handleGPSClick = () => {
    setGpsStatus('locating');
    detectCurrentGPS();
    setTimeout(() => {
      setGpsStatus('success');
      setTimeout(() => setGpsStatus('idle'), 2500);
    }, 900);
  };

  // Order submission
  const executeOrder = async (user: User) => {
    if (items.length === 0) return;
    setIsSubmitting(true);

    await new Promise((res) => setTimeout(res, 900));

    const orderNumber = 'ZM-2026-' + Math.floor(1000 + Math.random() * 9000);
    const orderId = 'ord_' + Date.now();
    const otp = Math.floor(1000 + Math.random() * 9000).toString();

    // Dynamically resolve actual restaurant name from cart items
    const catalogShops = useShopCatalogStore.getState().shops;
    const primaryShopId = items[0]?.foodItem.shopId || shopId || 'shop_1';
    const primaryShop = catalogShops.find((s) => s.id === primaryShopId);

    const uniqueShopIds = Array.from(new Set(items.map((i) => i.foodItem.shopId)));
    const allShopNames = uniqueShopIds
      .map((sid) => catalogShops.find((s) => s.id === sid)?.name)
      .filter(Boolean) as string[];

    const finalShopName =
      allShopNames.length > 0
        ? allShopNames.join(', ')
        : (primaryShop?.name || shopName || 'The Burger Theory & Co.');

    const newOrder: Order = {
      id: orderId,
      orderNumber,
      customerId: user.id,
      customerName: user.fullName || 'Customer',
      customerPhone: user.phone || '+1 (555) 000-0000',
      shopId: primaryShopId,
      shopName: finalShopName,
      shopAddress: primaryShop?.addressLine || '452 Broadway Avenue, Soho',
      shopPhone: primaryShop?.phone || '+1 (555) 839-2041',
      status: 'ON_THE_WAY',
      deliveryAddress: {
        id: 'addr_order_' + Date.now(),
        userId: user.id,
        type: selectedAddress?.type || 'Home',
        fullName: user.fullName || 'Customer',
        phone: user.phone || '+1 (555) 000-0000',
        city: selectedAddress?.city || 'New York',
        area: selectedAddress?.area || 'Tribeca',
        road: selectedAddress?.road || 'Hudson Street',
        block: selectedAddress?.block || 'Block B',
        houseNo: selectedAddress?.houseNo || 'Apt 4B',
        completeAddress: selectedAddress?.completeAddress || '180 Hudson St, Apt 4B, New York, NY 10013',
        latitude: selectedAddress?.latitude || 40.7128,
        longitude: selectedAddress?.longitude || -74.0060,
        deliveryInstructions: selectedAddress?.deliveryInstructions || 'Leave at door',
        isDefault: true,
      },
      items: items.map((i) => ({
        id: i.id,
        foodItemId: i.foodItem.id,
        foodName: i.foodItem.name,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        totalPrice: i.totalPrice,
        customizationsSummary: i.customizations.map((c) => c.optionName),
        removedIngredients: i.removedIngredients,
      })),
      subtotal: currentSubtotal,
      deliveryFee,
      platformFee,
      discountAmount,
      totalAmount: currentTotal,
      paymentMethod,
      paymentStatus: paymentMethod === 'CASH_ON_DELIVERY' ? 'PENDING' : 'COMPLETED',
      deliveryOtp: otp,
      assignedDriverId: 'partner_1',
      assignedDriverName: 'Alex Rivera',
      assignedDriverPhone: '+1 (555) 345-6789',
      assignedDriverVehicle: 'Motorcycle (NY-7429)',
      assignedDriverAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200',
      driverLocation: {
        latitude: 40.7229,
        longitude: -74.0035,
        heading: 215,
      },
      estimatedArrivalMins: 12,
      notes: selectedAddress?.deliveryInstructions || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    placeOrder(newOrder);
    clearCart();

    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch {
      // Confetti fallback
    }

    setIsSubmitting(false);
    router.push(`/tracking/${orderId}`);
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    // Already logged in: directly complete order
    if (isAuthenticated && currentUser) {
      executeOrder(currentUser);
      return;
    }

    // Guest: prompt login for payment
    setIsAuthModalOpen(true);
  };

  const handleAuthSuccess = () => {
    setIsAuthModalOpen(false);
    const active = useAuthStore.getState().currentUser;
    if (active) {
      executeOrder(active);
    }
  };

  if (!hydrated) {
    return (
      <CustomerShell>
        <div className="flex-1 flex flex-col bg-[#0E0E12] items-center justify-center">
          <div className="w-6 h-6 border-2 border-white/40 border-t-transparent rounded-full animate-spin" />
        </div>
      </CustomerShell>
    );
  }

  if (items.length === 0) {
    return (
      <CustomerShell>
        <div className="flex-1 flex flex-col bg-[#0E0E12] text-slate-200" style={{ fontFamily: "'Manrope', sans-serif" }}>
          <div className="px-4 pt-4 pb-3 flex items-center gap-3 border-b border-white/[0.06]">
            <button
              onClick={() => router.back()}
              className="w-8 h-8 rounded-full bg-[#16161D] border border-white/[0.06] flex items-center justify-center text-slate-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h1 className="text-[16px] font-semibold text-white uppercase tracking-wider">
              Checkout
            </h1>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-[18px] bg-[#16161D] flex items-center justify-center border border-white/[0.06]">
              <ShoppingBag className="w-7 h-7 text-neutral-400" />
            </div>
            <div className="space-y-1">
              <h2 className="text-[17px] font-bold text-white">Your cart is empty</h2>
              <p className="text-[13px] text-neutral-400 max-w-[220px]">
                Add food items to proceed with checkout.
              </p>
            </div>
            <Link
              href="/"
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-neutral-200 text-black text-[13px] font-semibold transition-all active:scale-95"
            >
              Explore Menus
            </Link>
          </div>
        </div>
      </CustomerShell>
    );
  }

  const displayAddress = selectedAddress?.completeAddress || '180 Hudson St, Apt 4B, New York, NY 10013';
  const displayShortAddress = selectedAddress ? `${selectedAddress.houseNo || ''} ${selectedAddress.road || selectedAddress.area}, ${selectedAddress.city}`.trim() : '180 Hudson St, New York';
  const displayUserName = currentUser?.fullName || selectedAddress?.fullName || 'Guest Customer';
  const displayUserPhone = currentUser?.phone || selectedAddress?.phone || '+1 (555) 234-5678';

  return (
    <CustomerShell hideNav>
      <div className="flex-1 flex flex-col bg-[#0E0E12] text-slate-200" style={{ fontFamily: "'Manrope', sans-serif" }}>

        {/* Top Header */}
        <header className="px-4 pt-4 pb-2.5 border-b border-white/[0.06] flex items-center justify-between bg-[#0E0E12]">
          <button
            onClick={() => router.back()}
            className="w-8 h-8 rounded-full bg-[#16161D] border border-white/[0.06] flex items-center justify-center text-slate-300 hover:text-white transition-colors"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="text-center">
            <h1 className="font-semibold text-white text-[15px] uppercase tracking-wider">
              Checkout
            </h1>
            <p className="text-[#8E8E98] text-[11px] truncate max-w-[220px]">
              {displayShortAddress}
            </p>
          </div>
          <div className="w-8 h-8" />
        </header>

        {/* Main Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-3.5 space-y-3 pb-36">

          {/* Section 1: Delivery Location with Real Google Maps */}
          <section className="bg-[#16161D] border border-white/[0.06] rounded-2xl p-3.5 space-y-2.5">
            <div className="flex justify-between items-center">
              <span className="uppercase font-semibold text-[#8E8E98] text-[11px] tracking-wider">
                Delivery Location
              </span>
              <button
                type="button"
                onClick={() => setIsLocationModalOpen(true)}
                className="text-slate-300 hover:text-white text-[12px] font-medium transition-colors"
              >
                Change
              </button>
            </div>

            {/* Google Maps Embed Canvas */}
            <div className="h-[120px] rounded-xl border border-white/[0.06] relative overflow-hidden bg-[#111116]">
              <iframe
                title="Google Maps Location"
                width="100%"
                height="100%"
                frameBorder="0"
                scrolling="no"
                marginHeight={0}
                marginWidth={0}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(displayAddress)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-full filter invert-[90%] hue-rotate-180 brightness-[85%] contrast-[95%] pointer-events-none opacity-80"
              />

              {/* Minimal Center Location Pin */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-6 h-6 rounded-full bg-[#E53935] border border-white/20 shadow-md flex items-center justify-center text-white">
                  <MapPin className="w-3.5 h-3.5 fill-current" />
                </div>
              </div>

              {/* Minimal GPS Trigger Button */}
              <button
                type="button"
                onClick={handleGPSClick}
                disabled={gpsStatus === 'locating'}
                className="absolute bottom-2 right-2 bg-[#121217]/95 hover:bg-[#1C1C24] backdrop-blur-md border border-white/[0.08] px-2.5 py-1 rounded-full flex items-center gap-1.5 text-slate-200 transition-all text-[11px] font-medium shadow-md active:scale-95 disabled:opacity-70"
              >
                {gpsStatus === 'locating' ? (
                  <>
                    <div className="w-3 h-3 border-2 border-white/60 border-t-transparent rounded-full animate-spin" />
                    <span>Locating...</span>
                  </>
                ) : gpsStatus === 'success' ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span className="text-emerald-400">GPS Set</span>
                  </>
                ) : (
                  <>
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span>Use GPS</span>
                  </>
                )}
              </button>
            </div>

            {/* Saved User Information */}
            <div className="pt-0.5 space-y-0.5">
              <div className="font-semibold text-white text-[14px]">
                {displayUserName}
              </div>
              <div className="text-[#8E8E98] text-[12px] leading-tight">
                {displayUserPhone}
              </div>
              <div className="text-slate-300 text-[12px] leading-tight pt-0.5">
                {displayAddress}
              </div>
            </div>
          </section>

          {/* Section 2: Order Items (NO DIVIDING LINES) */}
          <section className="bg-[#16161D] border border-white/[0.06] rounded-2xl p-3.5 space-y-2.5">
            <div className="flex justify-between items-center">
              <span className="uppercase font-semibold text-[#8E8E98] text-[11px] tracking-wider">
                Your Order ({items.reduce((s, i) => s + i.quantity, 0)})
              </span>
            </div>

            {/* Clean list with ZERO horizontal divider lines */}
            <div className="space-y-3 pt-0.5">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  {/* Thumbnail Image */}
                  <div className="w-7 h-7 rounded-md overflow-hidden bg-[#121217] border border-white/[0.06] flex-shrink-0">
                    {item.foodItem.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.foodItem.imageUrl}
                        alt={item.foodItem.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ShoppingBag className="w-3.5 h-3.5 text-[#8E8E98]" />
                      </div>
                    )}
                  </div>

                  {/* Name & Quantity */}
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-white text-[13px] truncate">
                      {item.foodItem.name}
                    </div>
                    <div className="text-[#8E8E98] text-[11px]">
                      {item.quantity}x
                    </div>
                  </div>

                  {/* Item Price */}
                  <div className="font-semibold text-slate-200 text-[13px] flex-shrink-0">
                    ${item.totalPrice.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section 3: Payment Method (Matches Reference Image Exactly) */}
          <section className="bg-[#16161D] border border-white/[0.06] rounded-2xl p-3.5 space-y-3">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-white" />
                <span className="font-semibold text-white text-[14px]">
                  Payment method
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsPaymentModalOpen(true)}
                className="text-slate-300 hover:text-white text-[12px] font-semibold transition-colors"
              >
                Change
              </button>
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <div className="flex items-center gap-2.5 min-w-0">
                {/* Provider Logo / Badge */}
                <div className={`w-7 h-7 rounded-lg ${activePayment.badgeBg} flex items-center justify-center text-white flex-shrink-0 shadow-sm`}>
                  <ActiveIcon className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-white text-[13px] truncate">
                    {activePayment.name}
                  </div>
                  <div className="text-[#8E8E98] text-[11px] truncate">
                    {activePayment.subtitle}
                  </div>
                </div>
              </div>

              {/* Amount on Right */}
              <div className="font-bold text-white text-[14px] flex-shrink-0 pl-2">
                ${currentTotal.toFixed(2)}
              </div>
            </div>
          </section>

        </main>

        {/* Bottom Sticky Action Bar: Exact match to user reference image */}
        <footer className="fixed bottom-0 left-0 right-0 max-w-[430px] mx-auto p-4 bg-[#0E0E12] border-t border-white/[0.08] z-30 space-y-3 shadow-2xl">
          {/* Summary Breakdown (expanded when See summary is clicked) */}
          {showSummary && (
            <div className="p-3 rounded-xl bg-[#16161D] border border-white/[0.06] space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-200">
              <div className="flex justify-between items-center text-[12px] text-[#8E8E98]">
                <span>Subtotal</span>
                <span className="text-slate-200">${currentSubtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-[12px] text-[#8E8E98]">
                <span>Delivery Fee</span>
                <span className={deliveryFee === 0 ? 'text-emerald-400 font-medium' : 'text-slate-200'}>
                  {deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}
                </span>
              </div>
              {platformFee > 0 && (
                <div className="flex justify-between items-center text-[12px] text-[#8E8E98]">
                  <span>Platform Fee</span>
                  <span className="text-slate-200">${platformFee.toFixed(2)}</span>
                </div>
              )}
              {discountAmount > 0 && (
                <div className="flex justify-between items-center text-[12px] text-emerald-400">
                  <span>Discount</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}
            </div>
          )}

          {/* Total & See Summary Row */}
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-[15px] font-bold text-white">Total</span>
                <span className="text-[12px] text-[#8E8E98] font-normal">(incl. fees and tax)</span>
              </div>
              <button
                type="button"
                onClick={() => setShowSummary(!showSummary)}
                className="text-[12px] text-slate-300 hover:text-white underline underline-offset-2 mt-0.5 font-medium transition-colors"
              >
                {showSummary ? 'Hide summary' : 'See summary'}
              </button>
            </div>

            <div className="text-[16px] font-bold text-white">
              ${currentTotal.toFixed(2)}
            </div>
          </div>

          {/* Place Order CTA Button */}
          <button
            onClick={handlePlaceOrder}
            disabled={isSubmitting}
            className="w-full bg-[#E53935] hover:bg-[#D32F2F] active:scale-[0.98] text-white font-semibold py-3.5 px-4 rounded-xl flex items-center justify-center transition-all shadow-md disabled:opacity-60"
          >
            <span className="text-[15px] font-bold tracking-wide">
              {isSubmitting ? 'Processing Order...' : 'Place order'}
            </span>
          </button>
        </footer>

        {/* Change Payment Method Modal */}
        {isPaymentModalOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
            <div className="w-full max-w-[400px] bg-[#16161D] border border-white/[0.08] rounded-t-2xl sm:rounded-2xl p-4 shadow-2xl">
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-white" />
                  <h3 className="text-[15px] font-semibold text-white">Select Payment Method</h3>
                </div>
                <button
                  onClick={() => setIsPaymentModalOpen(false)}
                  className="w-7 h-7 rounded-full bg-white/[0.05] hover:bg-white/10 text-neutral-400 hover:text-white flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5 pt-3">
                {PAYMENT_OPTIONS.map((opt) => {
                  const isSelected = paymentMethod === opt.id;
                  const Icon = opt.icon;
                  return (
                    <div
                      key={opt.id}
                      onClick={() => {
                        setPaymentMethod(opt.id);
                        setIsPaymentModalOpen(false);
                      }}
                      className={`flex items-center justify-between p-3 rounded-xl cursor-pointer border transition-all ${
                        isSelected
                          ? 'bg-[#1F1F2C] border-white/20'
                          : 'bg-[#111116] border-white/[0.04] hover:border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg ${opt.badgeBg} flex items-center justify-center text-white flex-shrink-0`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-[13px] font-semibold text-white">{opt.name}</div>
                          <div className="text-[11px] text-[#8E8E98]">{opt.subtitle}</div>
                        </div>
                      </div>
                      {isSelected && (
                        <div className="w-4 h-4 rounded-full bg-white text-black flex items-center justify-center flex-shrink-0">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Modals */}
        <LocationModal
          isOpen={isLocationModalOpen}
          onClose={() => setIsLocationModalOpen(false)}
        />

        <CustomerAuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onSuccess={handleAuthSuccess}
          customNotice="Please log in or register to complete payment and place your order."
        />
      </div>
    </CustomerShell>
  );
}
