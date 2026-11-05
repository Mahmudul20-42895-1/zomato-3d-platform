'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ShoppingBag,
  Star,
  ChevronRight,
  X
} from 'lucide-react';
import CustomerShell from '@/components/customer/CustomerShell';
import CustomerAuthModal from '@/components/customer/CustomerAuthModal';
import { useOrderStore, useAuthStore } from '@/lib/store';
import { MOCK_REVIEWS } from '@/lib/mock-data';
import { Review, Order } from '@/types';

export default function OrdersPage() {
  const router = useRouter();
  const { orders } = useOrderStore();
  const { currentUser, isAuthenticated } = useAuthStore();

  const [reviewsList, setReviewsList] = useState<Review[]>(MOCK_REVIEWS);
  const [reviewingOrder, setReviewingOrder] = useState<Order | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Review Form States
  const [foodRating, setFoodRating] = useState(5);
  const [tasteRating, setTasteRating] = useState(5);
  const [packagingRating, setPackagingRating] = useState(5);
  const [deliveryRating, setDeliveryRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittedReviewSuccess, setSubmittedReviewSuccess] = useState(false);

  // Filter orders for current logged-in user
  const displayOrders = currentUser
    ? orders.filter((o) => o.customerId === currentUser.id || !o.customerId || currentUser.id === 'user_cust_1')
    : [];

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingOrder || !currentUser) return;

    const newRev: Review = {
      id: 'rev_' + Date.now(),
      orderId: reviewingOrder.id,
      orderNumber: reviewingOrder.orderNumber,
      customerId: currentUser.id,
      customerName: currentUser.fullName,
      customerAvatar: currentUser.avatarUrl,
      shopId: reviewingOrder.shopId,
      driverId: reviewingOrder.assignedDriverId,
      foodRating,
      deliveryRating,
      tasteRating,
      packagingRating,
      comment: comment.trim() || 'Exceptional experience! Packaging was sturdy and food was delicious.',
      photos: ['https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400'],
      isVerifiedPurchase: true,
      createdAt: new Date().toISOString(),
    };

    setReviewsList([newRev, ...reviewsList]);
    setSubmittedReviewSuccess(true);
    setTimeout(() => {
      setReviewingOrder(null);
      setSubmittedReviewSuccess(false);
      setComment('');
    }, 1200);
  };

  return (
    <CustomerShell>
      <div
        className="flex-1 flex flex-col bg-[#121418]"
        style={{ fontFamily: '"Times New Roman", Times, serif' }}
      >
        {/* Header */}
        <div className="p-4 border-b border-[#2D313E] flex items-center justify-between bg-[#121418]">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/')}
              className="p-2 rounded-full bg-[#1C1F26] border border-[#2D313E] text-[#F3F4F6] hover:border-white/20 transition-all"
              title="Back to home"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-[18px] font-bold text-[#F3F4F6]">Your Orders & History</h1>
              <p className="text-[12px] text-[#9CA3AF]">Track and review past meals</p>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-4 pb-24">
          {/* If Guest: Prompt Sign In */}
          {!isAuthenticated || !currentUser ? (
            <div className="p-6 rounded-[12px] bg-[#1C1F26] border border-[#2D313E] text-center space-y-3 shadow-md">
              <div className="w-12 h-12 mx-auto rounded-[10px] bg-[#121418] text-[#E53E3E] border border-[#2D313E] flex items-center justify-center">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-[18px] font-bold text-[#F3F4F6]">Sign In to View Your Orders</h2>
                <p className="text-[13px] leading-[1.5] text-[#9CA3AF] mt-1">
                  Enter your email or phone number to view all previous food orders, live tracking, and review past kitchens.
                </p>
              </div>
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="px-6 py-2.5 rounded-[12px] bg-[#E53E3E] hover:bg-[#C53030] text-[#F3F4F6] font-semibold text-[13px] transition-all"
              >
                Sign In or Register
              </button>
            </div>
          ) : displayOrders.length === 0 ? (
            <div className="p-6 rounded-[12px] bg-[#1C1F26] border border-[#2D313E] text-center space-y-3">
              <p className="text-[15px] font-bold text-[#F3F4F6]">No orders placed yet</p>
              <p className="text-[13px] text-[#9CA3AF]">Browse nearby gourmet kitchens and place your first order!</p>
              <Link
                href="/"
                className="inline-block px-5 py-2.5 rounded-[12px] bg-[#E53E3E] text-white text-[13px] font-semibold"
              >
                Explore Menu
              </Link>
            </div>
          ) : (
            /* Active & Past Orders List (Uniform 16px padding & 12px border radius) */
            <div className="space-y-3">
              <h2 className="text-[13px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                Your Orders ({displayOrders.length})
              </h2>

              {displayOrders.map((order) => {
                const isDelivered = order.status === 'DELIVERED';
                const hasReviewed = reviewsList.some((r) => r.orderId === order.id);

                return (
                  <div
                    key={order.id}
                    className="p-4 rounded-[12px] bg-[#1C1F26] border border-[#2D313E] space-y-3 shadow-md"
                  >
                    <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#2D313E]">
                      <div>
                        <h3 className="text-[15px] font-bold text-[#F3F4F6]">{order.shopName}</h3>
                        <p className="text-[12px] text-[#9CA3AF] font-mono">#{order.orderNumber}</p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                          isDelivered
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : 'bg-[#E53E3E]/15 text-[#E53E3E] border border-[#E53E3E]/30'
                        }`}
                      >
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    {/* Items summary */}
                    <div className="space-y-1 text-[13px] text-[#F3F4F6]">
                      {order.items.map((i) => (
                        <div key={i.id} className="flex justify-between">
                          <span className="text-[#9CA3AF]">{i.quantity}x {i.foodName}</span>
                          <span className="font-mono text-[#F3F4F6]">${i.totalPrice.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Bill Total & Actions */}
                    <div className="flex items-center justify-between pt-2.5 border-t border-[#2D313E]">
                      <div>
                        <span className="text-[11px] text-[#9CA3AF] block">Total Paid</span>
                        <span className="text-[15px] font-bold text-[#F3F4F6] font-mono">${order.totalAmount.toFixed(2)}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/tracking/${order.id}`}
                          className="px-3 py-1.5 rounded-[8px] bg-[#121418] hover:border-white/20 text-[12px] font-semibold text-[#F3F4F6] border border-[#2D313E] flex items-center gap-1"
                        >
                          <span>Live Radar</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>

                        {isDelivered && !hasReviewed && (
                          <button
                            onClick={() => setReviewingOrder(order)}
                            className="px-3 py-1.5 rounded-[8px] bg-[#E53E3E]/15 text-[#E53E3E] hover:bg-[#E53E3E] hover:text-white border border-[#E53E3E]/30 text-[12px] font-semibold transition-all flex items-center gap-1"
                          >
                            <Star className="w-3.5 h-3.5 fill-current" />
                            <span>Rate Food</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Review Submission Modal */}
        {reviewingOrder && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm">
            <div className="w-full max-w-[430px] rounded-t-2xl sm:rounded-2xl bg-[#121418] border border-[#2D313E] shadow-2xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#2D313E]">
                <div>
                  <h3 className="text-[18px] font-bold text-[#F3F4F6]">
                    Rate {reviewingOrder.shopName}
                  </h3>
                  <p className="text-[12px] text-[#9CA3AF]">Order #{reviewingOrder.orderNumber}</p>
                </div>
                <button
                  onClick={() => setReviewingOrder(null)}
                  className="p-1.5 rounded-full bg-[#1C1F26] border border-[#2D313E] text-[#9CA3AF] hover:text-[#F3F4F6]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {submittedReviewSuccess ? (
                <div className="p-6 text-center space-y-2">
                  <div className="w-12 h-12 mx-auto rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    ✓
                  </div>
                  <h4 className="text-[16px] font-bold text-[#F3F4F6]">Thank You!</h4>
                  <p className="text-[13px] text-[#9CA3AF]">Your verified review has been published.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-3.5 text-[13px]">
                  <div>
                    <label className="text-[12px] text-[#9CA3AF] block mb-1">Overall Food Quality</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          type="button"
                          key={s}
                          onClick={() => setFoodRating(s)}
                          className={`p-2 rounded-[8px] border flex-1 text-center font-bold ${
                            foodRating >= s
                              ? 'bg-amber-500 text-black border-amber-500'
                              : 'bg-[#1C1F26] border-[#2D313E] text-[#9CA3AF]'
                          }`}
                        >
                          ★ {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[12px] text-[#9CA3AF] block mb-1">Comments / Experience</label>
                    <textarea
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your experience about food quality, packaging and taste..."
                      className="w-full px-3 py-2 rounded-[8px] bg-[#1C1F26] border border-[#2D313E] text-[#F3F4F6] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#E53E3E]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-[12px] bg-[#E53E3E] hover:bg-[#C53030] text-white font-semibold text-[14px] transition-all"
                  >
                    Submit Verified Review
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Customer Auth Modal */}
        <CustomerAuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
        />
      </div>
    </CustomerShell>
  );
}