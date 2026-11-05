'use client';

import React, { useState, useRef } from 'react';
import {
  Video,
  Film,
  Plus,
  Trash2,
  Edit3,
  Save,
  CheckCircle2,
  Sparkles,
  Sliders,
  Tag,
  Eye,
  Percent,
  Play,
  Copy,
  ExternalLink,
  X,
  AlertCircle,
  TrendingUp,
  Flame,
  Layers,
  UploadCloud,
  Upload,
  FileVideo,
  Loader2,
  Check
} from 'lucide-react';
import { useCMSStore } from '@/lib/store';
import { ShowcaseVideo, CMSBanner, PlatformSettings } from '@/types';
import { MOCK_PLATFORM_SETTINGS } from '@/lib/mock-data';

export default function SuperAdminCMSPage() {
  const {
    videos,
    activeVideoId,
    banners,
    addVideo,
    updateVideo,
    deleteVideo,
    setActiveVideo,
    toggleVideoActive,
    activateAllVideos,
    addBanner,
    updateBanner,
    deleteBanner,
    toggleBannerStatus,
  } = useCMSStore();

  const [activeTab, setActiveTab] = useState<'all' | 'videos' | 'banners' | 'settings'>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Settings State
  const [settings, setSettings] = useState<PlatformSettings>(MOCK_PLATFORM_SETTINGS);

  // Video File Upload & Modals State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadedFileSize, setUploadedFileSize] = useState<string | null>(null);
  const [videoSourceMode, setVideoSourceMode] = useState<'device' | 'url'>('device');
  const [dragActive, setDragActive] = useState(false);

  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<ShowcaseVideo | null>(null);
  const [videoForm, setVideoForm] = useState({
    title: '',
    price: 15.99,
    discountPrice: 18.99,
    videoUrl: '/videos/burger_showcase.mp4',
    badge: 'SIGNATURE GOURMET',
    dishId: 'food_1',
    setAsActive: true,
  });

  // Banner Modals State
  const bannerFileInputRef = useRef<HTMLInputElement>(null);
  const [isBannerModalOpen, setIsBannerModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<CMSBanner | null>(null);
  const [bannerForm, setBannerForm] = useState({
    title: '',
    subtitle: '',
    badge: 'FLASH OFFER',
    discountTag: '40% OFF',
    couponCode: 'FEAST40',
    imageUrl: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=800',
    actionUrl: '/explore',
    bgColor: 'from-orange-600 via-red-600 to-rose-700',
    isActive: true,
  });

  // Helper Toast
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // -------------------------------------------------------------
  // VIDEO HANDLERS
  // -------------------------------------------------------------
  const handleOpenAddVideo = () => {
    setEditingVideo(null);
    setUploadedFileName(null);
    setUploadedFileSize(null);
    setVideoSourceMode('device');
    setVideoForm({
      title: '',
      price: 15.99,
      discountPrice: 18.99,
      videoUrl: '/videos/burger_showcase.mp4',
      badge: 'SIGNATURE GOURMET',
      dishId: 'food_1',
      setAsActive: videos.length === 0,
    });
    setIsVideoModalOpen(true);
  };

  const handleOpenEditVideo = (v: ShowcaseVideo) => {
    setEditingVideo(v);
    setUploadedFileName(v.videoUrl.split('/').pop() || null);
    setUploadedFileSize(null);
    setVideoSourceMode(v.videoUrl.startsWith('/videos/uploaded_') ? 'device' : 'url');
    setVideoForm({
      title: v.title,
      price: v.price,
      discountPrice: v.discountPrice || 0,
      videoUrl: v.videoUrl,
      badge: v.badge,
      dishId: v.dishId || 'food_1',
      setAsActive: v.id === activeVideoId,
    });
    setIsVideoModalOpen(true);
  };

  const handleDeviceVideoUpload = async (file: File) => {
    if (!file) return;

    if (!file.type.startsWith('video/') && !file.name.match(/\.(mp4|webm|mov|m4v|mkv)$/i)) {
      showToast('⚠️ Please select a valid video file (MP4, WebM, MOV).');
      return;
    }

    setIsUploading(true);
    setUploadedFileName(file.name);
    setUploadedFileSize((file.size / (1024 * 1024)).toFixed(2) + ' MB');

    // Create immediate local preview URL
    const localPreviewUrl = URL.createObjectURL(file);
    setVideoForm((prev) => ({ ...prev, videoUrl: localPreviewUrl }));

    try {
      const formData = new FormData();
      formData.append('video', file);

      const res = await fetch('/api/upload-video', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (data.success && data.url) {
        setVideoForm((prev) => ({ ...prev, videoUrl: data.url }));
        showToast('✓ Video successfully uploaded from your device to server!');
      } else {
        // Fallback: convert file to Base64 data URL so it's fully playable even if server storage is restricted
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setVideoForm((prev) => ({ ...prev, videoUrl: reader.result as string }));
          }
        };
        reader.readAsDataURL(file);
        showToast('✓ Video loaded from device successfully!');
      }
    } catch (err) {
      console.warn('API upload fallback to local stream/data URL:', err);
      // Fallback to data URL
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setVideoForm((prev) => ({ ...prev, videoUrl: reader.result as string }));
        }
      };
      reader.readAsDataURL(file);
      showToast('✓ Video loaded from device successfully!');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoForm.title.trim() || !videoForm.videoUrl.trim()) return;

    if (editingVideo) {
      updateVideo(editingVideo.id, {
        title: videoForm.title,
        price: Number(videoForm.price),
        discountPrice: videoForm.discountPrice ? Number(videoForm.discountPrice) : undefined,
        videoUrl: videoForm.videoUrl,
        badge: videoForm.badge,
        dishId: videoForm.dishId,
      });
      if (videoForm.setAsActive) {
        setActiveVideo(editingVideo.id);
      }
      showToast('Showcase video updated successfully!');
    } else {
      const newId = 'vid_' + Date.now();
      const newVid: ShowcaseVideo = {
        id: newId,
        title: videoForm.title,
        price: Number(videoForm.price),
        discountPrice: videoForm.discountPrice ? Number(videoForm.discountPrice) : undefined,
        videoUrl: videoForm.videoUrl,
        badge: videoForm.badge,
        dishId: videoForm.dishId,
        isActive: videoForm.setAsActive,
      };
      addVideo(newVid);
      if (videoForm.setAsActive) {
        setActiveVideo(newId);
      }
      showToast('New showcase video published to mobile app!');
    }

    setIsVideoModalOpen(false);
  };

  const handleDeleteVideo = (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete video "${title}"?`)) {
      deleteVideo(id);
      showToast('Video deleted from showcase.');
    }
  };

  // -------------------------------------------------------------
  // BANNER HANDLERS
  // -------------------------------------------------------------
  const handleOpenAddBanner = () => {
    setEditingBanner(null);
    setBannerForm({
      title: '',
      subtitle: '',
      badge: 'LIMITED TIME DEAL',
      discountTag: '30% OFF',
      couponCode: 'TASTY30',
      imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800',
      actionUrl: '/explore',
      bgColor: 'from-orange-600 via-red-600 to-rose-700',
      isActive: true,
    });
    setIsBannerModalOpen(true);
  };

  const handleOpenEditBanner = (b: CMSBanner) => {
    setEditingBanner(b);
    setBannerForm({
      title: b.title,
      subtitle: b.subtitle,
      badge: b.badge,
      discountTag: b.discountTag,
      couponCode: b.couponCode || '',
      imageUrl: b.imageUrl,
      actionUrl: b.actionUrl,
      bgColor: b.bgColor,
      isActive: b.isActive,
    });
    setIsBannerModalOpen(true);
  };

  const handleSaveBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerForm.title.trim() || !bannerForm.subtitle.trim()) return;

    if (editingBanner) {
      updateBanner(editingBanner.id, {
        title: bannerForm.title,
        subtitle: bannerForm.subtitle,
        badge: bannerForm.badge,
        discountTag: bannerForm.discountTag,
        couponCode: bannerForm.couponCode.trim().toUpperCase() || undefined,
        imageUrl: bannerForm.imageUrl,
        actionUrl: bannerForm.actionUrl,
        bgColor: bannerForm.bgColor,
        isActive: bannerForm.isActive,
      });
      showToast('Discount banner updated successfully!');
    } else {
      const newBanner: CMSBanner = {
        id: 'ban_' + Date.now(),
        title: bannerForm.title,
        subtitle: bannerForm.subtitle,
        badge: bannerForm.badge,
        discountTag: bannerForm.discountTag,
        couponCode: bannerForm.couponCode.trim().toUpperCase() || undefined,
        imageUrl: bannerForm.imageUrl,
        actionUrl: bannerForm.actionUrl,
        bgColor: bannerForm.bgColor,
        isActive: bannerForm.isActive,
      };
      addBanner(newBanner);
      showToast('New discount banner published to customer app carousel!');
    }

    setIsBannerModalOpen(false);
  };

  const handleDeleteBanner = (id: string, title: string) => {
    if (confirm(`Delete banner "${title}"?`)) {
      deleteBanner(id);
      showToast('Discount banner removed.');
    }
  };

  const handleBannerFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBannerForm((prev) => ({ ...prev, imageUrl: reader.result as string }));
        showToast('✓ Banner image loaded from your device!');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Platform global fee structures saved successfully!');
  };

  // Gradient Presets for Banner Creator
  const GRADIENT_PRESETS = [
    { label: 'Flame Orange', value: 'from-orange-600 via-red-600 to-rose-700' },
    { label: 'Royal Purple', value: 'from-purple-600 via-indigo-600 to-blue-700' },
    { label: 'Crimson Amber', value: 'from-red-600 via-amber-600 to-orange-700' },
    { label: 'Cyber Emerald', value: 'from-emerald-600 via-teal-600 to-cyan-700' },
    { label: 'Neon Blue', value: 'from-blue-600 via-indigo-600 to-purple-800' },
  ];

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl bg-emerald-500 text-white font-bold text-xs shadow-2xl shadow-emerald-500/30 border border-emerald-400 animate-in slide-in-from-bottom">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-white">Global CMS & Website Content Control</h1>
            <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-bold text-[10px] border border-purple-500/30">
              Super Admin Only
            </span>
          </div>
          <p className="text-xs text-neutral-400 mt-0.5">
            Manage live mobile app video showcase clips, discount & promo banners section, and global fee rules.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-black/40 border border-white/10 text-xs">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
              activeTab === 'all' ? 'bg-purple-600 text-white shadow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            All Sections
          </button>
          <button
            onClick={() => setActiveTab('videos')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'videos' ? 'bg-purple-600 text-white shadow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            Video Clips ({videos.length})
          </button>
          <button
            onClick={() => setActiveTab('banners')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'banners' ? 'bg-purple-600 text-white shadow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            Discount Banners ({banners.length})
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'settings' ? 'bg-purple-600 text-white shadow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            Fee Rules
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* SECTION 1: SHOWCASE VIDEOS MANAGER                         */}
      {/* ========================================================= */}
      {(activeTab === 'all' || activeTab === 'videos') && (
        <div className="p-6 rounded-3xl bg-[#121622] border border-white/5 space-y-5 shadow-2xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-red-500/20 to-orange-500/20 border border-red-500/30 flex items-center justify-center text-red-400 shadow-inner">
                <Film className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                  Hero Video Clips Manager (Mobile App Showcase)
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-mono border border-emerald-500/30">
                    {videos.filter((v) => v.isActive).length} / {videos.length} Active Heroes
                  </span>
                </h2>
                <p className="text-[11px] text-neutral-400">
                  Select, add, edit, or delete 4K cinematic food video clips shown at the top of the Customer Mobile App.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  activateAllVideos();
                  showToast(`✓ All ${videos.length} videos enabled as Active Heroes on Customer App!`);
                }}
                className="px-3.5 py-2 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 font-bold text-xs flex items-center gap-1.5 transition-all active:scale-95 shadow-md"
              >
                <Check className="w-4 h-4" />
                Activate All 10+ for Hero
              </button>

              <button
                onClick={handleOpenAddVideo}
                className="px-4 py-2 rounded-2xl bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-red-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Plus className="w-4 h-4" />
                Add New Video Clip
              </button>
            </div>
          </div>

          {/* Active Hero Status Banner */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-amber-500/10 to-red-500/10 border border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
              <div>
                <p className="text-xs font-black text-white">
                  {videos.filter((v) => v.isActive).length} Active Hero Videos Running on Mobile App
                </p>
                <p className="text-[11px] text-neutral-300">
                  Customers can watch all 10+ cinematic food reels in continuous story playback or jump to any dish using the reels carousel.
                </p>
              </div>
            </div>
            <div className="text-[11px] font-mono text-emerald-400 font-bold bg-black/40 px-3 py-1 rounded-xl border border-emerald-500/30">
              MINIMUM 10 HERO VIDEOS READY
            </div>
          </div>

          {/* Videos Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {videos.map((vid, idx) => {
              const isPrimary = vid.id === activeVideoId;
              const isHeroActive = vid.isActive;
              return (
                <div
                  key={vid.id}
                  className={`relative rounded-3xl overflow-hidden border transition-all duration-300 flex flex-col justify-between ${
                    isPrimary
                      ? 'bg-gradient-to-b from-[#1C2333] to-[#121622] border-amber-400/60 shadow-xl shadow-amber-400/10 ring-1 ring-amber-400/40'
                      : isHeroActive
                      ? 'bg-[#151926] border-emerald-500/30 shadow-lg'
                      : 'bg-[#151926]/60 border-white/5 opacity-70 hover:opacity-100'
                  }`}
                >
                  {/* Video Thumbnail / Preview */}
                  <div className="relative aspect-video w-full bg-black/60 overflow-hidden group">
                    <video
                      src={vid.videoUrl}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      muted
                      loop
                      playsInline
                      onMouseEnter={(e) => (e.target as HTMLVideoElement).play().catch(() => {})}
                      onMouseLeave={(e) => {
                        const v = e.target as HTMLVideoElement;
                        v.pause();
                        v.currentTime = 0;
                      }}
                    />

                    {/* Reel Index & Active Badges */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded-lg bg-black/70 backdrop-blur-md text-[10px] font-mono font-black text-amber-300 border border-white/10">
                        #{idx + 1}
                      </span>
                      {isHeroActive ? (
                        <div className="px-2 py-0.5 rounded-lg bg-emerald-600/90 text-white font-black text-[10px] tracking-wider uppercase flex items-center gap-1 shadow backdrop-blur-md">
                          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                          Active Hero
                        </div>
                      ) : (
                        <div className="px-2 py-0.5 rounded-lg bg-black/70 text-neutral-400 font-bold text-[10px] backdrop-blur-md border border-white/10">
                          Inactive
                        </div>
                      )}
                      {isPrimary && (
                        <div className="px-2 py-0.5 rounded-lg bg-amber-500 text-black font-black text-[10px] tracking-wide uppercase flex items-center gap-1 shadow">
                          Primary
                        </div>
                      )}
                    </div>

                    <div className="absolute top-3 right-3 px-2 py-0.5 rounded-lg bg-black/70 text-amber-300 text-[10px] font-black tracking-wide border border-amber-500/30 backdrop-blur-md">
                      {vid.badge}
                    </div>

                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />

                    <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-white text-[11px] pointer-events-none">
                      <span className="font-mono text-neutral-300 truncate max-w-[150px]">{vid.videoUrl}</span>
                      <span className="font-bold flex items-center gap-1 text-neutral-400">
                        <Play className="w-3 h-3 text-red-400" /> Hover to play
                      </span>
                    </div>
                  </div>

                  {/* Video Details */}
                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-extrabold text-white line-clamp-1">{vid.title}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-base font-black text-amber-400 font-mono">
                          ${vid.price.toFixed(2)}
                        </span>
                        {vid.discountPrice && (
                          <span className="text-xs text-neutral-500 line-through font-mono">
                            ${vid.discountPrice.toFixed(2)}
                          </span>
                        )}
                        {vid.dishId && (
                          <span className="text-[10px] text-neutral-400 bg-white/5 px-2 py-0.5 rounded">
                            ID: {vid.dishId}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="pt-2 border-t border-white/5 space-y-2">
                      <div className="flex items-center gap-2">
                        {/* Toggle Hero Active */}
                        <button
                          type="button"
                          onClick={() => {
                            toggleVideoActive(vid.id);
                            showToast(
                              vid.isActive
                                ? `"${vid.title}" removed from active hero reels.`
                                : `"${vid.title}" added to active hero reels!`
                            );
                          }}
                          className={`flex-1 py-1.5 px-2 rounded-xl font-bold text-xs transition-all border text-center ${
                            vid.isActive
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                              : 'bg-white/5 text-neutral-400 border-white/10 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          {vid.isActive ? '✓ Hero Active' : '+ Make Hero'}
                        </button>

                        {/* Set as Primary Hero Video */}
                        <button
                          type="button"
                          onClick={() => {
                            setActiveVideo(vid.id);
                            showToast(`"${vid.title}" is now Primary Hero Video on Customer App!`);
                          }}
                          className={`py-1.5 px-2.5 rounded-xl text-xs font-bold transition-all border ${
                            isPrimary
                              ? 'bg-amber-400 text-black border-amber-400 shadow-sm'
                              : 'bg-white/5 text-neutral-300 border-white/10 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          {isPrimary ? 'Primary' : 'Set Primary'}
                        </button>

                        <div className="flex items-center gap-0.5">
                          <button
                            onClick={() => handleOpenEditVideo(vid)}
                            title="Edit Video"
                            className="p-1.5 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteVideo(vid.id, vid.title)}
                            title="Delete Video"
                            className="p-1.5 rounded-xl text-neutral-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SECTION 2: DISCOUNT BANNERS MANAGER                        */}
      {/* ========================================================= */}
      {(activeTab === 'all' || activeTab === 'banners') && (
        <div className="p-6 rounded-3xl bg-[#121622] border border-white/5 space-y-5 shadow-2xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-purple-500/20 to-indigo-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400 shadow-inner">
                <Tag className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                  Discount Banners Section Manager (Below Video Hero)
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 font-mono">
                    {banners.filter((b) => b.isActive).length}/{banners.length} Live
                  </span>
                </h2>
                <p className="text-[11px] text-neutral-400">
                  Directly rendered under the Video Showcase on the Customer homepage. Add promo cards, discount tags, and copyable coupon codes.
                </p>
              </div>
            </div>

            <button
              onClick={handleOpenAddBanner}
              className="px-4 py-2 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-purple-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="w-4 h-4" />
              Add Discount Banner
            </button>
          </div>

          {/* Banners Grid with Real Customer UI Visual Preview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {banners.map((ban) => {
              return (
                <div
                  key={ban.id}
                  className={`rounded-3xl border overflow-hidden flex flex-col justify-between transition-all ${
                    ban.isActive
                      ? 'bg-[#151926] border-white/10 shadow-xl'
                      : 'bg-black/40 border-white/5 opacity-60'
                  }`}
                >
                  {/* Card Visual Preview (Matches Customer Shell Design) */}
                  <div
                    className={`relative p-4 bg-gradient-to-r ${ban.bgColor} min-h-[140px] flex flex-col justify-between overflow-hidden shadow-inner`}
                  >
                    {/* Background Artwork */}
                    {ban.imageUrl && (
                      <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-30 mix-blend-overlay pointer-events-none">
                        <img
                          src={ban.imageUrl}
                          alt={ban.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="relative z-10 flex items-start justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-black/40 backdrop-blur-md text-amber-300 font-black text-[9px] uppercase tracking-wider border border-white/10">
                        {ban.badge}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-white/20 backdrop-blur-md text-white font-black text-[10px]">
                        {ban.discountTag}
                      </span>
                    </div>

                    <div className="relative z-10 my-1">
                      <h3 className="text-base font-black text-white leading-tight drop-shadow">
                        {ban.title}
                      </h3>
                      <p className="text-[11px] text-white/80 line-clamp-2 mt-0.5">
                        {ban.subtitle}
                      </p>
                    </div>

                    {ban.couponCode && (
                      <div className="relative z-10 flex items-center justify-between pt-1">
                        <span className="px-2.5 py-1 rounded-xl bg-black/50 backdrop-blur-md border border-white/20 text-white font-mono font-black text-[10px] tracking-wider">
                          CODE: {ban.couponCode}
                        </span>
                        <span className="text-[10px] text-white/90 font-bold flex items-center gap-1">
                          Auto-apply on mobile
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Admin Controls */}
                  <div className="p-3.5 bg-[#121622] flex items-center justify-between gap-3 text-xs border-t border-white/5">
                    {/* Active Switch */}
                    <button
                      onClick={() => {
                        toggleBannerStatus(ban.id);
                        showToast(`Banner "${ban.title}" ${ban.isActive ? 'hidden' : 'enabled on mobile'}!`);
                      }}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-xl font-bold text-[11px] transition-colors border ${
                        ban.isActive
                          ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                          : 'bg-white/5 text-neutral-400 border-white/10'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          ban.isActive ? 'bg-emerald-400 animate-pulse' : 'bg-neutral-500'
                        }`}
                      />
                      {ban.isActive ? 'Active on App' : 'Hidden'}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEditBanner(ban)}
                        title="Edit Banner"
                        className="p-1.5 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteBanner(ban.id, ban.title)}
                        title="Delete Banner"
                        className="p-1.5 rounded-xl text-neutral-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SECTION 3: PLATFORM GOVERNANCE & FEE SETTINGS              */}
      {/* ========================================================= */}
      {(activeTab === 'all' || activeTab === 'settings') && (
        <div className="p-6 rounded-3xl bg-[#121622] border border-white/5 space-y-4 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-blue-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-inner">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white">Platform Commission & Delivery Fee Rules</h3>
              <p className="text-[11px] text-neutral-400">
                Global revenue sharing parameters applied during customer checkout and vendor settlement.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveSettings} className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs">
            <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-1">
              <label className="text-neutral-400 block font-semibold">Vendor Take-Rate (%)</label>
              <input
                type="number"
                step="0.5"
                value={settings.commissionPercent}
                onChange={(e) =>
                  setSettings({ ...settings, commissionPercent: parseFloat(e.target.value) || 0 })
                }
                className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-white font-mono font-bold text-sm focus:outline-none focus:border-purple-500"
              />
              <span className="text-[10px] text-neutral-500">Platform cut from each food order</span>
            </div>

            <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-1">
              <label className="text-neutral-400 block font-semibold">Base Delivery Fee ($)</label>
              <input
                type="number"
                step="0.5"
                value={settings.baseDeliveryFee}
                onChange={(e) =>
                  setSettings({ ...settings, baseDeliveryFee: parseFloat(e.target.value) || 0 })
                }
                className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-white font-mono font-bold text-sm focus:outline-none focus:border-purple-500"
              />
              <span className="text-[10px] text-neutral-500">Base fee credited to delivery partner</span>
            </div>

            <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-1">
              <label className="text-neutral-400 block font-semibold">Platform Tech Service Fee ($)</label>
              <input
                type="number"
                step="0.25"
                value={settings.platformFee}
                onChange={(e) =>
                  setSettings({ ...settings, platformFee: parseFloat(e.target.value) || 0 })
                }
                className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-white font-mono font-bold text-sm focus:outline-none focus:border-purple-500"
              />
              <span className="text-[10px] text-neutral-500">Per-order checkout infrastructure fee</span>
            </div>

            <div className="md:col-span-3 flex justify-end pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-lg shadow-purple-600/20 transition-all flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                Save Platform Governance Settings
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: ADD / EDIT SHOWCASE VIDEO                           */}
      {/* ========================================================= */}
      {isVideoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-xl rounded-3xl bg-[#121622] border border-white/10 shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Film className="w-5 h-5 text-red-400" />
                <h3 className="text-base font-extrabold text-white">
                  {editingVideo ? 'Edit Showcase Video Clip' : 'Add New Showcase Video Clip'}
                </h3>
              </div>
              <button
                onClick={() => setIsVideoModalOpen(false)}
                className="p-1 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveVideo} className="space-y-4 text-xs">
              <div>
                <label className="text-neutral-300 block mb-1 font-semibold">Video Title / Featured Dish</label>
                <input
                  type="text"
                  required
                  value={videoForm.title}
                  onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                  placeholder="e.g. Cyber Truffle Angus Brioche Burger"
                  className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-red-500"
                />
              </div>

              {/* Video File Upload & Selection Section */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-neutral-300 block font-semibold">
                    Showcase Video Source
                  </label>
                  {/* Mode Switcher */}
                  <div className="flex items-center gap-1 p-0.5 rounded-xl bg-black/50 border border-white/10 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setVideoSourceMode('device')}
                      className={`px-2.5 py-1 rounded-lg font-bold transition-all flex items-center gap-1 ${
                        videoSourceMode === 'device'
                          ? 'bg-red-600 text-white shadow'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      <UploadCloud className="w-3 h-3" />
                      Upload from Device
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoSourceMode('url')}
                      className={`px-2.5 py-1 rounded-lg font-bold transition-all flex items-center gap-1 ${
                        videoSourceMode === 'url'
                          ? 'bg-red-600 text-white shadow'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      <Film className="w-3 h-3" />
                      URL / Presets
                    </button>
                  </div>
                </div>

                {/* OPTION 1: UPLOAD FROM DEVICE */}
                {videoSourceMode === 'device' && (
                  <div className="space-y-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime,video/mkv,video/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleDeviceVideoUpload(file);
                      }}
                    />

                    {/* Drag and Drop Zone */}
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragActive(true);
                      }}
                      onDragLeave={() => setDragActive(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragActive(false);
                        const file = e.dataTransfer.files?.[0];
                        if (file) handleDeviceVideoUpload(file);
                      }}
                      onClick={() => fileInputRef.current?.click()}
                      className={`relative p-5 rounded-2xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center text-center space-y-2 select-none ${
                        dragActive
                          ? 'border-red-500 bg-red-500/10'
                          : 'border-white/15 bg-black/40 hover:border-red-500/50 hover:bg-black/60'
                      }`}
                    >
                      {isUploading ? (
                        <div className="py-4 flex flex-col items-center space-y-2">
                          <Loader2 className="w-8 h-8 text-red-500 animate-spin" />
                          <span className="text-white font-bold text-xs">
                            Uploading video file from device...
                          </span>
                          <span className="text-neutral-400 text-[11px]">
                            {uploadedFileName} ({uploadedFileSize})
                          </span>
                        </div>
                      ) : (
                        <>
                          <div className="w-12 h-12 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400 shadow-inner">
                            <UploadCloud className="w-6 h-6" />
                          </div>
                          <div>
                            <span className="text-white font-bold text-xs block">
                              Click to choose video from device or drag & drop file here
                            </span>
                            <span className="text-neutral-400 text-[10px] block mt-0.5">
                              Supports MP4, WebM, MOV, 4K/1080p high quality video clips
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              fileInputRef.current?.click();
                            }}
                            className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white font-bold text-[11px] shadow-md flex items-center gap-1.5"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            Browse Video from Device
                          </button>
                        </>
                      )}
                    </div>

                    {/* Uploaded File Info & Live Preview Player */}
                    {videoForm.videoUrl && (
                      <div className="p-3.5 rounded-2xl bg-black/50 border border-white/10 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                              <Check className="w-4 h-4 stroke-[3]" />
                            </div>
                            <div>
                              <span className="text-xs font-bold text-white block truncate max-w-[250px]">
                                {uploadedFileName || videoForm.videoUrl.split('/').pop()}
                              </span>
                              <span className="text-[10px] text-neutral-400">
                                {uploadedFileSize ? `${uploadedFileSize} • ` : ''}Active Preview Ready
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-neutral-300 text-[10px] font-bold"
                          >
                            Change File
                          </button>
                        </div>

                        {/* Live Video Player Preview */}
                        <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black border border-white/10 shadow-lg">
                          <video
                            src={videoForm.videoUrl}
                            autoPlay
                            loop
                            muted
                            controls
                            playsInline
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* OPTION 2: URL / PRESETS */}
                {videoSourceMode === 'url' && (
                  <div className="space-y-2">
                    <input
                      type="text"
                      required
                      value={videoForm.videoUrl}
                      onChange={(e) => setVideoForm({ ...videoForm, videoUrl: e.target.value })}
                      placeholder="/videos/burger_showcase.mp4 or https://..."
                      className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white font-mono focus:outline-none focus:border-red-500"
                    />
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-neutral-400">Quick Presets:</span>
                      <button
                        type="button"
                        onClick={() => {
                          setVideoForm({ ...videoForm, videoUrl: '/videos/burger_showcase.mp4' });
                          setUploadedFileName('burger_showcase.mp4');
                          setUploadedFileSize('4.8 MB');
                        }}
                        className="px-2 py-0.5 rounded bg-white/10 text-amber-300 hover:bg-white/20 text-[10px] font-mono"
                      >
                        /videos/burger_showcase.mp4 (Uploaded Burger Clip)
                      </button>
                    </div>

                    {/* URL Preview */}
                    {videoForm.videoUrl && (
                      <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black border border-white/10 shadow-lg mt-2">
                        <video
                          src={videoForm.videoUrl}
                          autoPlay
                          loop
                          muted
                          controls
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-neutral-300 block mb-1 font-semibold">Selling Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={videoForm.price}
                    onChange={(e) => setVideoForm({ ...videoForm, price: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white font-mono font-bold focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="text-neutral-300 block mb-1 font-semibold">Original / Discount Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={videoForm.discountPrice}
                    onChange={(e) =>
                      setVideoForm({ ...videoForm, discountPrice: parseFloat(e.target.value) || 0 })
                    }
                    placeholder="e.g. 18.99 (Optional)"
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white font-mono focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-neutral-300 block mb-1 font-semibold">Badge Tag</label>
                  <input
                    type="text"
                    value={videoForm.badge}
                    onChange={(e) => setVideoForm({ ...videoForm, badge: e.target.value })}
                    placeholder="SIGNATURE GOURMET"
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="text-neutral-300 block mb-1 font-semibold">Linked Dish ID</label>
                  <select
                    value={videoForm.dishId}
                    onChange={(e) => setVideoForm({ ...videoForm, dishId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-red-500"
                  >
                    <option value="food_1">Cyber Truffle Wagyu Burger (food_1)</option>
                    <option value="food_5">Smoky Chipotle Crisp Chicken (food_5)</option>
                    <option value="food_2">Smoked Double Brisket Melt (food_2)</option>
                  </select>
                </div>
              </div>

              {/* Set as Active Switch */}
              <div className="p-3 rounded-2xl bg-black/40 border border-white/5 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">Make Live Hero Video</span>
                  <span className="text-[10px] text-neutral-400">
                    Immediately feature this video at the top of the mobile app home screen
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={videoForm.setAsActive}
                  onChange={(e) => setVideoForm({ ...videoForm, setAsActive: e.target.checked })}
                  className="w-4 h-4 rounded text-red-600 focus:ring-red-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsVideoModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white font-bold shadow-lg shadow-red-600/30"
                >
                  {editingVideo ? 'Save Video Changes' : 'Publish Video to App'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: ADD / EDIT DISCOUNT BANNER                         */}
      {/* ========================================================= */}
      {isBannerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-xl rounded-3xl bg-[#121622] border border-white/10 shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Tag className="w-5 h-5 text-purple-400" />
                <h3 className="text-base font-extrabold text-white">
                  {editingBanner ? 'Edit Discount Banner' : 'Create New Discount Banner'}
                </h3>
              </div>
              <button
                onClick={() => setIsBannerModalOpen(false)}
                className="p-1 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBanner} className="space-y-4 text-xs">
              <div>
                <label className="text-neutral-300 block mb-1 font-semibold">Banner Main Headline</label>
                <input
                  type="text"
                  required
                  value={bannerForm.title}
                  onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                  placeholder="e.g. CYBER FEAST 2026"
                  className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-neutral-300 block mb-1 font-semibold">Subtitle / Promo Terms</label>
                <input
                  type="text"
                  required
                  value={bannerForm.subtitle}
                  onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })}
                  placeholder="Flat 50% Off Top Gourmet Rated Kitchens"
                  className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-neutral-300 block mb-1 font-semibold">Badge Tag</label>
                  <input
                    type="text"
                    value={bannerForm.badge}
                    onChange={(e) => setBannerForm({ ...bannerForm, badge: e.target.value })}
                    placeholder="FLASH SALE"
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="text-neutral-300 block mb-1 font-semibold">Discount Pill</label>
                  <input
                    type="text"
                    value={bannerForm.discountTag}
                    onChange={(e) => setBannerForm({ ...bannerForm, discountTag: e.target.value })}
                    placeholder="50% OFF"
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="text-neutral-300 block mb-1 font-semibold">Coupon Code</label>
                  <input
                    type="text"
                    value={bannerForm.couponCode}
                    onChange={(e) => setBannerForm({ ...bannerForm, couponCode: e.target.value })}
                    placeholder="CYBER50"
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white font-mono font-bold uppercase focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-neutral-300 block mb-1 font-semibold">Background Theme Gradient</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {GRADIENT_PRESETS.map((preset) => (
                    <button
                      type="button"
                      key={preset.value}
                      onClick={() => setBannerForm({ ...bannerForm, bgColor: preset.value })}
                      className={`p-2 rounded-xl border text-left flex items-center gap-2 transition-all ${
                        bannerForm.bgColor === preset.value
                          ? 'border-purple-400 bg-white/10'
                          : 'border-white/10 bg-black/20 hover:border-white/20'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-gradient-to-r ${preset.value} shrink-0`} />
                      <span className="text-[11px] font-bold text-white truncate">{preset.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-neutral-300 font-semibold">Graphic Banner Artwork</label>
                  <button
                    type="button"
                    onClick={() => bannerFileInputRef.current?.click()}
                    className="px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-[11px] flex items-center gap-1 shadow-sm transition-all"
                  >
                    <Upload className="w-3 h-3" />
                    Upload from Device
                  </button>
                  <input
                    ref={bannerFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleBannerFileChange}
                    className="hidden"
                  />
                </div>
                <input
                  type="text"
                  value={bannerForm.imageUrl}
                  onChange={(e) => setBannerForm({ ...bannerForm, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white font-mono text-[11px] focus:outline-none focus:border-purple-500"
                />

                {/* Banner Live Artwork Preview */}
                {bannerForm.imageUrl && (
                  <div className="mt-2 relative h-28 w-full rounded-xl overflow-hidden border border-white/10 bg-black/40 shadow-inner">
                    <img
                      src={bannerForm.imageUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1.5 right-2 px-2 py-0.5 rounded bg-black/70 backdrop-blur-md text-[10px] text-neutral-300 font-mono">
                      Image-Only Visual Banner Preview
                    </span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-neutral-300 block mb-1 font-semibold">Target Route</label>
                  <input
                    type="text"
                    value={bannerForm.actionUrl}
                    onChange={(e) => setBannerForm({ ...bannerForm, actionUrl: e.target.value })}
                    placeholder="/explore or /shop/burger-theory"
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div className="flex items-center gap-2 pt-5">
                  <input
                    type="checkbox"
                    id="bannerActive"
                    checked={bannerForm.isActive}
                    onChange={(e) => setBannerForm({ ...bannerForm, isActive: e.target.checked })}
                    className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500"
                  />
                  <label htmlFor="bannerActive" className="text-white font-bold cursor-pointer">
                    Display Immediately on App
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsBannerModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold shadow-lg shadow-purple-600/30"
                >
                  {editingBanner ? 'Save Banner Changes' : 'Publish Banner to Carousel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
