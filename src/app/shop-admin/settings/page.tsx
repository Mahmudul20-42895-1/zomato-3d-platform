'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Store,
  MapPin,
  Clock,
  Bike,
  ShoppingBag,
  DollarSign,
  Upload,
  CheckCircle2,
  Trash2,
  Plus,
  Play,
  Image as ImageIcon,
  AlertCircle,
  Film,
  Loader2
} from 'lucide-react';
import { useShopCatalogStore } from '@/lib/store';
import { GalleryMediaItem } from '@/types';

export default function ShopAdminSettingsPage() {
  const {
    shops,
    activeShopId,
    setActiveShopId,
    updateShop,
    addGalleryItem,
    removeGalleryItem,
  } = useShopCatalogStore();

  const currentShop = shops.find((s) => s.id === activeShopId) || shops[0];

  const [saved, setSaved] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  // Form Fields
  const [name, setName] = useState(currentShop?.name || '');
  const [desc, setDesc] = useState(currentShop?.description || '');
  const [address, setAddress] = useState(currentShop?.addressLine || '');
  const [city, setCity] = useState(currentShop?.city || '');
  const [area, setArea] = useState(currentShop?.area || '');
  const [phone, setPhone] = useState(currentShop?.phone || '');
  const [bannerUrl, setBannerUrl] = useState(currentShop?.bannerUrl || '');
  const [logoUrl, setLogoUrl] = useState(currentShop?.logoUrl || '');
  const [minOrder, setMinOrder] = useState(currentShop?.minimumOrder?.toString() || '15.00');
  const [deliveryFee, setDeliveryFee] = useState(currentShop?.baseDeliveryFee?.toString() || '2.99');
  const [openTime, setOpenTime] = useState(currentShop?.openingTime || '10:00');
  const [closeTime, setCloseTime] = useState(currentShop?.closingTime || '23:00');

  // Toggles
  const [isOpen, setIsOpen] = useState(currentShop?.isOpen ?? true);
  const [allowSelfPickup, setAllowSelfPickup] = useState(currentShop?.allowSelfPickup ?? true);
  const [allowHomeDelivery, setAllowHomeDelivery] = useState(currentShop?.allowHomeDelivery ?? true);
  const [allowAdvanceOrder, setAllowAdvanceOrder] = useState(currentShop?.allowAdvanceOrder ?? true);

  // Gallery File Upload & Manual Add States
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [manualType, setManualType] = useState<'image' | 'video'>('image');
  const [manualUrl, setManualUrl] = useState('');
  const [manualTitle, setManualTitle] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Synchronize state when current shop or open status changes
  useEffect(() => {
    if (currentShop) {
      setName(currentShop.name);
      setDesc(currentShop.description);
      setAddress(currentShop.addressLine);
      setCity(currentShop.city);
      setArea(currentShop.area);
      setPhone(currentShop.phone);
      setBannerUrl(currentShop.bannerUrl);
      setLogoUrl(currentShop.logoUrl);
      setMinOrder(currentShop.minimumOrder?.toString() || '15.00');
      setDeliveryFee(currentShop.baseDeliveryFee?.toString() || '2.99');
      setOpenTime(currentShop.openingTime || '10:00');
      setCloseTime(currentShop.closingTime || '23:00');
      setIsOpen(currentShop.isOpen ?? true);
      setAllowSelfPickup(currentShop.allowSelfPickup ?? true);
      setAllowHomeDelivery(currentShop.allowHomeDelivery ?? true);
      setAllowAdvanceOrder(currentShop.allowAdvanceOrder ?? true);
    }
  }, [currentShop?.id, currentShop?.isOpen]);

  const galleryItems = currentShop?.galleryMedia || [];

  // Handle direct file uploads (image or video)
  const handleFileUpload = async (files: FileList | File[]) => {
    setUploadError('');
    if (!files || files.length === 0) return;

    if (galleryItems.length >= 6) {
      setUploadError('Maximum 6 media items allowed. Please delete an item before uploading another.');
      return;
    }

    setIsUploading(true);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (galleryItems.length + i >= 6) {
        setUploadError('Maximum 6 items limit reached. Some files were not added.');
        break;
      }

      const isVideo = file.type.startsWith('video/');
      const isImage = file.type.startsWith('image/');

      if (!isVideo && !isImage) {
        setUploadError(`Unsupported file format for ${file.name}. Please upload an image or video file.`);
        continue;
      }

      try {
        // Attempt upload via API
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('/api/upload-media', {
          method: 'POST',
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success && data.url) {
            addGalleryItem(currentShop.id, {
              type: data.type || (isVideo ? 'video' : 'image'),
              url: data.url,
              title: file.name.replace(/\.[^/.]+$/, ''),
            });
            continue;
          }
        }

        // Fallback: Use FileReader to convert to persistent Data URL
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        addGalleryItem(currentShop.id, {
          type: isVideo ? 'video' : 'image',
          url: dataUrl,
          title: file.name.replace(/\.[^/.]+$/, ''),
        });
      } catch (err: any) {
        console.error('Upload error:', err);
        setUploadError(`Failed to process ${file.name}: ${err.message}`);
      }
    }

    setIsUploading(false);
  };

  // Upload Logo or Banner directly from device
  const handleSingleImageUpload = async (file: File, target: 'banner' | 'logo') => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload-media', { method: 'POST', body: formData });
      if (res.ok) {
        const data = await res.json();
        if (data.url) {
          if (target === 'banner') setBannerUrl(data.url);
          else setLogoUrl(data.url);
          updateShop(currentShop.id, target === 'banner' ? { bannerUrl: data.url } : { logoUrl: data.url });
          return;
        }
      }

      const reader = new FileReader();
      reader.onload = () => {
        const url = reader.result as string;
        if (target === 'banner') setBannerUrl(url);
        else setLogoUrl(url);
        updateShop(currentShop.id, target === 'banner' ? { bannerUrl: url } : { logoUrl: url });
      };
      reader.readAsDataURL(file);
    } catch (e) {
      console.error(e);
    }
  };

  // Add media via URL
  const handleAddManualMedia = (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError('');
    if (!manualUrl.trim()) {
      setUploadError('Please provide a valid image or video URL.');
      return;
    }

    if (galleryItems.length >= 6) {
      setUploadError('Maximum 6 media items allowed. Please remove an item first.');
      return;
    }

    const result = addGalleryItem(currentShop.id, {
      type: manualType,
      url: manualUrl.trim(),
      title: manualTitle.trim() || (manualType === 'video' ? 'Video Showcase' : 'Storefront Photo'),
    });

    if (result.success) {
      setManualUrl('');
      setManualTitle('');
    } else {
      setUploadError(result.message);
    }
  };

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentShop) return;

    updateShop(currentShop.id, {
      name,
      description: desc,
      addressLine: address,
      city,
      area,
      phone,
      bannerUrl,
      logoUrl,
      minimumOrder: parseFloat(minOrder) || 0,
      baseDeliveryFee: parseFloat(deliveryFee) || 0,
      openingTime: openTime,
      closingTime: closeTime,
      isOpen,
      allowSelfPickup,
      allowHomeDelivery,
      allowAdvanceOrder,
    });

    setSaved(true);
    setSaveMessage('Restaurant settings updated successfully!');
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl pb-16">
      {/* Header */}
      <div className="pb-3 border-b border-white/5 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-white">Restaurant Profile & Store Settings</h1>
          <p className="text-xs text-neutral-400">
            Manage your shop info, upload showcase photos/videos, configure operating schedule, and set order modes.
          </p>
        </div>

        {/* Shop Switcher */}
        {shops.length > 1 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-neutral-400">Active Shop:</span>
            <select
              value={activeShopId}
              onChange={(e) => setActiveShopId(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-black/40 border border-white/10 text-white text-xs font-semibold focus:outline-none focus:border-emerald-500"
            >
              {shops.map((s) => (
                <option key={s.id} value={s.id} className="bg-neutral-900 text-white">
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {saved && (
        <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-2 shadow-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{saveMessage}</span>
        </div>
      )}

      {/* Hidden file inputs for banner & logo */}
      <input
        type="file"
        ref={bannerInputRef}
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) handleSingleImageUpload(e.target.files[0], 'banner');
        }}
      />
      <input
        type="file"
        ref={logoInputRef}
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) handleSingleImageUpload(e.target.files[0], 'logo');
        }}
      />

      <form onSubmit={handleSaveAll} className="space-y-6 text-xs">
        {/* ============================================================== */}
        {/* 1. RESTAURANT BASIC INFORMATION                               */}
        {/* ============================================================== */}
        <div className="p-6 rounded-3xl bg-[#141823] border border-white/5 space-y-4 shadow-xl">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Store className="w-4 h-4 text-emerald-400" />
            General Information & Storefront
          </h2>

          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-neutral-400 block mb-1">Restaurant Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-neutral-400 block mb-1">Store Direct Phone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="text-neutral-400 block mb-1">Kitchen Description & Specialties</label>
              <textarea
                rows={2}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-neutral-400 block mb-1">Store Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-neutral-400 block mb-1">Area / Neighborhood</label>
                <input
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-neutral-400 block mb-1">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {/* Storefront Banner Upload */}
              <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-neutral-300 font-bold block">Storefront Banner</label>
                  <button
                    type="button"
                    onClick={() => bannerInputRef.current?.click()}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600/30 text-emerald-300 hover:bg-emerald-600/50 text-[11px] font-bold flex items-center gap-1 border border-emerald-500/30"
                  >
                    <Upload className="w-3 h-3" /> Upload File
                  </button>
                </div>
                <input
                  type="text"
                  value={bannerUrl}
                  onChange={(e) => setBannerUrl(e.target.value)}
                  placeholder="URL or Upload File above"
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500 text-[11px]"
                />
                {bannerUrl && (
                  <div className="w-full h-20 rounded-xl overflow-hidden border border-white/10 bg-neutral-900 mt-2">
                    <img src={bannerUrl} alt="Banner Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              {/* Logo Upload */}
              <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-neutral-300 font-bold block">Restaurant Logo</label>
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600/30 text-emerald-300 hover:bg-emerald-600/50 text-[11px] font-bold flex items-center gap-1 border border-emerald-500/30"
                  >
                    <Upload className="w-3 h-3" /> Upload File
                  </button>
                </div>
                <input
                  type="text"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="URL or Upload File above"
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500 text-[11px]"
                />
                {logoUrl && (
                  <div className="w-16 h-16 rounded-xl overflow-hidden border border-white/10 bg-neutral-900 mt-2">
                    <img src={logoUrl} alt="Logo Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* 2. DEDICATED IMAGE & VIDEO UPLOAD SECTION (MAX 6 MEDIA ITEMS) */}
        {/* ============================================================== */}
        <div className="p-6 rounded-3xl bg-[#141823] border border-white/5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Film className="w-4 h-4 text-emerald-400" />
                Store Showcase Gallery: Image & Video Upload
              </h2>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Upload photos or live video reels directly from your device, or add external links ({galleryItems.length}/6 slots used).
              </p>
            </div>

            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
              galleryItems.length >= 6
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
            }`}>
              {galleryItems.length}/6 Media Slots
            </span>
          </div>

          {/* Current Gallery Items Preview Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {galleryItems.map((item, idx) => (
              <div
                key={item.id || idx}
                className="relative rounded-2xl overflow-hidden border border-white/10 bg-black/40 group shadow-md"
              >
                <div className="w-full h-28 overflow-hidden bg-neutral-900 relative">
                  {item.type === 'video' ? (
                    <video
                      src={item.url}
                      className="w-full h-full object-cover"
                      muted
                      playsInline
                    />
                  ) : (
                    <img
                      src={item.url}
                      alt={item.title || `Media ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <span className={`absolute top-2 left-2 px-1.5 py-0.5 rounded text-[9px] font-bold flex items-center gap-1 ${
                    item.type === 'video'
                      ? 'bg-black/80 text-amber-300 border border-amber-400/30'
                      : 'bg-black/80 text-white border border-white/20'
                  }`}>
                    {item.type === 'video' ? <Play className="w-2.5 h-2.5 fill-current" /> : <ImageIcon className="w-2.5 h-2.5" />}
                    {item.type.toUpperCase()}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeGalleryItem(currentShop.id, item.id)}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-rose-600/90 text-white hover:bg-rose-700 transition-colors shadow"
                    title="Delete Media"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="p-2 text-[11px] font-semibold text-neutral-300 truncate">
                  {item.title || `Media Item ${idx + 1}`}
                </div>
              </div>
            ))}
          </div>

          {uploadError && (
            <div className="p-3 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          {/* Dedicated Drag-and-Drop & File Upload Zone */}
          {galleryItems.length < 6 ? (
            <div className="space-y-3">
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*,video/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) handleFileUpload(e.target.files);
                }}
              />

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (e.dataTransfer.files) handleFileUpload(e.dataTransfer.files);
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`p-6 rounded-2xl border-2 border-dashed text-center cursor-pointer transition-all ${
                  isDragging
                    ? 'border-emerald-500 bg-emerald-500/10 scale-[1.01]'
                    : 'border-white/15 bg-black/40 hover:border-emerald-500/50 hover:bg-black/60'
                }`}
              >
                {isUploading ? (
                  <div className="flex flex-col items-center justify-center space-y-2 py-4 text-emerald-400">
                    <Loader2 className="w-8 h-8 animate-spin" />
                    <span className="font-bold text-xs">Uploading media files...</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center space-y-2 py-2">
                    <div className="p-3 rounded-full bg-emerald-500/10 text-emerald-400">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div className="text-white font-bold text-xs">
                      Click to Browse or Drag & Drop Images / Videos from your computer
                    </div>
                    <p className="text-[11px] text-neutral-400 max-w-sm">
                      Supports MP4, WebM, PNG, JPG, WebP. High-definition food photos & kitchen video reels supported.
                    </p>
                    <span className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-emerald-300 text-[10px] font-bold">
                      Browse Files
                    </span>
                  </div>
                )}
              </div>

              {/* Or Add by URL */}
              <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-3">
                <h3 className="text-xs font-bold text-neutral-300 flex items-center gap-1.5">
                  <Plus className="w-3.5 h-3.5 text-emerald-400" />
                  Or Add Media by Direct URL
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <div>
                    <label className="text-neutral-400 block mb-1">Type</label>
                    <select
                      value={manualType}
                      onChange={(e) => setManualType(e.target.value as any)}
                      className="w-full px-2.5 py-2 rounded-xl bg-neutral-900 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="image">Image (Photo)</option>
                      <option value="video">Video (Reel / MP4)</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-neutral-400 block mb-1">Media URL</label>
                    <input
                      type="text"
                      value={manualUrl}
                      onChange={(e) => setManualUrl(e.target.value)}
                      placeholder={
                        manualType === 'video'
                          ? '/videos/burger_showcase.mp4 or https://...'
                          : 'https://images.unsplash.com/...'
                      }
                      className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-neutral-400 block mb-1">Caption / Title</label>
                    <input
                      type="text"
                      value={manualTitle}
                      onChange={(e) => setManualTitle(e.target.value)}
                      placeholder="e.g. Signature Woodfired Oven"
                      className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddManualMedia}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors"
                >
                  + Add URL to Gallery
                </button>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-neutral-800/60 border border-white/10 text-neutral-400 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Maximum 6 gallery media items reached. To upload or add another, delete an existing item above.
            </div>
          )}
        </div>

        {/* ============================================================== */}
        {/* 3. OPERATING SCHEDULE & OPEN/CLOSED STATUS                     */}
        {/* ============================================================== */}
        <div className="p-6 rounded-3xl bg-[#141823] border border-white/5 space-y-4 shadow-xl">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-400" />
            Operating Schedule & Store Status
          </h2>

          {/* Instant Open/Closed Toggle */}
          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between">
            <div>
              <div className="font-bold text-white text-xs">Instant Storefront Status</div>
              <div className="text-[11px] text-neutral-400">
                Manually open or temporarily close the restaurant for incoming orders.
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const nextState = !isOpen;
                setIsOpen(nextState);
                if (currentShop) {
                  updateShop(currentShop.id, { isOpen: nextState });
                }
              }}
              className={`px-4 py-2 rounded-full font-bold text-xs transition-all shadow-md ${
                isOpen
                  ? 'bg-emerald-500 text-white shadow-emerald-500/20 hover:bg-emerald-600'
                  : 'bg-rose-500 text-white shadow-rose-500/20 hover:bg-rose-600'
              }`}
            >
              {isOpen ? 'STORE OPEN (Click to Close)' : 'STORE CLOSED (Click to Open)'}
            </button>
          </div>

          {/* Daily Timing Inputs */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-neutral-400 block mb-1">Daily Opening Time</label>
              <input
                type="text"
                value={openTime}
                onChange={(e) => setOpenTime(e.target.value)}
                placeholder="10:00"
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-neutral-400 block mb-1">Daily Closing Time</label>
              <input
                type="text"
                value={closeTime}
                onChange={(e) => setCloseTime(e.target.value)}
                placeholder="23:00"
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Advance Order Setting */}
          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between">
            <div>
              <div className="font-bold text-white text-xs">Allow Advance Orders When Closed</div>
              <div className="text-[11px] text-neutral-400">
                Customers can place orders while the store is closed, scheduled for next opening time.
              </div>
            </div>

            <input
              type="checkbox"
              checked={allowAdvanceOrder}
              onChange={(e) => setAllowAdvanceOrder(e.target.checked)}
              className="w-5 h-5 accent-emerald-500 rounded cursor-pointer"
            />
          </div>
        </div>

        {/* ============================================================== */}
        {/* 4. ORDER FULFILLMENT MODES (SELF PICKUP VS HOME DELIVERY)     */}
        {/* ============================================================== */}
        <div className="p-6 rounded-3xl bg-[#141823] border border-white/5 space-y-4 shadow-xl">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Bike className="w-4 h-4 text-emerald-400" />
            Order Options & Fulfillment Preferences
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Self Pickup Toggle */}
            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-white">
                  <ShoppingBag className="w-4 h-4 text-amber-400" />
                  Self Pickup ($0 Delivery Fee)
                </div>
                <input
                  type="checkbox"
                  checked={allowSelfPickup}
                  onChange={(e) => setAllowSelfPickup(e.target.checked)}
                  className="w-5 h-5 accent-emerald-500 rounded cursor-pointer"
                />
              </div>
              <p className="text-[11px] text-neutral-400">
                Allow customers to come directly to the restaurant counter to collect their freshly packed order.
              </p>
            </div>

            {/* Home Delivery Toggle */}
            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-white">
                  <Bike className="w-4 h-4 text-emerald-400" />
                  Home Delivery
                </div>
                <input
                  type="checkbox"
                  checked={allowHomeDelivery}
                  onChange={(e) => setAllowHomeDelivery(e.target.checked)}
                  className="w-5 h-5 accent-emerald-500 rounded cursor-pointer"
                />
              </div>
              <p className="text-[11px] text-neutral-400">
                Dispatch orders via dedicated delivery partners directly to the customer's doorstep address.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div>
              <label className="text-neutral-400 block mb-1">Minimum Order Amount ($)</label>
              <input
                type="number"
                step="0.5"
                value={minOrder}
                onChange={(e) => setMinOrder(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-neutral-400 block mb-1">Base Delivery Fee ($)</label>
              <input
                type="number"
                step="0.25"
                value={deliveryFee}
                onChange={(e) => setDeliveryFee(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="pt-2">
          <button
            type="submit"
            className="w-full sm:w-auto px-8 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs transition-all shadow-xl shadow-emerald-600/20 active:scale-98"
          >
            Save All Restaurant Settings
          </button>
        </div>
      </form>
    </div>
  );
}
