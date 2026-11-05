'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Volume2, VolumeX, ChevronLeft, ChevronRight, Play } from 'lucide-react';

interface FoodVideoShowcaseProps {
  videoSrc?: string;
  className?: string;
  title?: string;
  price?: number;
  onPrev?: () => void;
  onNext?: () => void;
  onSelectIndex?: (index: number) => void;
  hasPrev?: boolean;
  hasNext?: boolean;
  currentIndex?: number;
  totalCount?: number;
}

export default function FoodVideoShowcase({
  videoSrc = '/videos/burger_showcase.mp4',
  className = 'h-[335px] w-full',
  onPrev,
  onNext,
  onSelectIndex,
  hasPrev = false,
  hasNext = false,
  currentIndex = 0,
  totalCount = 1,
}: FoodVideoShowcaseProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  // Auto-play when videoSrc changes
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  }, [videoSrc]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  return (
    <div
      onClick={togglePlay}
      className={`${className} relative rounded-[25px] overflow-hidden cursor-pointer select-none group bg-black shadow-lg border border-white/[0.08]`}
    >
      {/* Background Ambient Glow */}
      <div className="absolute -inset-1 bg-gradient-to-tr from-amber-500/10 via-orange-500/10 to-red-500/10 rounded-3xl blur-xl opacity-60 group-hover:opacity-100 transition duration-500 pointer-events-none" />

      {/* Main Video Element - Minimalist, Auto-play continuous reels */}
      <video
        ref={videoRef}
        src={videoSrc}
        autoPlay
        muted
        playsInline
        onEnded={() => {
          if (hasNext) {
            onNext?.();
          }
        }}
        className="w-full h-full object-cover relative z-10 transition-transform duration-500 group-hover:scale-[1.01]"
      />

      {/* Subtle Bottom Vignette for Contrast */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25 z-10 pointer-events-none" />

      {/* Top Right: Minimalist Sound Toggle */}
      <div className="absolute top-3 right-3 z-20">
        <button
          type="button"
          onClick={toggleMute}
          className="p-2 rounded-full bg-black/45 hover:bg-black/80 backdrop-blur-md text-white transition-all border border-white/10 active:scale-90 shadow-md"
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? (
            <VolumeX className="w-3.5 h-3.5 text-neutral-300" />
          ) : (
            <Volume2 className="w-3.5 h-3.5 text-amber-400" />
          )}
        </button>
      </div>

      {/* Previous Arrow (<) */}
      {hasPrev && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPrev?.();
          }}
          className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/40 hover:bg-black/75 text-white/80 hover:text-white flex items-center justify-center border border-white/15 backdrop-blur-md transition-all active:scale-90 shadow-lg"
          title="Previous Video"
        >
          <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
        </button>
      )}

      {/* Next Arrow (>) */}
      {hasNext && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNext?.();
          }}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/40 hover:bg-black/75 text-white/80 hover:text-white flex items-center justify-center border border-white/15 backdrop-blur-md transition-all active:scale-90 shadow-lg"
          title="Next Video"
        >
          <ChevronRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      )}

      {/* Play/Pause Center Indicator when Paused */}
      {!isPlaying && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 backdrop-blur-[1px]">
          <div className="w-12 h-12 rounded-full bg-black/70 text-white flex items-center justify-center shadow-2xl border border-white/20 backdrop-blur-md">
            <Play className="w-5 h-5 fill-current translate-x-0.5 text-white" />
          </div>
        </div>
      )}

      {/* Clean Minimalist Dots Pagination Indicator (Instagram Reels / Carousel Vibe) */}
      {totalCount > 1 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/10 shadow-xl">
          {Array.from({ length: totalCount }).map((_, idx) => {
            const isActive = idx === currentIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectIndex?.(idx);
                }}
                title={`Video ${idx + 1}`}
                className={`transition-all duration-300 rounded-full ${
                  isActive
                    ? 'w-5 h-1.5 bg-[#E23744] shadow-sm'
                    : 'w-1.5 h-1.5 bg-white/40 hover:bg-white/80'
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
