'use client';

import React, { useState } from 'react';
import { MapPin, Navigation, X, Check, Plus, Home, Briefcase, Compass } from 'lucide-react';
import { useLocationStore } from '@/lib/store';
import { Address } from '@/types';

interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LocationModal({ isOpen, onClose }: LocationModalProps) {
  const { selectedAddress, addresses, setSelectedAddress, detectCurrentGPS, isDetectingGPS, addAddress } = useLocationStore();
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    type: 'Home' as 'Home' | 'Work' | 'Other',
    fullName: 'Sophia Martinez',
    phone: '+1 (555) 234-5678',
    city: 'New York',
    area: 'Greenwich Village',
    road: 'Bleecker Street',
    block: 'Suite 201',
    houseNo: '245',
    completeAddress: '245 Bleecker Street, Suite 201, New York, NY 10014',
    deliveryInstructions: 'Door code: #4192',
  });

  if (!isOpen) return null;

  const handleSaveNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const newAddr: Address = {
      id: 'addr_' + Date.now(),
      userId: 'user_cust_1',
      type: formData.type,
      fullName: formData.fullName,
      phone: formData.phone,
      city: formData.city,
      area: formData.area,
      road: formData.road,
      block: formData.block,
      houseNo: formData.houseNo,
      completeAddress: formData.completeAddress,
      latitude: 40.7308,
      longitude: -74.0016,
      deliveryInstructions: formData.deliveryInstructions,
      isDefault: false,
    };
    addAddress(newAddr);
    setSelectedAddress(newAddr);
    setShowAddForm(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
      <div
        className="w-full max-w-[420px] bg-[#121217] border border-white/[0.08] rounded-t-2xl sm:rounded-2xl p-4 shadow-2xl max-h-[88vh] overflow-y-auto"
        style={{ fontFamily: "'Manrope', sans-serif" }}
      >
        {/* Header: Clean & Standard */}
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-slate-300">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-[15px] font-semibold text-white">Delivery Location</h3>
              <p className="text-[11px] text-neutral-400">Select or add your destination</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-white/[0.05] hover:bg-white/10 text-neutral-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* GPS Button: Clean, standard, non-flashy */}
        <div className="my-3">
          <button
            onClick={async () => {
              await detectCurrentGPS();
              onClose();
            }}
            disabled={isDetectingGPS}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#1C1C24] hover:bg-[#252532] border border-white/[0.08] text-white text-[13px] font-medium transition-all active:scale-[0.99] disabled:opacity-50"
          >
            <Navigation className={`w-3.5 h-3.5 text-neutral-300 ${isDetectingGPS ? 'animate-spin' : ''}`} />
            <span>{isDetectingGPS ? 'Detecting Location...' : 'Use Current GPS Location'}</span>
          </button>
        </div>

        {/* Saved Addresses List */}
        {!showAddForm ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Saved Addresses
              </span>
              <button
                onClick={() => setShowAddForm(true)}
                className="text-[12px] font-medium text-slate-300 hover:text-white flex items-center gap-1 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add New
              </button>
            </div>

            <div className="space-y-2">
              {addresses.map((addr) => {
                const isSelected = selectedAddress?.id === addr.id;
                const Icon = addr.type === 'Home' ? Home : addr.type === 'Work' ? Briefcase : Compass;

                return (
                  <div
                    key={addr.id}
                    onClick={() => {
                      setSelectedAddress(addr);
                      onClose();
                    }}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-[#181822] border-white/20'
                        : 'bg-[#15151C] border-white/[0.05] hover:border-white/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <div className="w-7 h-7 rounded-lg mt-0.5 bg-white/[0.05] flex items-center justify-center text-slate-300 flex-shrink-0">
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[13px] font-semibold text-white">{addr.type}</span>
                            <span className="text-[11px] text-neutral-400">({addr.area})</span>
                          </div>
                          <p className="text-[12px] text-neutral-300 mt-0.5 line-clamp-1">{addr.completeAddress}</p>
                          {addr.deliveryInstructions && (
                            <p className="text-[11px] text-neutral-400 mt-0.5">
                              Note: {addr.deliveryInstructions}
                            </p>
                          )}
                        </div>
                      </div>
                      {isSelected && (
                        <div className="w-4 h-4 rounded-full bg-white text-black flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Add New Address Form */
          <form onSubmit={handleSaveNewAddress} className="space-y-3 pt-1">
            <div className="flex items-center justify-between pb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                New Address
              </span>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="text-[11px] text-neutral-400 hover:text-white"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(['Home', 'Work', 'Other'] as const).map((t) => (
                <button
                  type="button"
                  key={t}
                  onClick={() => setFormData({ ...formData, type: t })}
                  className={`py-1.5 rounded-lg text-[12px] font-medium border transition-colors ${
                    formData.type === t
                      ? 'bg-white text-black border-white'
                      : 'bg-white/[0.04] border-white/[0.08] text-neutral-300'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div>
              <label className="text-[11px] text-neutral-400 block mb-1">Street Address</label>
              <input
                required
                value={formData.completeAddress}
                onChange={(e) => setFormData({ ...formData, completeAddress: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg bg-black/40 border border-white/[0.08] text-white text-[12px] focus:outline-none focus:border-white/30"
                placeholder="Building, street, apartment"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-neutral-400 block mb-1">Area</label>
                <input
                  required
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg bg-black/40 border border-white/[0.08] text-white text-[12px] focus:outline-none focus:border-white/30"
                  placeholder="e.g. Soho"
                />
              </div>
              <div>
                <label className="text-[11px] text-neutral-400 block mb-1">City</label>
                <input
                  required
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg bg-black/40 border border-white/[0.08] text-white text-[12px] focus:outline-none focus:border-white/30"
                  placeholder="New York"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] text-neutral-400 block mb-1">Rider Instructions</label>
              <input
                value={formData.deliveryInstructions}
                onChange={(e) => setFormData({ ...formData, deliveryInstructions: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg bg-black/40 border border-white/[0.08] text-white text-[12px] focus:outline-none focus:border-white/30"
                placeholder="Leave at door, gate code, etc."
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-white hover:bg-neutral-200 text-black text-[13px] font-semibold mt-2 transition-colors"
            >
              Save & Select
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
