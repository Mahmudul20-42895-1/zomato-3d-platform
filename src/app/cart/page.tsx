'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Plus,
  Minus,
  Tag,
  ShoppingBag,
  Bike,
  X,
  Heart,
  AlertCircle,
  ChevronRight,
  CheckCircle2,
  Store,
} from 'lucide-react';
import CustomerShell from '@/components/customer/CustomerShell';
import CustomerAuthModal from '@/components/customer/CustomerAuthModal';
import { useCartStore, useAuthStore, useShopCatalogStore } from '@/lib/store';

export default function CartPage() {
  const router = useRouter();
  const {
    items,
    shopName,
    couponCode,
    discountAmount,
    deliveryFee,
    platformFee,
    updateQuantity,
    removeItem,
    addItem,
    applyCoupon,
    removeCoupon,
    clearCart,
    subtotal,
    total,
  } = useCartStore();

  const { isAuthenticated, currentUser } = useAuthStore();
  const { foods, shops } = useShopCatalogStore();

  const [hydrated, setHydrated] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ success: boolean; message: string } | null>(null);
  const [showCouponPanel, setShowCouponPanel] = useState(false);
  const [savedItems, setSavedItems] = useState<Set<string>>(new Set());

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = applyCoupon(couponInput);
    setCouponFeedback(res);
  };

  const handleProceedToCheckout = () => {
    router.push('/checkout');
  };

  const handleAddSuggested = (food: typeof foods[0]) => {
    addItem({
      foodItem: food,
      quantity: 1,
      customizations: [],
      removedIngredients: [],
      unitPrice: food.discountPrice ?? food.price,
      totalPrice: food.discountPrice ?? food.price,
    });
  };

  const toggleSave = (id: string) => {
    setSavedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const currentTotal = total();

  // Group cart items by shopId
  const groupedItems = useMemo(() => {
    const groups: Record<string, typeof items> = {};
    for (const item of items) {
      const sid = item.foodItem.shopId;
      if (!groups[sid]) groups[sid] = [];
      groups[sid].push(item);
    }
    return groups;
  }, [items]);

  const getShopName = (shopId: string): string => {
    const shop = shops.find((s) => s.id === shopId);
    return shop?.name || shopName || 'Restaurant';
  };

  const cartShopIds = Object.keys(groupedItems);

  // "You might like it" — foods from cart shops not already in cart
  const cartItemIds = new Set(items.map((i) => i.foodItem.id));
  const suggestedFoods = foods
    .filter((f) => cartShopIds.includes(f.shopId) && !cartItemIds.has(f.id) && f.isAvailable)
    .slice(0, 6);

  // ─── Hydration guard ───
  useEffect(() => { setHydrated(true); }, []);

  if (!hydrated) {
    return (
      <CustomerShell>
        <div className="flex-1 flex flex-col bg-[#0D0D12] items-center justify-center">
          <div className="w-6 h-6 border-2 border-[#E53935] border-t-transparent rounded-full animate-spin" />
        </div>
      </CustomerShell>
    );
  }

  // ─── EMPTY STATE ───
  if (items.length === 0) {
    return (
      <CustomerShell>
        <div className="flex-1 flex flex-col bg-[#0D0D12]" style={{ fontFamily: "'Inter', sans-serif" }}>
          <div className="px-4 pt-4 pb-3 flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="p-2 rounded-full bg-[#1C1F26] border border-[#2D313E] text-[#F3F4F6] hover:border-white/20 transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-[18px] font-bold text-[#F3F4F6]" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              Cart
            </h1>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-[16px] bg-[#1C1F26] flex items-center justify-center border border-[#2D313E]">
              <ShoppingBag className="w-7 h-7 text-[#9CA3AF]" />
            </div>
            <div className="space-y-1">
              <h2 className="text-[17px] font-bold text-[#F3F4F6]" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                Your cart is empty
              </h2>
              <p className="text-[13px] text-[#9CA3AF] max-w-[220px]">
                Explore kitchens and add delicious meals!
              </p>
            </div>
            <Link
              href="/"
              className="px-5 py-2 rounded-full bg-[#E53935] hover:bg-[#C62828] text-white text-[13px] font-semibold transition-all active:scale-95"
            >
              Explore Menus
            </Link>
          </div>
        </div>
      </CustomerShell>
    );
  }

  // ─── MAIN CART ───
  return (
    <CustomerShell hideNav>
      <div className="flex-1 flex flex-col bg-[#0D0D12]" style={{ fontFamily: "'Inter', sans-serif" }}>

        {/* Header */}
        <div className="px-4 pt-4 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="p-2 rounded-full bg-[#1C1F26] border border-[#2D313E] text-[#F3F4F6] hover:border-white/20 transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-[18px] font-bold text-[#F3F4F6] leading-tight" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                Cart
              </h1>
              <p className="text-[11px] text-[#9CA3AF] leading-tight mt-0.5">
                {items.length} item{items.length !== 1 ? 's' : ''}{cartShopIds.length > 1 ? ` from ${cartShopIds.length} shops` : ''}
              </p>
            </div>
          </div>
          <button onClick={clearCart} className="text-[13px] text-[#9CA3AF] hover:text-[#E53935] transition-colors font-medium">
            Clear
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto pb-16">

          {/* Free Delivery Banner */}
          <div className="mx-4 mt-2 mb-3 px-3 py-2 rounded-[10px] bg-emerald-950/50 border border-emerald-700/30 flex items-center gap-2">
            <Bike className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <p className="text-[11px] text-emerald-400 font-medium">
              {deliveryFee === 0 ? 'Free delivery on this order' : `Delivery fee: $${deliveryFee.toFixed(2)}`}
            </p>
          </div>

          {/* Cart Items — grouped by shop */}
          <div className="px-4 space-y-3 mb-3">
            {cartShopIds.map((sid) => {
              const shopItems = groupedItems[sid];
              const name = getShopName(sid);
              return (
                <div key={sid}>
                  {cartShopIds.length > 1 && (
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <Store className="w-3 h-3 text-[#9CA3AF]" />
                      <span className="text-[12px] font-semibold text-[#F3F4F6]" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                        {name}
                      </span>
                      <span className="text-[10px] text-[#9CA3AF]">({shopItems.length})</span>
                    </div>
                  )}
                  <div className="space-y-2">
                    {shopItems.map((item) => (
                      <div key={item.id} className="bg-[#13151A] border border-[#1E2128] rounded-[14px] p-2.5">
                        <div className="flex gap-2.5">
                          {/* Food Image */}
                          <div className="w-16 h-16 rounded-[10px] overflow-hidden flex-shrink-0 bg-[#1C1F26]">
                            {item.foodItem.imageUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={item.foodItem.imageUrl} alt={item.foodItem.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <ShoppingBag className="w-5 h-5 text-[#9CA3AF]" />
                              </div>
                            )}
                          </div>

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-1">
                              <h3 className="text-[13px] font-semibold text-[#F3F4F6] leading-snug line-clamp-2" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                                {item.foodItem.name}
                              </h3>
                              <button
                                onClick={() => removeItem(item.id)}
                                className="flex-shrink-0 w-5 h-5 flex items-center justify-center rounded-full text-[#9CA3AF] hover:text-[#E53935] transition-all"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <p className="text-[12px] font-semibold text-[#E53935] mt-0.5">${item.unitPrice.toFixed(2)}</p>

                            {item.customizations.length > 0 && (
                              <div className="mt-0.5">
                                {item.customizations.map((c, idx) => (
                                  <p key={idx} className="text-[10px] text-[#9CA3AF] leading-snug">
                                    + {c.optionName}{c.price > 0 && ` (+$${c.price.toFixed(2)})`}
                                  </p>
                                ))}
                              </div>
                            )}

                            {item.removedIngredients.length > 0 && (
                              <p className="text-[10px] text-[#9CA3AF] mt-0.5">No {item.removedIngredients.join(', ')}</p>
                            )}

                            {/* Price + Qty Stepper */}
                            <div className="flex items-center justify-between mt-1.5">
                              <span className="text-[13px] font-bold text-[#F3F4F6]">${item.totalPrice.toFixed(2)}</span>
                              <div className="flex items-center">
                                <button
                                  onClick={() => updateQuantity(item.id, -1)}
                                  className="w-6 h-6 flex items-center justify-center rounded-full bg-[#1C1F26] border border-[#2D313E] text-[#F3F4F6] active:scale-95 transition-all"
                                >
                                  <Minus className="w-2.5 h-2.5" />
                                </button>
                                <span className="w-7 text-center text-[12px] font-bold text-[#F3F4F6]">{item.quantity}</span>
                                <button
                                  onClick={() => updateQuantity(item.id, 1)}
                                  className="w-6 h-6 flex items-center justify-center rounded-full bg-[#E53935] text-white active:scale-95 transition-all"
                                >
                                  <Plus className="w-2.5 h-2.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Coupon Section */}
          <div className="mx-4 mb-3">
            <button
              onClick={() => setShowCouponPanel(!showCouponPanel)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-[12px] bg-[#13151A] border border-[#1E2128] text-[#F3F4F6] hover:border-white/10 transition-all"
            >
              <div className="flex items-center gap-2">
                <Tag className="w-3.5 h-3.5 text-[#E53935]" />
                <span className="text-[12px] font-semibold">
                  {couponCode ? (
                    <span className="text-emerald-400">
                      {couponCode} applied <span className="text-[#9CA3AF] font-normal">(-${discountAmount.toFixed(2)})</span>
                    </span>
                  ) : (
                    'Apply Coupon / Voucher'
                  )}
                </span>
              </div>
              <ChevronRight className={`w-3.5 h-3.5 text-[#9CA3AF] transition-transform ${showCouponPanel ? 'rotate-90' : ''}`} />
            </button>

            {showCouponPanel && (
              <div className="mt-1.5 px-3 py-3 rounded-[12px] bg-[#13151A] border border-[#1E2128] space-y-2.5">
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="ENTER CODE..."
                    className="flex-1 px-3 py-2 rounded-[8px] bg-[#0D0D12] border border-[#2D313E] text-[12px] text-[#F3F4F6] uppercase placeholder:text-[#9CA3AF]/50 focus:outline-none focus:border-[#E53935]/60 font-mono"
                  />
                  <button type="submit" className="px-3.5 py-2 rounded-[8px] bg-[#E53935] hover:bg-[#C62828] text-white text-[12px] font-semibold active:scale-95 transition-all">
                    Apply
                  </button>
                </form>

                {couponFeedback && (
                  <p className={`text-[11px] font-semibold flex items-center gap-1 ${couponFeedback.success ? 'text-emerald-400' : 'text-[#E53935]'}`}>
                    {couponFeedback.success ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                    {couponFeedback.message}
                  </p>
                )}

                {couponCode && (
                  <div className="flex items-center justify-between px-2.5 py-1.5 rounded-[8px] bg-emerald-950/60 border border-emerald-700/30">
                    <span className="text-[11px] font-semibold text-emerald-400">Active: {couponCode} (-${discountAmount.toFixed(2)})</span>
                    <button onClick={removeCoupon} className="text-[11px] text-[#9CA3AF] hover:text-[#F3F4F6] underline">Remove</button>
                  </div>
                )}

                <div className="pt-1.5 border-t border-[#2D313E] space-y-1.5">
                  <span className="text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-wider block">Available Offers</span>
                  {[
                    { code: 'CYBER50', title: 'Flat 50% Off Top Kitchens', desc: 'On gourmet meals over $15' },
                    { code: 'WELCOME50', title: '$5.00 Off + Free Delivery', desc: 'On artisanal items' },
                    { code: 'FEAST20', title: '20% Off Weekend Feasts', desc: 'Any order above $20' },
                  ].map((c) => {
                    const isActive = couponCode === c.code;
                    return (
                      <div key={c.code} className={`flex items-center justify-between p-2.5 rounded-[8px] border transition-all ${isActive ? 'bg-[#0D0D12] border-emerald-600/40' : 'bg-[#0D0D12] border-[#2D313E]'}`}>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <span className="px-1.5 py-px rounded bg-[#E53935]/15 text-[#E53935] font-mono text-[9px] font-bold border border-[#E53935]/25">{c.code}</span>
                            <span className="text-[11px] font-semibold text-[#F3F4F6] truncate">{c.title}</span>
                          </div>
                          <p className="text-[10px] text-[#9CA3AF]">{c.desc}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => { applyCoupon(c.code); setCouponInput(c.code); setCouponFeedback(null); }}
                          className={`ml-2 px-2.5 py-1 rounded-[6px] text-[10px] font-semibold flex-shrink-0 active:scale-95 transition-all ${isActive ? 'bg-emerald-600 text-white' : 'bg-[#1C1F26] border border-[#2D313E] text-[#F3F4F6]'}`}
                        >
                          {isActive ? 'Applied' : 'Apply'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Bill Summary */}
          <div className="mx-4 mb-3 px-3 py-3 rounded-[14px] bg-[#13151A] border border-[#1E2128] space-y-2">
            <div className="flex justify-between text-[12px] text-[#9CA3AF]">
              <span>Assembly</span>
              <span className="text-[#F3F4F6]">${platformFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[12px] text-[#9CA3AF]">
              <span>Delivery</span>
              <span className={deliveryFee === 0 ? 'text-emerald-400 font-semibold' : 'text-[#F3F4F6]'}>
                {deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}
              </span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-[12px] text-emerald-400 font-semibold">
                <span>Discount ({couponCode})</span>
                <span>-${discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="h-px bg-[#2D313E]" />
            <div className="flex justify-between items-center">
              <span className="text-[15px] font-bold text-[#F3F4F6]" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Total</span>
              <span className="text-[17px] font-bold text-[#F3F4F6]">${currentTotal.toFixed(2)}</span>
            </div>
          </div>

          {/* You Might Like It */}
          {suggestedFoods.length > 0 && (
            <div className="mb-2">
              <h3 className="px-4 mb-2 text-[14px] font-bold text-[#F3F4F6]" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                You might like it
              </h3>
              <div className="flex gap-2.5 px-4 overflow-x-auto scrollbar-hide">
                {suggestedFoods.map((food) => (
                  <div key={food.id} className="flex-shrink-0 w-[120px] bg-[#13151A] border border-[#1E2128] rounded-[12px] overflow-hidden">
                    <div className="relative w-full h-[80px] bg-[#1C1F26]">
                      {food.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={food.imageUrl} alt={food.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center"><ShoppingBag className="w-4 h-4 text-[#9CA3AF]" /></div>
                      )}
                      <button
                        onClick={() => toggleSave(food.id)}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center"
                      >
                        <Heart className={`w-3 h-3 transition-colors ${savedItems.has(food.id) ? 'fill-[#E53935] text-[#E53935]' : 'text-white'}`} />
                      </button>
                    </div>
                    <div className="p-2">
                      <p className="text-[11px] font-semibold text-[#F3F4F6] line-clamp-1 leading-snug mb-1" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                        {food.name}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#E53935]">${(food.discountPrice ?? food.price).toFixed(2)}</span>
                        <button
                          onClick={() => handleAddSuggested(food)}
                          className="w-5 h-5 rounded-full bg-[#E53935] flex items-center justify-center active:scale-90 transition-all"
                        >
                          <Plus className="w-3 h-3 text-white" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Fixed Checkout CTA */}
        <div className="fixed bottom-0 left-0 right-0 max-w-[430px] mx-auto px-4 py-3 bg-[#0D0D12]/95 backdrop-blur-md border-t border-[#1E2128] z-30">
          <button
            onClick={handleProceedToCheckout}
            className="w-full py-3.5 rounded-[14px] bg-[#E53935] hover:bg-[#C62828] text-white font-bold text-[14px] active:scale-[0.98] transition-all shadow-lg shadow-red-900/30"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            Checkout &middot; ${currentTotal.toFixed(2)}
          </button>
        </div>

        <CustomerAuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onSuccess={() => router.push('/checkout')}
          customNotice="Sign in or create an account to place your order."
        />
      </div>
    </CustomerShell>
  );
}
