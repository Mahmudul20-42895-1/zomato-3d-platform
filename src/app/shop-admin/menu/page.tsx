'use client';

import React, { useState, useMemo, useRef } from 'react';
import {
  Plus,
  Trash2,
  Edit,
  Sparkles,
  CheckCircle2,
  XCircle,
  Upload,
  Search,
  Filter,
  X,
  Star,
  Tag,
  AlertCircle,
  Layers,
  Image as ImageIcon,
  Loader2
} from 'lucide-react';
import { useShopCatalogStore } from '@/lib/store';
import { FoodItem, SpicyLevel } from '@/types';

// Helper to remove any emojis from text for a clean, minimal, professional aesthetic
const cleanEmoji = (text: string) => {
  if (!text) return '';
  return text
    .replace(/[\uD83C-\uDBFF\uDC00-\uDFFF]+/g, '')
    .replace(/[\u2600-\u26FF\u2700-\u27BF]/g, '')
    .trim();
};

export default function ShopAdminMenuPage() {
  const {
    shops,
    activeShopId,
    foods,
    categories,
    addFood,
    updateFood,
    deleteFood,
    toggleFoodAvailability,
    toggleFoodPopular,
    addCategory,
    deleteCategory,
  } = useShopCatalogStore();

  const currentShop = shops.find((s) => s.id === activeShopId) || shops[0];

  // Filtering
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');

  // Food Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFood, setEditingFood] = useState<FoodItem | null>(null);
  const [formError, setFormError] = useState('');

  // Food Form Fields
  const [name, setName] = useState('');
  const [price, setPrice] = useState('16.99');
  const [discountPrice, setDiscountPrice] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [spicyLevel, setSpicyLevel] = useState<SpicyLevel>('NONE');
  const [isPopular, setIsPopular] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const [prepTime, setPrepTime] = useState('15');

  // Image Upload State
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [showManualUrl, setShowManualUrl] = useState(false);
  const foodImageInputRef = useRef<HTMLInputElement>(null);

  // Category Modal State (No icon/emoji field)
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  // Current Shop Foods
  const shopFoods = useMemo(() => {
    return foods.filter((f) => f.shopId === currentShop?.id);
  }, [foods, currentShop?.id]);

  // Popular items count for this shop (Max 6)
  const popularCount = useMemo(() => {
    return shopFoods.filter((f) => f.isPopular).length;
  }, [shopFoods]);

  // Filtered Foods
  const filteredFoods = useMemo(() => {
    return shopFoods.filter((f) => {
      const matchCat = selectedCat === 'all' || f.categoryId === selectedCat;
      const matchSearch =
        f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.description.toLowerCase().includes(searchTerm.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [shopFoods, selectedCat, searchTerm]);

  // Live Discount Percentage Calculation
  const calculatedDiscountPercent = useMemo(() => {
    const reg = parseFloat(price);
    const disc = parseFloat(discountPrice);
    if (!isNaN(reg) && !isNaN(disc) && reg > 0 && disc > 0 && disc < reg) {
      return Math.round(((reg - disc) / reg) * 100);
    }
    return null;
  }, [price, discountPrice]);

  const openAddModal = () => {
    setEditingFood(null);
    setName('');
    setPrice('16.99');
    setDiscountPrice('');
    setDescription('');
    setImageUrl('');
    setCategoryId(categories[0]?.id || 'cat_burgers');
    setSpicyLevel('NONE');
    setIsPopular(false);
    setIsAvailable(true);
    setPrepTime('15');
    setFormError('');
    setShowManualUrl(false);
    setIsModalOpen(true);
  };

  const openEditModal = (food: FoodItem) => {
    setEditingFood(food);
    setName(food.name);
    setPrice(food.price.toString());
    setDiscountPrice(food.discountPrice ? food.discountPrice.toString() : '');
    setDescription(food.description);
    setImageUrl(food.imageUrl);
    setCategoryId(food.categoryId);
    setSpicyLevel(food.spicyLevel);
    setIsPopular(!!food.isPopular);
    setIsAvailable(food.isAvailable);
    setPrepTime(food.preparationTimeMins.toString());
    setFormError('');
    setShowManualUrl(false);
    setIsModalOpen(true);
  };

  // Direct Picture File Upload Handler
  const handleFoodImageUpload = async (file: File) => {
    if (!file) return;
    setIsUploadingImage(true);
    setFormError('');

    try {
      // 1. Try uploading to backend API
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload-media', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.url) {
          setImageUrl(data.url);
          setIsUploadingImage(false);
          return;
        }
      }

      // 2. Fallback to FileReader DataURL
      const reader = new FileReader();
      reader.onload = () => {
        setImageUrl(reader.result as string);
        setIsUploadingImage(false);
      };
      reader.onerror = () => {
        setFormError('Failed to read image file.');
        setIsUploadingImage(false);
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      console.error(err);
      // Fallback to FileReader
      const reader = new FileReader();
      reader.onload = () => {
        setImageUrl(reader.result as string);
        setIsUploadingImage(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveFood = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!name.trim()) {
      setFormError('Food name is required.');
      return;
    }

    if (!imageUrl.trim()) {
      setFormError('Mandatory: Please upload a picture for the food item.');
      return;
    }

    const regularNum = parseFloat(price);
    if (isNaN(regularNum) || regularNum <= 0) {
      setFormError('Please enter a valid regular price.');
      return;
    }

    const discountNum = discountPrice.trim() ? parseFloat(discountPrice) : undefined;
    if (discountNum !== undefined && (isNaN(discountNum) || discountNum >= regularNum)) {
      setFormError('Discount price must be less than regular price.');
      return;
    }

    // Check popular limit
    if (isPopular && (!editingFood || !editingFood.isPopular) && popularCount >= 6) {
      setFormError('Maximum 6 items can be marked as Popular. Please unmark an existing popular item first.');
      return;
    }

    if (editingFood) {
      const result = updateFood(editingFood.id, {
        name: name.trim(),
        price: regularNum,
        discountPrice: discountNum,
        description: description.trim(),
        imageUrl: imageUrl.trim(),
        categoryId,
        spicyLevel,
        isPopular,
        isAvailable,
        preparationTimeMins: parseInt(prepTime) || 15,
      });

      if (!result.success) {
        setFormError(result.message);
        return;
      }
    } else {
      const result = addFood({
        shopId: currentShop.id,
        name: name.trim(),
        price: regularNum,
        discountPrice: discountNum,
        description: description.trim(),
        imageUrl: imageUrl.trim(),
        categoryId,
        spicyLevel,
        isPopular,
        isAvailable,
        preparationTimeMins: parseInt(prepTime) || 15,
        ingredients: ['Fresh ingredients'],
        removableIngredients: [],
      });

      if (!result.success) {
        setFormError(result.message);
        return;
      }
    }

    setIsModalOpen(false);
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = cleanEmoji(newCatName);
    if (!cleanName) return;

    addCategory({
      name: cleanName,
      shopId: currentShop.id,
    });

    setNewCatName('');
    setIsCatModalOpen(false);
  };

  return (
    <div className="space-y-6 max-w-6xl pb-20">
      {/* Top Header */}
      <div className="pb-3 border-b border-white/5 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-white">Menu & Food Catalog Management</h1>
          <p className="text-xs text-neutral-400">
            Create unlimited categories, upload dishes with direct picture uploads, auto discount calculations, and manage popular items.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsCatModalOpen(true)}
            className="px-3.5 py-2 rounded-2xl bg-neutral-800 hover:bg-neutral-700 text-white font-bold text-xs flex items-center gap-1.5 border border-white/10 transition-all"
          >
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
            + New Category
          </button>

          <button
            onClick={openAddModal}
            className="px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-600/20 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            + Add Food Item
          </button>
        </div>
      </div>

      {/* Categories Bar & Popular Cap Alert (Zero Emojis - Professional Minimal) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs flex-wrap gap-2">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
            <span className="text-neutral-400 font-medium">Categories:</span>
            <button
              onClick={() => setSelectedCat('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                selectedCat === 'all'
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : 'bg-black/40 text-neutral-400 border-white/10 hover:text-white'
              }`}
            >
              All ({shopFoods.length})
            </button>

            {categories.map((cat) => {
              const displayName = cleanEmoji(cat.name);
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCat(cat.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                    selectedCat === cat.id
                      ? 'bg-emerald-600 text-white border-emerald-500'
                      : 'bg-black/40 text-neutral-400 border-white/10 hover:text-white'
                  }`}
                >
                  {displayName}
                </button>
              );
            })}
          </div>

          {/* Popular Items Status Indicator */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/40 border border-white/10 text-xs font-semibold whitespace-nowrap">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-current" />
            <span className="text-neutral-300">Popular Dishes:</span>
            <span className={popularCount >= 6 ? 'text-amber-400' : 'text-emerald-400'}>
              {popularCount}/6
            </span>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search dish by title, ingredients, or keywords..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#141823] border border-white/10 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Food Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredFoods.map((food) => {
          const hasDiscount = !!food.discountPrice && food.discountPrice < food.price;
          const discountPct = food.discountPercentage;
          const categoryName = cleanEmoji(
            categories.find((c) => c.id === food.categoryId)?.name || 'Dish'
          );

          return (
            <div
              key={food.id}
              className={`p-4 rounded-3xl bg-[#141823] border transition-all flex flex-col justify-between shadow-xl relative ${
                food.isAvailable ? 'border-white/5 hover:border-white/20' : 'border-rose-500/30 opacity-75'
              }`}
            >
              {/* Top Badges */}
              <div className="absolute top-6 left-6 z-10 flex items-center gap-1.5">
                {food.isPopular && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500 text-black font-extrabold text-[9px] shadow-md flex items-center gap-1">
                    <Star className="w-2.5 h-2.5 fill-current" /> POPULAR
                  </span>
                )}
                {discountPct && (
                  <span className="px-2 py-0.5 rounded-full bg-[#E53E3E] text-white font-extrabold text-[9px] shadow-md">
                    {discountPct}% OFF
                  </span>
                )}
              </div>

              <div>
                {/* Mandatory Image Preview */}
                <div className="w-full h-40 rounded-2xl overflow-hidden bg-black/60 relative mb-3 border border-white/10">
                  <img
                    src={food.imageUrl}
                    alt={food.name}
                    className="w-full h-full object-cover"
                  />
                  {!food.isAvailable && (
                    <div className="absolute inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center text-rose-400 font-bold text-xs uppercase tracking-wider">
                      Unavailable / Sold Out
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-white line-clamp-1">{food.name}</h3>
                    <span className="text-[10px] text-neutral-400 uppercase tracking-wider bg-white/5 px-2 py-0.5 rounded-md flex-shrink-0">
                      {categoryName}
                    </span>
                  </div>

                  <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                    {food.description}
                  </p>
                </div>
              </div>

              {/* Price & Action Footer */}
              <div className="pt-4 mt-3 border-t border-white/5 flex items-center justify-between">
                <div>
                  <div className="flex items-baseline gap-1.5 flex-wrap">
                    <span className="text-base font-extrabold text-emerald-400 font-mono">
                      ${(food.discountPrice || food.price).toFixed(2)}
                    </span>
                    {hasDiscount && (
                      <span className="text-xs text-neutral-500 line-through font-mono">
                        ${food.price.toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {/* Quick Popular Toggle */}
                  <button
                    type="button"
                    onClick={() => {
                      const res = toggleFoodPopular(food.id);
                      if (!res.success) alert(res.message);
                    }}
                    className={`p-1.5 rounded-xl border transition-all ${
                      food.isPopular
                        ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                        : 'bg-black/40 text-neutral-500 border-white/10 hover:text-white'
                    }`}
                    title={food.isPopular ? 'Remove from Popular' : 'Mark as Popular (Max 6)'}
                  >
                    <Star className={`w-3.5 h-3.5 ${food.isPopular ? 'fill-current' : ''}`} />
                  </button>

                  {/* Availability Toggle */}
                  <button
                    type="button"
                    onClick={() => toggleFoodAvailability(food.id)}
                    className={`p-1.5 rounded-xl border transition-all ${
                      food.isAvailable
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                        : 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                    }`}
                    title={food.isAvailable ? 'Set as Unavailable' : 'Set as Available'}
                  >
                    {food.isAvailable ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                  </button>

                  {/* Edit */}
                  <button
                    type="button"
                    onClick={() => openEditModal(food)}
                    className="p-1.5 rounded-xl bg-black/40 text-neutral-300 border border-white/10 hover:text-white hover:bg-neutral-800 transition-all"
                    title="Edit Item"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>

                  {/* Delete */}
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Are you sure you want to delete "${food.name}"?`)) {
                        deleteFood(food.id);
                      }
                    }}
                    className="p-1.5 rounded-xl bg-black/40 text-rose-400 border border-white/10 hover:bg-rose-950/40 transition-all"
                    title="Delete Item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ============================================================== */}
      {/* ADD / EDIT FOOD ITEM MODAL (WITH DIRECT PICTURE UPLOAD)        */}
      {/* ============================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#141823] border border-white/10 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                {editingFood ? <Edit className="w-4 h-4 text-emerald-400" /> : <Plus className="w-4 h-4 text-emerald-400" />}
                {editingFood ? 'Edit Food Item' : 'Add New Food Item'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-full text-neutral-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveFood} className="space-y-4 text-xs">
              <div>
                <label className="text-neutral-400 block mb-1">Food Item Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Truffle Burrata Margherita Pizza"
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* DIRECT PICTURE UPLOAD ZONE (NO NEED TO PASTE EXTERNAL URL) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-neutral-300 font-bold block text-xs">
                    Food Item Picture * <span className="text-amber-400 font-bold">(Mandatory)</span>
                  </label>
                  {imageUrl && (
                    <button
                      type="button"
                      onClick={() => foodImageInputRef.current?.click()}
                      className="text-[11px] font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                    >
                      <Upload className="w-3 h-3" /> Change Picture
                    </button>
                  )}
                </div>

                <input
                  type="file"
                  ref={foodImageInputRef}
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.[0]) handleFoodImageUpload(e.target.files[0]);
                  }}
                />

                {imageUrl ? (
                  <div className="relative w-full h-44 rounded-2xl overflow-hidden border border-white/10 bg-black/60 group">
                    <img src={imageUrl} alt="Food Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => foodImageInputRef.current?.click()}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg"
                      >
                        <Upload className="w-3.5 h-3.5" /> Upload New Picture
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => foodImageInputRef.current?.click()}
                    className="w-full p-6 rounded-2xl border-2 border-dashed border-white/20 bg-black/40 hover:border-emerald-500/60 hover:bg-black/60 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-2"
                  >
                    {isUploadingImage ? (
                      <div className="flex flex-col items-center justify-center space-y-2 py-4 text-emerald-400">
                        <Loader2 className="w-7 h-7 animate-spin" />
                        <span className="font-bold text-xs">Uploading food picture...</span>
                      </div>
                    ) : (
                      <>
                        <div className="p-3 rounded-full bg-emerald-500/10 text-emerald-400">
                          <Upload className="w-6 h-6" />
                        </div>
                        <div className="text-white font-bold text-xs">
                          Click to Browse or Drag & Drop Food Picture
                        </div>
                        <p className="text-[11px] text-neutral-400 max-w-xs">
                          Supports JPG, PNG, WEBP. Select a clear, high-quality picture from your computer.
                        </p>
                        <span className="px-3 py-1 rounded-lg bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                          Choose Picture File
                        </span>
                      </>
                    )}
                  </div>
                )}

                {/* Optional URL Toggle */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowManualUrl(!showManualUrl)}
                    className="text-[11px] text-neutral-400 hover:text-neutral-200 underline"
                  >
                    {showManualUrl ? 'Hide web URL field' : 'Or paste an image web link'}
                  </button>
                  {showManualUrl && (
                    <input
                      type="text"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full mt-1.5 px-3 py-2 rounded-xl bg-neutral-900 border border-white/10 text-white text-xs focus:outline-none focus:border-emerald-500"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="text-neutral-400 block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief culinary notes and fresh ingredients..."
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-neutral-400 block mb-1">Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {cleanEmoji(c.name)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-neutral-400 block mb-1">Spice Level</label>
                  <select
                    value={spicyLevel}
                    onChange={(e) => setSpicyLevel(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="NONE">None</option>
                    <option value="MILD">Mild</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HOT">Hot</option>
                    <option value="EXTRA_HOT">Extra Hot</option>
                  </select>
                </div>
              </div>

              {/* Pricing & Automatic Discount Percentage Calculation */}
              <div className="p-3.5 rounded-2xl bg-black/30 border border-white/10 space-y-3">
                <div className="text-xs font-bold text-white flex items-center justify-between">
                  <span>Pricing & Automatic Discount Calculation</span>
                  {calculatedDiscountPercent !== null && (
                    <span className="px-2 py-0.5 rounded-full bg-[#E53E3E] text-white font-extrabold text-[10px]">
                      {calculatedDiscountPercent}% OFF Auto-Calculated
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-neutral-400 block mb-1">Regular Price ($) *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="18.99"
                      className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-neutral-400 block mb-1">Discount Price ($) (Optional)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={discountPrice}
                      onChange={(e) => setDiscountPrice(e.target.value)}
                      placeholder="15.99"
                      className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Popular Item Toggle (Enforcing Max 6 - No Emojis) */}
              <div className="p-3 rounded-2xl bg-black/30 border border-white/10 flex items-center justify-between">
                <div>
                  <div className="font-bold text-white text-xs flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-current" />
                    Feature in Popular Items (Top 6)
                  </div>
                  <div className="text-[11px] text-neutral-400">
                    Currently: {popularCount}/6 slots utilized for this restaurant.
                  </div>
                </div>

                <input
                  type="checkbox"
                  checked={isPopular}
                  onChange={(e) => setIsPopular(e.target.checked)}
                  className="w-5 h-5 accent-amber-500 rounded cursor-pointer"
                />
              </div>

              {/* Available Toggle */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-black/30 border border-white/10">
                <span className="text-white font-bold text-xs">Available for Ordering</span>
                <input
                  type="checkbox"
                  checked={isAvailable}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                  className="w-5 h-5 accent-emerald-500 rounded cursor-pointer"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-neutral-800 text-neutral-300 font-bold hover:bg-neutral-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold shadow-lg shadow-emerald-600/20"
                >
                  {editingFood ? 'Save Changes' : 'Create Food Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* NEW CATEGORY MODAL (ZERO ICON / EMOJI FIELD)                   */}
      {/* ============================================================== */}
      {isCatModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-3xl bg-[#141823] border border-white/10 p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-emerald-400" />
                Create New Category
              </h3>
              <button
                onClick={() => setIsCatModalOpen(false)}
                className="p-1 rounded-full text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddCategory} className="space-y-4 text-xs">
              <div>
                <label className="text-neutral-400 block mb-1">Category Name *</label>
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="e.g. Artisan Pasta, Cold Beverages, Chef Specials"
                  className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCatModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl bg-neutral-800 text-neutral-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                >
                  Create Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
