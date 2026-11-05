'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { ArrowLeft, Heart, Minus, Plus, Check, AlertCircle, Clock } from 'lucide-react';
import { FoodItem, FoodCustomizationOption } from '@/types';
import { useCartStore } from '@/lib/store';

interface FoodCustomizerModalProps {
  food: FoodItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function FoodCustomizerModal({ food, isOpen, onClose }: FoodCustomizerModalProps) {
  const { addItem } = useCartStore();

  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<{ [groupId: string]: FoodCustomizationOption[] }>({});
  const [removedIngredients, setRemovedIngredients] = useState<string[]>([]);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  // Touch/Mouse Press & Hold State for Zoom & Glass Slide Down
  const [isHeroPressed, setIsHeroPressed] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  // Initialize state when modal opens
  useEffect(() => {
    if (!food) return;
    setQuantity(1);
    setRemovedIngredients([]);
    setSpecialInstructions('');
    setIsAdded(false);
    setIsHeroPressed(false);
    setIsDescExpanded(false);
    setValidationError(null);

    const initialOpts: { [groupId: string]: FoodCustomizationOption[] } = {};
    food.addonGroups?.forEach((group) => {
      initialOpts[group.id] = [];
    });
    setSelectedOptions(initialOpts);
  }, [food]);

  // Calculate dynamic price based on base price, selected options, and quantity
  const { unitPrice, totalPrice } = useMemo(() => {
    if (!food) return { unitPrice: 0, totalPrice: 0 };
    const base = food.discountPrice || food.price;
    let extra = 0;

    Object.values(selectedOptions).forEach((opts) => {
      opts.forEach((opt) => {
        extra += opt.additionalPrice;
      });
    });

    const singleUnitPrice = Number((base + extra).toFixed(2));
    const finalTotal = Number((singleUnitPrice * quantity).toFixed(2));
    return { unitPrice: singleUnitPrice, totalPrice: finalTotal };
  }, [food, selectedOptions, quantity]);

  if (!isOpen || !food) return null;

  // Option toggle handler
  const handleOptionToggle = (
    groupId: string,
    option: FoodCustomizationOption,
    allowMultiple: boolean,
    maxSelection: number = 99
  ) => {
    setValidationError(null);

    setSelectedOptions((prev) => {
      const currentList = prev[groupId] || [];
      const isAlreadySelected = currentList.some((o) => o.id === option.id);

      if (!allowMultiple) {
        if (isAlreadySelected) {
          return { ...prev, [groupId]: [] };
        }
        return { ...prev, [groupId]: [option] };
      }

      if (isAlreadySelected) {
        return { ...prev, [groupId]: currentList.filter((o) => o.id !== option.id) };
      } else {
        if (currentList.length >= maxSelection) return prev;
        return { ...prev, [groupId]: [...currentList, option] };
      }
    });
  };

  const handleToggleRemoveIngredient = (ing: string) => {
    setRemovedIngredients((prev) =>
      prev.includes(ing) ? prev.filter((i) => i !== ing) : [...prev, ing]
    );
  };

  const validateRequiredGroups = (): boolean => {
    if (!food.addonGroups) return true;
    for (const group of food.addonGroups) {
      if (group.isRequired) {
        const selected = selectedOptions[group.id] || [];
        if (selected.length === 0) {
          setValidationError(`Please select an option for "${group.name}".`);
          return false;
        }
      }
    }
    setValidationError(null);
    return true;
  };

  const handleAddToCart = () => {
    if (!validateRequiredGroups()) return;

    const flatCustomizations: any[] = [];
    food.addonGroups?.forEach((grp) => {
      const selected = selectedOptions[grp.id] || [];
      selected.forEach((opt) => {
        flatCustomizations.push({
          groupId: grp.id,
          groupName: grp.name,
          optionId: opt.id,
          optionName: opt.name,
          price: opt.additionalPrice,
        });
      });
    });

    addItem({
      foodItem: food,
      quantity,
      selectedSize: flatCustomizations.find((c) => c.groupName.toLowerCase().includes('size'))?.optionName,
      customizations: flatCustomizations,
      removedIngredients,
      specialInstructions: specialInstructions.trim() || undefined,
      unitPrice,
      totalPrice,
    });

    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
      onClose();
    }, 400);
  };

  // Hero press & hold handlers
  const handleHeroPressStart = (e: React.MouseEvent | React.TouchEvent) => {
    if ((e.target as HTMLElement).closest('.icon-btn')) return;
    setIsHeroPressed(true);
  };

  const handleHeroPressEnd = () => {
    setIsHeroPressed(false);
  };

  const deliveryTimeDisplay = `${food.preparationTimeMins || 18} mins`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-md p-0 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
      style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif' }}
    >
      {/* ============================================================== */}
      {/* MOBILE DEVICE FRAME (MAX 390px MATCHING EXACT SPEC)            */}
      {/* ============================================================== */}
      <div
        className="w-full max-w-[390px] bg-[#0D0D12] rounded-t-[32px] sm:rounded-[32px] overflow-hidden shadow-[0_25px_50px_rgba(0,0,0,0.95)] border border-white/[0.08] relative flex flex-col max-h-[92vh] mx-auto select-none"
        onClick={(e) => e.stopPropagation()}
        style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif' }}
      >
        {/* ============================================================ */}
        {/* HERO CONTAINER WITH TOUCH/PRESS & HOLD ZOOM EFFECT           */}
        {/* ============================================================ */}
        <div
          className={`relative w-full h-[270px] overflow-hidden cursor-pointer select-none group ${
            isHeroPressed ? 'pressed' : ''
          }`}
          style={{ touchAction: 'manipulation' }}
          onMouseDown={handleHeroPressStart}
          onMouseUp={handleHeroPressEnd}
          onMouseLeave={handleHeroPressEnd}
          onTouchStart={handleHeroPressStart}
          onTouchEnd={handleHeroPressEnd}
          onTouchCancel={handleHeroPressEnd}
        >
          {/* Hero Image with Zoom Transition */}
          <img
            src={food.imageUrl}
            alt={food.name}
            className="w-full h-full object-cover block origin-center"
            style={{
              transform: isHeroPressed ? 'scale(1.2)' : 'scale(1)',
              transition: 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)',
            }}
          />

          {/* ── f/1.2 Bokeh Depth-of-Field Blur Overlay ─────────────────
               Sharp centre, soft creamy edges — mimics ultra-fast f/1.2 lens.
               Layer 1: Radial mask keeps the food subject sharp in the middle
               Layer 2: Frosted glass (backdrop-filter) blurs what leaks through
               The two layers transition together on press for a cinematic feel. */}

          {/* Layer 1 – Edge bokeh vignette (radial gradient mask + blur) */}
          <div
            className="absolute inset-0 pointer-events-none z-[1]"
            style={{
              background:
                'radial-gradient(ellipse 62% 55% at 50% 44%, transparent 0%, rgba(8,8,14,0.18) 55%, rgba(8,8,14,0.72) 100%)',
              backdropFilter: 'blur(0px)',
            }}
          />

          {/* Layer 2 – Frosted glass sheet that intensifies toward edges */}
          <div
            className="absolute inset-0 pointer-events-none z-[2]"
            style={{
              /* Outer ring gets ~12px blur; inner centre stays clear */
              background:
                'radial-gradient(ellipse 55% 50% at 50% 44%, transparent 0%, rgba(255,255,255,0.015) 60%, rgba(255,255,255,0.06) 100%)',
              backdropFilter: 'blur(12px) saturate(130%) brightness(0.88)',
              WebkitBackdropFilter: 'blur(12px) saturate(130%) brightness(0.88)',
              /* Mask so blur only affects edges, not the subject */
              WebkitMaskImage:
                'radial-gradient(ellipse 58% 52% at 50% 44%, transparent 38%, black 80%)',
              maskImage:
                'radial-gradient(ellipse 58% 52% at 50% 44%, transparent 38%, black 80%)',
              transition: 'opacity 0.45s ease',
              opacity: isHeroPressed ? 0 : 1,
            }}
          />

          {/* Top Actions Floating Buttons */}
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-20 pointer-events-none">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="icon-btn pointer-events-auto w-9 h-9 rounded-full bg-[#0D0D12]/45 backdrop-blur-md border border-white/15 text-white flex items-center justify-center hover:bg-black/60 active:scale-95 transition-all shadow-lg"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsLiked(!isLiked);
              }}
              className={`icon-btn pointer-events-auto w-9 h-9 rounded-full backdrop-blur-md border shadow-lg active:scale-95 transition-all flex items-center justify-center ${
                isLiked
                  ? 'bg-[#FF4D4D] text-white border-[#FF4D4D]'
                  : 'bg-[#0D0D12]/45 text-white border-white/15 hover:bg-black/60'
              }`}
              title={isLiked ? 'Unlike' : 'Favorite'}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Exact Amber-Brown Frosted Glass Card Overlay */}
          <div
            className={`absolute bottom-0 left-0 right-0 w-full z-10 px-5 pt-4 pb-4 transition-all rounded-t-[20px] ${
              isHeroPressed ? 'translate-y-[110%] opacity-0' : 'translate-y-0 opacity-100'
            }`}
            style={{
              background: 'linear-gradient(180deg, rgba(115, 55, 12, 0.72) 0%, rgba(85, 38, 8, 0.90) 100%)',
              backdropFilter: 'blur(20px) saturate(180%)',
              WebkitBackdropFilter: 'blur(20px) saturate(180%)',
              borderTop: '1px solid rgba(255, 180, 120, 0.22)',
              transition: 'transform 0.45s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.4s ease',
            }}
          >
            {/* Header: Title and Price */}
            <div className="flex items-center justify-between mb-1">
              <h2
                className="text-[20px] font-bold text-white tracking-[-0.3px] leading-tight line-clamp-1"
              >
                {food.name}
              </h2>
              <div className="text-[20px] font-bold text-white font-mono shrink-0 ml-3">
                <span className="text-[#FF4D4D]">$</span>
                {unitPrice.toFixed(2)}
              </div>
            </div>

            {/* Subtitle on Left & Delivery Time on Right (Divider Line Removed) */}
            <div className="flex items-center justify-between gap-2.5 mt-1">
              <p className="text-[13px] text-white/65 truncate flex-1 min-w-0">
                {food.description?.split('.')[0] || 'Hot & Fresh Gourmet Dish'}
              </p>

              {/* Delivery Time Badge on Right Side */}
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/95 shrink-0 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/15 shadow-sm">
                <Clock className="w-3.5 h-3.5 text-white/80 shrink-0" />
                <span>{deliveryTimeDisplay}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* OPTIONS BODY & SCROLLABLE CONTENT                            */}
        {/* ============================================================ */}
        <div className="p-5 space-y-5 overflow-y-auto max-h-[calc(90vh-340px)] scrollbar-none">
          {/* Description Text with Read More */}
          <p className="text-[13px] leading-[1.5] text-[#8E8E93]">
            {isDescExpanded || food.description.length <= 110 ? (
              food.description
            ) : (
              <>
                {food.description.slice(0, 110)}...{' '}
                <span
                  onClick={() => setIsDescExpanded(true)}
                  className="text-[#FF4D4D] font-medium cursor-pointer hover:underline"
                >
                  read more
                </span>
              </>
            )}
            {isDescExpanded && food.description.length > 110 && (
              <span
                onClick={() => setIsDescExpanded(false)}
                className="text-[#FF4D4D] font-medium cursor-pointer hover:underline ml-1"
              >
                show less
              </span>
            )}
          </p>

          {/* Validation Notice */}
          {validationError && (
            <div className="px-3.5 py-2.5 rounded-[12px] bg-[#FF4D4D]/15 border border-[#FF4D4D]/40 text-[#FF4D4D] text-[12px] flex items-center justify-between animate-in fade-in">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{validationError}</span>
              </div>
              <button
                type="button"
                onClick={() => setValidationError(null)}
                className="text-[#FF4D4D] hover:text-white ml-2 text-xs font-bold"
              >
                ✕
              </button>
            </div>
          )}

          {/* Add-on Groups */}
          {food.addonGroups?.map((group) => {
            const currentSelected = selectedOptions[group.id] || [];

            return (
              <div key={group.id} className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span
                    className="text-[13px] font-semibold text-white"
                  >
                    {group.name}
                  </span>
                  <span
                    className={`text-[11px] ${
                      group.isRequired ? 'text-[#FF4D4D] font-semibold' : 'text-[#6E6E7A]'
                    }`}
                  >
                    {group.isRequired
                      ? 'Required'
                      : group.allowMultiple && group.maxSelection
                      ? `Optional (0/${group.maxSelection})`
                      : 'Optional'}
                  </span>
                </div>

                <div className="space-y-2">
                  {group.options.map((option) => {
                    const isSelected = currentSelected.some((o) => o.id === option.id);

                    return (
                      <div
                        key={option.id}
                        onClick={() =>
                          handleOptionToggle(
                            group.id,
                            option,
                            group.allowMultiple,
                            group.maxSelection
                          )
                        }
                        className={`flex items-center justify-between p-3 sm:py-3 sm:px-3.5 rounded-[12px] cursor-pointer transition-all border select-none ${
                          isSelected
                            ? 'bg-[#1A1A24] border-white/10 text-white'
                            : 'bg-[#14141C] border-white/[0.04] text-[#E1E1E6] hover:bg-[#1A1A24] hover:border-white/10'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-[18px] h-[18px] flex items-center justify-center transition-all ${
                              group.allowMultiple ? 'rounded-[4px]' : 'rounded-full'
                            } ${
                              isSelected
                                ? 'bg-[#FF4D4D] border-[#FF4D4D]'
                                : 'border-[1.5px] border-[#484856] bg-transparent'
                            }`}
                          >
                            {isSelected && (
                              group.allowMultiple ? (
                                <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
                              ) : (
                                <div className="w-1.5 h-1.5 rounded-full bg-white" />
                              )
                            )}
                          </div>
                          <span className="text-[13px] font-medium text-[#E1E1E6]">
                            {option.name}
                          </span>
                        </div>

                        <span className="text-[13px] text-[#A0A0AB] font-mono">
                          {option.additionalPrice > 0 ? `+$${option.additionalPrice.toFixed(2)}` : 'Free'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Don't Want Something? (Remove Ingredients) */}
          {food.removableIngredients && food.removableIngredients.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span
                  className="text-[13px] font-semibold text-white"
                >
                  Don't Want Something?
                </span>
                <span className="text-[11px] text-[#6E6E7A]">Optional</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {food.removableIngredients.map((ing) => {
                  const isRemoved = removedIngredients.includes(ing);
                  return (
                    <button
                      type="button"
                      key={ing}
                      onClick={() => handleToggleRemoveIngredient(ing)}
                      className={`px-3 py-1.5 rounded-full text-[12px] border transition-all select-none ${
                        isRemoved
                          ? 'bg-[#FF4D4D]/15 border-[#FF4D4D] text-white line-through'
                          : 'bg-[#14141C] border-white/[0.06] text-[#A0A0AB] hover:text-white hover:border-white/20'
                      }`}
                    >
                      No {ing}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Special Kitchen Instructions */}
          <div className="space-y-2.5">
            <span
              className="text-[13px] font-semibold text-white"
            >
              Special Kitchen Note
            </span>
            <input
              type="text"
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="e.g. Cut in halves, sauce on the side..."
              className="w-full px-3.5 py-2.5 rounded-[12px] bg-[#14141C] border border-white/[0.06] text-[13px] text-[#E1E1E6] placeholder:text-[#6E6E7A] focus:outline-none focus:border-[#FF4D4D] transition-colors"
            />
          </div>
        </div>

        {/* ============================================================ */}
        {/* ACTION BAR (QUANTITY & ADD TO CART CTA)                      */}
        {/* ============================================================ */}
        <div className="p-4 border-t border-white/[0.06] bg-[#0D0D12] flex items-center gap-2.5">
          {/* Quantity Stepper */}
          <div className="flex items-center bg-[#14141C] border border-white/[0.08] rounded-[14px] p-0.5">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-[34px] h-[34px] flex items-center justify-center text-white text-base hover:bg-white/5 rounded-[10px] active:scale-95 transition-all"
              title="Decrease"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-6 text-center text-sm font-semibold text-white font-mono">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="w-[34px] h-[34px] flex items-center justify-center text-white text-base hover:bg-white/5 rounded-[10px] active:scale-95 transition-all"
              title="Increase"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Add to Order CTA Button */}
          <button
            type="button"
            onClick={handleAddToCart}
            className="flex-1 h-[42px] sm:h-[44px] bg-[#FF4D4D] hover:bg-[#E63939] text-white rounded-[14px] px-4 text-sm font-semibold flex items-center justify-between shadow-lg active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>{isAdded ? 'Added to order!' : `Add ${quantity} to order`}</span>
            <span className="font-mono font-bold">${totalPrice.toFixed(2)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}