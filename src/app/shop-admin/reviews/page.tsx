'use client';

import React, { useState } from 'react';
import { Star, MessageSquare, CheckCircle2, CornerDownRight, ThumbsUp, Send } from 'lucide-react';
import { MOCK_REVIEWS } from '@/lib/mock-data';
import { Review } from '@/types';

export default function ShopAdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>(MOCK_REVIEWS);
  const [replyInput, setReplyInput] = useState<{ [revId: string]: string }>({});

  const handleSendReply = (revId: string) => {
    const text = replyInput[revId];
    if (!text) return;

    setReviews(
      reviews.map((r) =>
        r.id === revId
          ? {
              ...r,
              shopReply: text,
            }
          : r
      )
    );

    setReplyInput({ ...replyInput, [revId]: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div>
          <h1 className="text-xl font-extrabold text-white">Customer Reviews & Ratings</h1>
          <p className="text-xs text-neutral-400">
            View verified diner ratings and publish official chef replies.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold">
          <Star className="w-4 h-4 fill-current" />
          <span>Average Store Rating: 4.9 (482 reviews)</span>
        </div>
      </div>

      <div className="space-y-4">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className="p-5 rounded-3xl bg-[#141823] border border-white/5 space-y-3 shadow-xl text-xs"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-black/40 border border-white/10">
                  <img src={rev.customerAvatar} alt={rev.customerName} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="font-bold text-white">{rev.customerName}</h3>
                  <p className="text-[10px] text-neutral-400">Order #{rev.orderNumber}</p>
                </div>
              </div>

              <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-500/20 text-emerald-400 font-extrabold">
                <Star className="w-3.5 h-3.5 fill-current" />
                {rev.foodRating}.0
              </div>
            </div>

            <div className="flex gap-4 text-[11px] text-neutral-400 bg-black/20 p-2.5 rounded-2xl">
              <span>Taste: ⭐ {rev.tasteRating}/5</span>
              <span>Packaging: ⭐ {rev.packagingRating}/5</span>
              <span>Courier: ⭐ {rev.deliveryRating}/5</span>
            </div>

            <p className="text-neutral-300 leading-relaxed">{rev.comment}</p>

            {/* Existing Reply */}
            {rev.shopReply && (
              <div className="p-3 rounded-2xl bg-white/5 border-l-2 border-emerald-500 text-xs space-y-1">
                <span className="font-bold text-emerald-400 flex items-center gap-1">
                  <CornerDownRight className="w-3.5 h-3.5" />
                  Chef & Management Response:
                </span>
                <p className="text-neutral-300 pl-4">{rev.shopReply}</p>
              </div>
            )}

            {/* Reply Input Box */}
            {!rev.shopReply && (
              <div className="flex gap-2 pt-2 border-t border-white/5">
                <input
                  type="text"
                  value={replyInput[rev.id] || ''}
                  onChange={(e) => setReplyInput({ ...replyInput, [rev.id]: e.target.value })}
                  placeholder="Type a polite response to this diner..."
                  className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-white placeholder:text-neutral-500 focus:outline-none focus:border-emerald-500"
                />
                <button
                  onClick={() => handleSendReply(rev.id)}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold flex items-center gap-1.5 shadow-md"
                >
                  <Send className="w-3.5 h-3.5" />
                  Reply
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
