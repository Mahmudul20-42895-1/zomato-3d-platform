'use client';

import React, { useState, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search, Bookmark, MapPin } from 'lucide-react';
import CustomerShell from '@/components/customer/CustomerShell';
import { useShopCatalogStore } from '@/lib/store';

function ExploreRestaurantsContent() {
  const searchParams = useSearchParams();
  const showSavedOnly = searchParams.get('tab') === 'favorites';

  const [searchTerm, setSearchTerm] = useState('');
  const { shops, savedShopIds, toggleBookmark } = useShopCatalogStore();

  const filteredShops = useMemo(() => {
    return shops.filter((shop) => {
      if (showSavedOnly && !savedShopIds.includes(shop.id)) {
        return false;
      }

      if (!searchTerm.trim()) return true;

      const term = searchTerm.toLowerCase();
      const matchName = shop.name.toLowerCase().includes(term);
      const matchArea = shop.area?.toLowerCase().includes(term) || shop.city?.toLowerCase().includes(term);
      const matchTags = shop.tags?.some((t) => t.toLowerCase().includes(term));
      const matchDesc = shop.description?.toLowerCase().includes(term);

      return matchName || matchArea || matchTags || matchDesc;
    });
  }, [shops, savedShopIds, showSavedOnly, searchTerm]);

  return (
    <CustomerShell>
      <div
        className="flex-1 flex flex-col bg-[#121418] min-h-screen text-[#F3F4F6] pb-[110px]"
        style={{ fontFamily: '"Inter", sans-serif' }}
      >
        {/* Top Header */}
        <div className="pt-6 px-4 pb-3 space-y-4 max-w-4xl mx-auto w-full">
          <div className="flex items-center justify-between">
            <h1
              className="text-[24px] sm:text-[26px] font-bold tracking-tight text-[#F3F4F6]"
              style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
            >
              {showSavedOnly ? 'Saved Restaurants' : 'Restaurants'}
            </h1>
            <span className="text-[12px] text-[#9CA3AF]">
              {filteredShops.length} {filteredShops.length === 1 ? 'place' : 'places'}
            </span>
          </div>

          {/* Search Bar matching screenshot */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search restaurants, cafes, or bakeries..."
              className="w-full pl-10 pr-4 py-3 rounded-[12px] bg-[#1C1F26] border border-[#2D313E] text-[13px] text-[#F3F4F6] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#E53E3E] transition-colors"
            />
          </div>
        </div>

        {/* Restaurant Cards List */}
        <div className="px-4 py-2 space-y-4 max-w-4xl mx-auto w-full">
          {filteredShops.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#1C1F26] border border-[#2D313E] flex items-center justify-center text-[#9CA3AF]">
                <Search className="w-6 h-6" />
              </div>
              <h3
                className="text-[16px] font-bold text-[#F3F4F6]"
                style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
              >
                No restaurants found
              </h3>
              <p className="text-[13px] text-[#9CA3AF] max-w-xs mx-auto">
                {showSavedOnly
                  ? 'You haven’t bookmarked any restaurants yet. Tap the bookmark icon on any restaurant card to save it.'
                  : `No results for "${searchTerm}". Try searching for "Pizzeria", "Bistro", or "Burger".`}
              </p>
            </div>
          ) : (
            filteredShops.map((shop) => {
              const isSaved = savedShopIds.includes(shop.id);
              const cuisineText = shop.tags && shop.tags.length > 0
                ? shop.tags.slice(0, 3).join(', ')
                : 'Cafe, Fast Food, Gourmet';

              return (
                <div
                  key={shop.id}
                  className="rounded-[18px] bg-[#1C1F26] border border-[#2D313E] overflow-hidden hover:border-[#E53E3E]/40 transition-all shadow-lg group relative"
                >
                  {/* Facade Image container */}
                  <Link href={`/shop/${shop.slug}`} className="block relative w-full h-52 sm:h-60 bg-[#121418] overflow-hidden">
                    <img
                      src={shop.bannerUrl || shop.logoUrl}
                      alt={shop.name}
                      className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${
                        !shop.isOpen ? 'filter brightness-75' : ''
                      }`}
                    />

                    {/* Gradient overlay for depth */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />

                    {/* Store Open / Closed Status Badge (VIDEO badge completely removed) */}
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      {shop.isOpen ? (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-600/95 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider shadow">
                          Open Now
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-rose-600/95 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider shadow flex items-center gap-1">
                          Closed {shop.allowAdvanceOrder ? '• Advance Order' : ''}
                        </span>
                      )}
                    </div>
                  </Link>

                  {/* Card Content Footer */}
                  <div className="p-4 space-y-1 relative">
                    <div className="flex items-start justify-between gap-3">
                      <Link href={`/shop/${shop.slug}`} className="block flex-1 min-w-0">
                        <h2
                          className="text-[17px] font-bold text-[#F3F4F6] truncate group-hover:text-white transition-colors"
                          style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
                        >
                          {shop.name}
                        </h2>
                        <p className="text-[13px] text-[#9CA3AF] mt-0.5 truncate">
                          {cuisineText}
                        </p>
                      </Link>

                      {/* Bookmark Icon Button */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleBookmark(shop.id);
                        }}
                        className={`p-2 rounded-full border transition-all ${
                          isSaved
                            ? 'bg-[#E53E3E] text-white border-[#E53E3E]'
                            : 'bg-[#121418] text-[#9CA3AF] border-[#2D313E] hover:text-[#F3F4F6] hover:border-white/20'
                        }`}
                        title={isSaved ? 'Remove Bookmark' : 'Bookmark Restaurant'}
                      >
                        <Bookmark
                          className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`}
                        />
                      </button>
                    </div>

                    {/* Distance & Delivery info (Minimal without emojis) */}
                    <div className="pt-1 flex items-center text-[13px] text-[#9CA3AF]">
                      <MapPin className="w-3.5 h-3.5 inline mr-1 text-[#9CA3AF] flex-shrink-0" />
                      <span>{(shop.distanceText || '1.2 km away • Free Delivery').replace(/^[^\w\d]+/, '')}</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </CustomerShell>
  );
}

export default function ExploreRestaurantsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#121418] text-[#9CA3AF] p-6">Loading restaurants...</div>}>
      <ExploreRestaurantsContent />
    </Suspense>
  );
}