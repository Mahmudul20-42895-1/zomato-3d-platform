'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Star,
  Clock,
  Bike,
  ChevronRight,
  TrendingUp,
  Tag,
  Plus,
  Copy,
  Check,
  Video,
  Play
} from 'lucide-react';
import CustomerShell from '@/components/customer/CustomerShell';
import CustomerHeader from '@/components/customer/CustomerHeader';
import FoodVideoShowcase from '@/components/customer/FoodVideoShowcase';
import FoodCustomizerModal from '@/components/customer/FoodCustomizerModal';
import {
  MOCK_SHOPS,
  MOCK_FOODS,
  MOCK_CATEGORIES,
} from '@/lib/mock-data';
import { useCMSStore, useCartStore } from '@/lib/store';
import { FoodItem } from '@/types';

export default function CustomerHomePage() {
  const [selectedCategory, setSelectedCategory] = useState('cat_all');
  const [searchQuery, setSearchQuery] = useState('');
  const [customizingFood, setCustomizingFood] = useState<FoodItem | null>(null);
  const [copiedCoupon, setCopiedCoupon] = useState<string | null>(null);

  // Connect to Super Admin CMS Store
  const { videos, activeVideoId, setActiveVideo, banners } = useCMSStore();
  const { applyCoupon } = useCartStore();

  // Active Hero Videos (all videos marked active, with fallback ensuring all 10+ clips run)
  const heroVideos = useMemo(() => {
    const active = videos.filter((v) => v.isActive);
    return active.length > 0 ? active : videos;
  }, [videos]);

  // Find active video or fallback to first video
  const activeVideo = useMemo(() => {
    return heroVideos.find((v) => v.id === activeVideoId) || heroVideos[0] || videos[0] || {
      id: 'default',
      title: 'Cyber Truffle Angus Brioche Burger',
      price: 15.99,
      discountPrice: 18.99,
      videoUrl: '/videos/burger_showcase.mp4',
      badge: 'SIGNATURE GOURMET',
      dishId: 'food_1',
      isActive: true,
    };
  }, [heroVideos, activeVideoId, videos]);

  // Video Playlist Index & Handlers
  const currentVideoIndex = useMemo(() => {
    const idx = heroVideos.findIndex((v) => v.id === activeVideo.id);
    return idx >= 0 ? idx : 0;
  }, [heroVideos, activeVideo]);

  const handlePrevVideo = () => {
    if (heroVideos.length === 0) return;
    const prevIdx = (currentVideoIndex - 1 + heroVideos.length) % heroVideos.length;
    setActiveVideo(heroVideos[prevIdx].id);
  };

  const handleNextVideo = () => {
    if (heroVideos.length === 0) return;
    const nextIdx = (currentVideoIndex + 1) % heroVideos.length;
    setActiveVideo(heroVideos[nextIdx].id);
  };

  const handleSelectReel = (idx: number) => {
    if (heroVideos[idx]) {
      setActiveVideo(heroVideos[idx].id);
    }
  };

  // Find matching food for customize
  const currentDishItem = useMemo(() => {
    return MOCK_FOODS.find((f) => f.id === activeVideo.dishId) || MOCK_FOODS[0];
  }, [activeVideo]);

  // Active banners filtered
  const activeBanners = useMemo(() => {
    return banners.filter((b) => b.isActive);
  }, [banners]);

  // Filtered Shops based on search & category
  const filteredShops = useMemo(() => {
    return MOCK_SHOPS.filter((shop) => {
      const matchSearch =
        shop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        shop.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchSearch;
    });
  }, [searchQuery]);

  // Filtered Foods
  const filteredFoods = useMemo(() => {
    return MOCK_FOODS.filter((food) => {
      const matchCategory =
        selectedCategory === 'cat_all' || food.categoryId === selectedCategory;
      const matchSearch =
        food.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        food.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  const handleCopyCoupon = (code?: string) => {
    if (!code) return;
    navigator.clipboard?.writeText(code);
    applyCoupon(code);
    setCopiedCoupon(code);
    setTimeout(() => setCopiedCoupon(null), 2500);
  };

  return (
    <CustomerShell>
      <CustomerHeader onSearchChange={setSearchQuery} />

      <div className="px-[25px] py-4 space-y-6 pb-4">
        {/* ========================================================= */}
        {/* 1. HERO: REAL FOOD CINEMATIC VIDEO SHOWCASE               */}
        {/* ========================================================= */}
        <section className="relative rounded-[25px] overflow-hidden bg-[#121218] border border-white/[0.08] p-3 sm:p-3.5 space-y-3.5 shadow-lg">
          {/* Cinematic Real Food Video Player (320px-350px height, strict 25px radius) */}
          <div className="relative">
            <FoodVideoShowcase
              videoSrc={activeVideo.videoUrl}
              className="h-[335px] w-full rounded-[25px]"
              title={activeVideo.title}
              price={activeVideo.price}
              onPrev={handlePrevVideo}
              onNext={handleNextVideo}
              onSelectIndex={handleSelectReel}
              hasPrev={heroVideos.length > 1}
              hasNext={heroVideos.length > 1}
              currentIndex={currentVideoIndex}
              totalCount={heroVideos.length}
            />
          </div>

          {/* Active Dish Details & CTA */}
          <div className="pt-0.5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base sm:text-lg font-bold text-white leading-snug truncate flex-1 min-w-0">
                {activeVideo.title}
              </h2>

              {/* Promotional Button: View Kitchen */}
              <Link
                href={`/shop/${currentDishItem?.shopId === 'shop_2' ? 'fire-and-slice' : 'burger-theory'}`}
                className="px-4 py-2 rounded-2xl bg-[#E23744] hover:bg-[#d02936] text-white font-bold text-xs shadow-md transition-all active:scale-95 flex items-center justify-center flex-shrink-0"
              >
                View Kitchen
              </Link>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* 2. 🔥 DEALS (MATCHING SCREENSHOT WITH CAROUSEL & DOTS)    */}
        {/* ========================================================= */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[18px] font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
              <span>🔥</span>
              <span>DEALS</span>
            </h3>
          </div>

          {/* Deals Carousel (No visible scrollbars) */}
          <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none snap-x snap-mandatory">
            {[
              {
                id: 'deal_1',
                goldTitle: '50% OFF',
                subTitle: 'ON ALL PIZZAS',
                note: 'Special huge discount deals',
                buttonText: 'ORDER NOW',
                imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500',
                target: '/shop/fire-and-slice',
              },
              {
                id: 'deal_2',
                goldTitle: 'FREE BURGERS',
                subTitle: 'BUY 1 GET 1',
                note: 'Fresh grilled brioche patties',
                buttonText: 'CLAIM DEAL',
                imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500',
                target: '/shop/burger-theory',
                reverseTitles: true,
              },
              {
                id: 'deal_3',
                goldTitle: '50% OFF',
                subTitle: 'ON ALL PIZZAS',
                note: 'Woodfired crust & fries combo',
                buttonText: 'ORDER NOW',
                imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500',
                target: '/shop/fire-and-slice',
              },
              {
                id: 'deal_4',
                goldTitle: 'COMBO MEALS',
                subTitle: '30% DISCOUNT',
                note: 'Authentic ramen & dumplings',
                buttonText: 'ORDER NOW',
                imageUrl: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=500',
                target: '/shop/tokyo-ramen-bar',
                reverseTitles: true,
              },
            ].map((deal) => (
              <Link
                key={deal.id}
                href={deal.target}
                className="w-[265px] sm:w-[285px] h-[135px] flex-shrink-0 snap-start rounded-[22px] overflow-hidden bg-[#16171E] border border-white/[0.08] p-3.5 flex items-center justify-between shadow-lg relative group transition-all hover:border-white/20"
              >
                {/* Left Promo Typography */}
                <div className="space-y-1 z-10 flex-1 pr-2">
                  {deal.reverseTitles ? (
                    <>
                      <p className="text-[11px] font-black tracking-wider text-white uppercase leading-none">
                        {deal.subTitle}
                      </p>
                      <h4 className="text-base font-black tracking-tight text-[#F5A623] uppercase leading-tight">
                        {deal.goldTitle}
                      </h4>
                    </>
                  ) : (
                    <>
                      <h4 className="text-base font-black tracking-tight text-[#F5A623] uppercase leading-tight">
                        {deal.goldTitle}
                      </h4>
                      <p className="text-[11px] font-black tracking-wider text-white uppercase leading-none">
                        {deal.subTitle}
                      </p>
                    </>
                  )}
                  <p className="text-[9px] text-[#9CA3AF] line-clamp-1 pt-0.5">
                    {deal.note}
                  </p>
                  <div className="pt-1.5">
                    <span className="inline-block px-3 py-0.5 rounded-full border border-[#F5A623] text-[9px] font-black text-[#F5A623] group-hover:bg-[#F5A623] group-hover:text-black transition-colors">
                      {deal.buttonText}
                    </span>
                  </div>
                </div>

                {/* Right Food Graphic Artwork */}
                <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0 relative">
                  <img
                    src={deal.imageUrl}
                    alt={deal.goldTitle}
                    className="w-full h-full object-cover rounded-xl group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </Link>
            ))}
          </div>

          {/* Centered Dots Pagination Indicator (Matching Screenshot 2: • ▬ • •) */}
          <div className="flex items-center justify-center gap-1.5 pt-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4A4B53]" />
            <span className="w-6 h-1.5 rounded-full bg-[#F5A623] shadow-sm shadow-[#F5A623]/50" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#4A4B53]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#4A4B53]" />
          </div>
        </section>

        {/* ========================================================= */}
        {/* 3. TRENDING (RENAMED FROM POPULAR & TRENDING FOOD)        */}
        {/* ========================================================= */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[18px] font-bold uppercase tracking-wider text-white">
              TRENDING
            </h3>
            <span className="text-[12px] text-[#9CA3AF]">Chef's handcrafted dishes</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {filteredFoods.map((food) => (
              <div
                key={food.id}
                onClick={() => setCustomizingFood(food)}
                className="group p-3.5 rounded-2xl bg-[#14141E] border border-white/[0.08] hover:border-white/20 transition-all cursor-pointer flex flex-col justify-between shadow-md relative overflow-hidden"
              >
                {/* Badges with 12px inset margin */}
                {food.id === 'food_1' ? (
                  <span className="absolute top-3 right-3 z-10 px-2.5 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-[9px] font-bold text-amber-300 border border-amber-400/30 flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5" /> VIDEO
                  </span>
                ) : food.isPopular ? (
                  <span className="absolute top-3 right-3 z-10 px-2.5 py-0.5 rounded-full bg-[#E23744] text-white text-[9px] font-bold shadow-sm">
                    POPULAR
                  </span>
                ) : null}

                {/* Uniform Image Container */}
                <div className="w-full h-32 rounded-xl overflow-hidden relative mb-2.5 bg-black/40">
                  <img
                    src={food.imageUrl}
                    alt={food.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute bottom-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-sm text-[10px] text-white border border-white/10">
                    <Clock className="w-3 h-3 text-neutral-400" />
                    {food.preparationTimeMins}m
                  </div>
                </div>

                {/* Details strictly aligned */}
                <div className="space-y-1">
                  <h4 className="text-[15px] font-semibold text-white line-clamp-1 group-hover:text-neutral-200 transition-colors">
                    {food.name}
                  </h4>
                  <p className="text-[12px] text-[#9CA3AF] line-clamp-1">
                    {food.ingredients.join(', ')}
                  </p>

                  <div className="flex items-center justify-between pt-1">
                    <div>
                      <span className="text-sm font-bold text-white font-mono">
                        ${(food.discountPrice || food.price).toFixed(2)}
                      </span>
                      {food.discountPrice && (
                        <span className="text-[11px] text-[#9CA3AF] line-through ml-1.5 font-mono">
                          ${food.price.toFixed(2)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCustomizingFood(food);
                      }}
                      className="p-1.5 rounded-xl bg-[#E23744] text-white hover:bg-[#d02936] active:scale-95 transition-all shadow-md"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ========================================================= */}
        {/* 4. NEARBY (RENAMED FROM NEARBY FOOD KITCHENS)             */}
        {/* ========================================================= */}
        <section className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <h3 className="text-[18px] font-bold uppercase tracking-wider text-white">
              NEARBY
            </h3>
            <span className="text-xs font-medium text-[#9CA3AF]">
              {filteredShops.length} Available
            </span>
          </div>

          {/* Cards Spacing: 16px vertical gap between cards */}
          <div className="space-y-4">
            {filteredShops.map((shop) => (
              <Link
                key={shop.id}
                href={`/shop/${shop.slug}`}
                className="group block rounded-2xl bg-[#14141E] border border-white/[0.08] hover:border-white/20 transition-all overflow-hidden shadow-md"
              >
                {/* Banner & Logo */}
                <div className="relative h-36 w-full overflow-hidden bg-black/40">
                  <img
                    src={shop.bannerUrl}
                    alt={shop.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                  {/* Badges Alignment: 12px inset padding from image border */}
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold shadow-sm">
                      OPEN
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-white text-[10px] font-medium flex items-center gap-1 border border-white/10">
                      <Clock className="w-3 h-3 text-amber-400" />
                      {shop.estimatedDeliveryMins} mins
                    </span>
                  </div>

                  {/* Logo overlay */}
                  <div className="absolute -bottom-2 right-3 w-11 h-11 rounded-xl overflow-hidden border-2 border-[#14141E] shadow-md bg-black">
                    <img src={shop.logoUrl} alt={shop.name} className="w-full h-full object-cover" />
                  </div>
                </div>

                {/* Shop Meta Details */}
                <div className="p-3.5 space-y-1.5">
                  {/* Rating Alignment with Title strictly straight */}
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-[15px] font-semibold text-white group-hover:text-neutral-200 transition-colors truncate">
                      {shop.name}
                    </h4>
                    <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 text-xs font-bold border border-emerald-500/20 flex-shrink-0">
                      <Star className="w-3 h-3 fill-current" />
                      <span>{shop.rating}</span>
                    </div>
                  </div>

                  {/* Sub-description: 12px font size, line-clamp: 1, muted gray */}
                  <p className="text-[12px] text-[#9CA3AF] line-clamp-1 leading-relaxed">
                    {shop.description}
                  </p>

                  {/* Clean Single-line Metadata with dot separator • */}
                  <div className="flex items-center gap-2 pt-1 text-[12px] text-[#9CA3AF] border-t border-white/[0.06]">
                    <span className="flex items-center gap-1 text-neutral-300">
                      <Bike className="w-3.5 h-3.5 text-neutral-400" />
                      ${shop.baseDeliveryFee.toFixed(2)} delivery
                    </span>
                    <span>•</span>
                    <span>{shop.estimatedDeliveryMins} mins</span>
                    <span>•</span>
                    <span className="truncate">{shop.area}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* Food Customizer Sheet Modal */}
      <FoodCustomizerModal
        food={customizingFood}
        isOpen={!!customizingFood}
        onClose={() => setCustomizingFood(null)}
      />
    </CustomerShell>
  );
}
