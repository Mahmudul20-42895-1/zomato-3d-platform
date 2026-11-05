'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Star,
  Clock,
  Bike,
  ShoppingBag,
  MapPin,
  Plus,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  AlertCircle
} from 'lucide-react';
import CustomerShell from '@/components/customer/CustomerShell';
import FoodCustomizerModal from '@/components/customer/FoodCustomizerModal';
import { useShopCatalogStore } from '@/lib/store';
import { FoodItem, GalleryMediaItem } from '@/types';

// Helper to remove any emojis for a clean, professional minimal aesthetic
const cleanEmoji = (text: string) => {
  if (!text) return '';
  return text
    .replace(/[\uD83C-\uDBFF\uDC00-\uDFFF]+/g, '')
    .replace(/[\u2600-\u26FF\u2700-\u27BF]/g, '')
    .trim();
};

export default function ShopDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const { shops, foods, categories: allCategories, savedShopIds, toggleBookmark } = useShopCatalogStore();

  // Find shop by slug or fallback to the first shop
  const shop = useMemo(() => {
    return shops.find((s) => s.slug === slug) || shops[0];
  }, [shops, slug]);

  const isBookmarked = savedShopIds.includes(shop.id);

  // Gallery items (Enforced max 6)
  const galleryItems = useMemo<GalleryMediaItem[]>(() => {
    if (shop.galleryMedia && shop.galleryMedia.length > 0) {
      return shop.galleryMedia.slice(0, 6);
    }
    return [
      { id: 'fallback_1', type: 'image', url: shop.bannerUrl || shop.logoUrl, title: shop.name },
    ];
  }, [shop]);

  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [scrollY, setScrollY] = useState(0);

  // Smooth scroll listener for Instagram Sheet parallax transformation
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Auto-play slideshow every 5 seconds if multiple items exist (and not a playing video)
  useEffect(() => {
    if (galleryItems.length <= 1) return;
    const current = galleryItems[activeMediaIndex];
    if (current?.type === 'video') return; // Do not auto-advance if watching video

    const timer = setInterval(() => {
      setActiveMediaIndex((prev) => (prev + 1) % galleryItems.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [galleryItems, activeMediaIndex]);

  const activeMedia = galleryItems[activeMediaIndex] || galleryItems[0];

  // Navigation handlers
  const handlePrevMedia = () => {
    setActiveMediaIndex((prev) => (prev - 1 + galleryItems.length) % galleryItems.length);
  };

  const handleNextMedia = () => {
    setActiveMediaIndex((prev) => (prev + 1) % galleryItems.length);
  };

  // Order mode state: 'delivery' | 'pickup'
  const canPickup = shop.allowSelfPickup ?? true;
  const canDelivery = shop.allowHomeDelivery ?? true;
  const [orderMode, setOrderMode] = useState<'delivery' | 'pickup'>(
    canDelivery ? 'delivery' : 'pickup'
  );

  // Shop menu items
  const shopFoods = useMemo(() => {
    return foods.filter((f) => f.shopId === shop.id);
  }, [foods, shop.id]);

  // Popular items (Max 6)
  const popularItems = useMemo(() => {
    const list = shopFoods.filter(
      (f) => f.isPopular || (shop.popularItemIds && shop.popularItemIds.includes(f.id))
    );
    return list.slice(0, 6);
  }, [shopFoods, shop.popularItemIds]);

  // Categories present in this shop's menu
  const shopCategoryIds = useMemo(() => {
    const ids = new Set(shopFoods.map((m) => m.categoryId));
    return Array.from(ids);
  }, [shopFoods]);

  const availableCategories = useMemo(() => {
    const cats = allCategories.filter((c) => !c.shopId || c.shopId === shop.id || shopCategoryIds.includes(c.id));
    return cats.filter((c) => c.id === 'cat_all' || shopCategoryIds.includes(c.id));
  }, [allCategories, shop.id, shopCategoryIds]);

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [customizingFood, setCustomizingFood] = useState<FoodItem | null>(null);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'all') return shopFoods;
    return shopFoods.filter((i) => i.categoryId === activeCategory);
  }, [shopFoods, activeCategory]);

  return (
    <CustomerShell>
      <div
        className="min-h-screen bg-[#121418] text-[#F3F4F6] w-full relative"
        style={{ fontFamily: '"Inter", sans-serif' }}
      >
        {/* ============================================================== */}
        {/* FLOATING TOP NAVIGATION CONTROLS (ALWAYS ANCHORED)              */}
        {/* ============================================================== */}
        <div className="fixed top-3 left-0 right-0 z-40 px-3 pointer-events-none flex justify-center">
          <div className="w-full max-w-[430px] px-3 flex items-center justify-between">
            {/* Back Button */}
            <button
              onClick={() => router.back()}
              className="pointer-events-auto p-2.5 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-[#F3F4F6] hover:bg-black/70 active:scale-95 transition-all shadow-lg"
              title="Go Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            {/* Floating Title on Scroll (fades in smoothly as sheet slides up) */}
            <div
              className={`px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-xs font-semibold text-[#F3F4F6] truncate max-w-[200px] transition-all duration-300 ${
                scrollY > 150 ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'
              }`}
              style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
            >
              {shop.name}
            </div>

            {/* Bookmark Icon Pill */}
            <button
              onClick={() => toggleBookmark(shop.id)}
              className={`pointer-events-auto p-2.5 rounded-full backdrop-blur-md border shadow-lg active:scale-95 transition-all ${
                isBookmarked
                  ? 'bg-[#E53935] text-white border-[#E53935]'
                  : 'bg-black/50 text-[#F3F4F6] border-white/15 hover:bg-black/70'
              }`}
              title={isBookmarked ? 'Remove Bookmark' : 'Add to Bookmarks'}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* ============================================================== */}
        {/* 1. STICKY PARALLAX HERO MEDIA BACKGROUND                       */}
        {/* ============================================================== */}
        <div className="sticky top-0 z-0 w-full h-[320px] sm:h-[350px] overflow-hidden select-none bg-black">
          {/* Main Media Player with Parallax Translation & Opacity */}
          <div
            className="w-full h-full relative will-change-transform transition-opacity duration-150"
            style={{
              transform: `translateY(${Math.max(scrollY * 0.35, -40)}px)`,
              opacity: Math.max(1 - scrollY / 420, 0.35),
            }}
          >
            {activeMedia?.type === 'video' ? (
              <video
                src={activeMedia.url}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <img
                src={activeMedia?.url || shop.bannerUrl}
                alt={activeMedia?.title || shop.name}
                className="w-full h-full object-cover"
              />
            )}

            {/* Subtle Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/50 pointer-events-none" />
          </div>

          {/* Story/Reel Segmented Progress Dots (● ○ ○ ○) */}
          {galleryItems.length > 1 && (
            <div className="absolute top-3.5 left-1/2 -translate-x-1/2 z-30 flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/10 shadow-lg">
              {galleryItems.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveMediaIndex(idx)}
                  className={`transition-all duration-300 rounded-full ${
                    activeMediaIndex === idx
                      ? 'w-2.5 h-2.5 bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)] scale-110'
                      : 'w-2 h-2 bg-white/40 hover:bg-white/70'
                  }`}
                  title={`Slide ${idx + 1}`}
                />
              ))}
            </div>
          )}

          {/* Left/Right Tap Zones for Story Navigation */}
          {galleryItems.length > 1 && (
            <>
              <div
                onClick={handlePrevMedia}
                className="absolute left-0 top-14 bottom-14 w-1/4 z-20 cursor-pointer"
                title="Previous Story"
              />
              <div
                onClick={handleNextMedia}
                className="absolute right-0 top-14 bottom-14 w-1/4 z-20 cursor-pointer"
                title="Next Story"
              />
            </>
          )}

          {/* Subtle Chevrons on Hover */}
          {galleryItems.length > 1 && (
            <div className="hidden sm:flex items-center justify-between absolute inset-x-2 top-1/2 -translate-y-1/2 z-20 pointer-events-none">
              <button
                onClick={handlePrevMedia}
                className="p-1.5 rounded-full bg-black/50 backdrop-blur-md text-white border border-white/10 hover:bg-black/80 pointer-events-auto transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNextMedia}
                className="p-1.5 rounded-full bg-black/50 backdrop-blur-md text-white border border-white/10 hover:bg-black/80 pointer-events-auto transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* ============================================================== */}
        {/* 2. INSTAGRAM SHEET STYLE SLIDING CONTAINER                     */}
        {/* ============================================================== */}
        <div className="relative z-10 -mt-16 sm:-mt-20 rounded-t-[28px] bg-[#121418] border-t border-[#2D313E] shadow-[0_-15px_35px_rgba(0,0,0,0.85)] pt-3 pb-28 min-h-[calc(100vh-180px)]">
          {/* Subtle Instagram Sheet Drag Handle Indicator */}
          <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-3" />

          {/* Restaurant Info Card inside Sheet */}
          <div className="px-4 space-y-3.5">
            <div className="p-4 sm:p-5 rounded-[22px] bg-[#1C1F26] border border-[#2D313E] shadow-xl space-y-3.5">
              {/* Title & Status Badge (Logo thumbnail completely removed as requested) */}
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1
                    className="text-[20px] sm:text-[22px] font-bold text-[#F3F4F6] tracking-tight leading-snug"
                    style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
                  >
                    {shop.name}
                  </h1>

                  {/* Clean Status Badge */}
                  {shop.isOpen ? (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-semibold tracking-wide shrink-0">
                      OPEN NOW
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 text-[10px] font-semibold tracking-wide shrink-0">
                      CLOSED {shop.allowAdvanceOrder ? '• Advance Order' : ''}
                    </span>
                  )}
                </div>

                {/* Description with Clean Whitespace & Readability */}
                <p className="text-[12px] sm:text-[13px] text-[#9CA3AF] leading-relaxed pt-0.5">
                  {shop.description}
                </p>
              </div>

              {/* Sleek 2x2 Info Grid (Zero overlap, perfect symmetry) */}
              <div className="pt-3 border-t border-[#2D313E] grid grid-cols-2 gap-y-2 gap-x-3 text-[12px] text-[#9CA3AF]">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-current shrink-0" />
                  <span className="text-[#F3F4F6] font-semibold">{shop.rating}</span>
                  <span className="truncate">({shop.reviewCount}+)</span>
                </div>

                <div className="flex items-center gap-1.5 justify-end min-w-0">
                  <Clock className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  <span className="truncate">{shop.openingTime} – {shop.closingTime}</span>
                </div>

                <div className="flex items-center gap-1.5 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-[#E53935] shrink-0" />
                  <span className="truncate">{shop.area || shop.city}</span>
                </div>

                <div className="flex items-center gap-1.5 justify-end min-w-0">
                  <Bike className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  <span className="truncate">{shop.baseDeliveryFee === 0 ? 'Free Delivery' : `$${shop.baseDeliveryFee.toFixed(2)} delivery`}</span>
                </div>
              </div>

              {/* Advance Order Notice if Closed */}
              {!shop.isOpen && shop.allowAdvanceOrder && (
                <div className="p-2.5 rounded-[12px] bg-amber-500/10 border border-amber-500/30 flex items-start gap-2 text-amber-300 text-[11px] leading-relaxed">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-400" />
                  <div>
                    <span className="font-semibold text-white">Closed now.</span> Advance orders accepted for {shop.openingTime}.
                  </div>
                </div>
              )}

              {/* Centered Modern Order Mode Switcher */}
              <div className="pt-1 flex justify-center w-full">
                <div className="w-full bg-[#15181F] border border-[#2D313E] rounded-full p-1 flex items-center shadow-inner">
                  <button
                    type="button"
                    disabled={!canDelivery}
                    onClick={() => setOrderMode('delivery')}
                    className={`flex-1 py-2 px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                      orderMode === 'delivery'
                        ? 'bg-[#E53935] text-white shadow-md'
                        : canDelivery
                        ? 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                        : 'text-neutral-600 cursor-not-allowed'
                    }`}
                  >
                    <Bike className="w-3.5 h-3.5 shrink-0" />
                    <span>Home Delivery</span>
                  </button>

                  <button
                    type="button"
                    disabled={!canPickup}
                    onClick={() => setOrderMode('pickup')}
                    className={`flex-1 py-2 px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                      orderMode === 'pickup'
                        ? 'bg-[#E53935] text-white shadow-md'
                        : canPickup
                        ? 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                        : 'text-neutral-600 cursor-not-allowed'
                    }`}
                  >
                    <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                    <span>Self Pickup ($0 fee)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* ============================================================== */}
          {/* 3. POPULAR ITEMS (NO "Chef's top picks", NO "1 dishes")        */}
          {/* ============================================================== */}
          {popularItems.length > 0 && (
            <div className="px-4 pt-6 pb-2 space-y-2.5">
              <div>
                <h2
                  className="text-[17px] sm:text-[18px] font-bold text-[#F3F4F6] tracking-tight"
                  style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
                >
                  Popular Items
                </h2>
              </div>

              {/* Horizontal Scroll Cards */}
              <div className="flex items-stretch gap-3 overflow-x-auto scrollbar-none pb-2 pt-1">
                {popularItems.map((food) => {
                  const hasDiscount = !!food.discountPrice && food.discountPrice < food.price;
                  const activePrice = hasDiscount ? food.discountPrice! : food.price;

                  return (
                    <div
                      key={food.id}
                      onClick={() => setCustomizingFood(food)}
                      className="w-[230px] sm:w-[240px] shrink-0 p-3 rounded-[16px] bg-[#1C1F26] border border-[#2D313E] hover:border-[#E53935]/40 transition-all cursor-pointer flex flex-col justify-between shadow-lg relative group"
                    >
                      <div>
                        {/* Image Container with Floating Badges */}
                        <div className="w-full h-32 rounded-[12px] overflow-hidden bg-[#121418] relative mb-2.5 shrink-0">
                          <img
                            src={food.imageUrl}
                            alt={food.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />

                          {/* Top Left Popular Chip */}
                          <span className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-amber-300 border border-amber-400/30 text-[9px] font-bold uppercase tracking-wider shadow">
                            POPULAR
                          </span>

                          {/* Top Right Floating Aesthetic Discount Chip */}
                          {food.discountPercentage && (
                            <span className="absolute top-2 right-2 z-10 px-1.5 py-0.5 rounded-md bg-[#E53935] text-white font-bold text-[9px] shadow-md tracking-tight">
                              {food.discountPercentage}% OFF
                            </span>
                          )}

                          {!food.isAvailable && (
                            <div className="absolute inset-0 bg-black/80 flex items-center justify-center text-rose-400 text-xs font-bold">
                              Sold Out
                            </div>
                          )}
                        </div>

                        {/* Dish Name & Description */}
                        <div className="space-y-0.5">
                          <h3
                            className="text-[14px] font-semibold text-[#F3F4F6] line-clamp-1 group-hover:text-white transition-colors"
                            style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
                          >
                            {food.name}
                          </h3>
                          <p className="text-[11px] text-[#9CA3AF] line-clamp-2 leading-relaxed">
                            {food.description}
                          </p>
                        </div>
                      </div>

                      {/* Clean Price & Action Button Footer */}
                      <div className="pt-2.5 mt-2 border-t border-[#2D313E]/60 flex items-center justify-between">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-[14px] font-bold text-[#E53935] font-mono">
                            ${activePrice.toFixed(2)}
                          </span>
                          {hasDiscount && (
                            <span className="text-[11px] text-[#9CA3AF] line-through font-mono">
                              ${food.price.toFixed(2)}
                            </span>
                          )}
                        </div>

                        {/* Interactive Floating Plus Pill */}
                        <button
                          type="button"
                          className="px-2.5 py-1 rounded-full bg-[#E53935] hover:bg-[#d32f2f] text-white text-[11px] font-semibold flex items-center gap-1 shadow-md hover:scale-105 active:scale-95 transition-all"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* 4. FOOD CATEGORIES FILTER CHIPS & CATALOG LIST                 */}
          {/* ============================================================== */}
          <div className="pt-3 space-y-3">
            {/* Sticky Horizontal Chip Navigation Bar */}
            <div className="sticky top-[56px] z-30 bg-[#121418]/95 backdrop-blur-md px-4 py-2.5 border-y border-[#2D313E]">
              <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
                <button
                  onClick={() => setActiveCategory('all')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                    activeCategory === 'all'
                      ? 'bg-[#E53935] border-[#E53935] text-white shadow-sm'
                      : 'bg-[#1C1F26] border-[#2D313E] text-[#9CA3AF] hover:text-[#F3F4F6]'
                  }`}
                >
                  All Items ({shopFoods.length})
                </button>

                {availableCategories.map((cat) => {
                  const count = shopFoods.filter((f) => f.categoryId === cat.id).length;
                  const cleanCatName = cleanEmoji(cat.name);
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setActiveCategory(cat.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                        activeCategory === cat.id
                          ? 'bg-[#E53935] border-[#E53935] text-white shadow-sm'
                          : 'bg-[#1C1F26] border-[#2D313E] text-[#9CA3AF] hover:text-[#F3F4F6]'
                      }`}
                    >
                      {cleanCatName} {count > 0 ? `(${count})` : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* (NO "Showing 2 dishes" AND NO "Tap dish to customize" - REMOVED COMPLETELY) */}

            {/* Food Items Catalog List */}
            <div className="px-4 space-y-3 pt-1">
              {filteredItems.map((food) => {
                const hasDiscount = !!food.discountPrice && food.discountPrice < food.price;
                const activePrice = hasDiscount ? food.discountPrice! : food.price;

                return (
                  <div
                    key={food.id}
                    onClick={() => setCustomizingFood(food)}
                    className="p-3.5 rounded-[18px] bg-[#1C1F26] border border-[#2D313E] hover:border-[#E53935]/40 transition-all cursor-pointer flex items-center justify-between gap-3 shadow-md relative group"
                  >
                    {/* Left Column: Full Dish Name, Detailed Description & Clean Price */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between self-stretch py-0.5">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3
                            className="text-[15px] font-semibold text-[#F3F4F6] group-hover:text-white transition-colors truncate"
                            style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
                          >
                            {food.name}
                          </h3>
                          {food.isPopular && (
                            <span className="px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[9px] font-bold uppercase tracking-wider shrink-0">
                              POPULAR
                            </span>
                          )}
                        </div>

                        <p className="text-[12px] text-[#9CA3AF] line-clamp-2 leading-relaxed">
                          {food.description}
                        </p>
                      </div>

                      {/* Clean Price Row */}
                      <div className="pt-2 flex items-baseline gap-1.5">
                        <span className="text-[15px] font-bold text-[#E53935] font-mono">
                          ${activePrice.toFixed(2)}
                        </span>
                        {hasDiscount && (
                          <span className="text-[12px] text-[#9CA3AF] line-through font-mono">
                            ${food.price.toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Right Column: Dish Image with Floating Discount & Floating + Add Pill */}
                    <div className="relative w-24 h-24 sm:w-26 sm:h-26 rounded-[14px] overflow-hidden bg-[#121418] border border-[#2D313E] shrink-0">
                      <img
                        src={food.imageUrl}
                        alt={food.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />

                      {/* Floating Aesthetic Discount Chip */}
                      {food.discountPercentage && (
                        <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-[#E53935] text-white text-[9px] font-bold shadow-md">
                          {food.discountPercentage}% OFF
                        </span>
                      )}

                      {!food.isAvailable && (
                        <div className="absolute inset-0 bg-black/80 flex items-center justify-center text-rose-400 text-[10px] font-bold">
                          Sold Out
                        </div>
                      )}

                      {/* Interactive Floating Plus Pill at bottom of image */}
                      <button
                        type="button"
                        className="absolute bottom-1.5 right-1.5 px-2.5 py-1 rounded-full bg-[#E53935] hover:bg-[#d32f2f] text-white text-[11px] font-semibold flex items-center gap-1 shadow-lg hover:scale-105 active:scale-95 transition-all"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Customization Modal */}
        <FoodCustomizerModal
          food={customizingFood}
          isOpen={!!customizingFood}
          onClose={() => setCustomizingFood(null)}
        />
      </div>
    </CustomerShell>
  );
}