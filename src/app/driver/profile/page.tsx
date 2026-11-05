'use client';

import React from 'react';
import {
  Bike,
  ShieldCheck,
  FileText,
  Phone,
  Mail,
  CheckCircle2,
  AlertTriangle,
  LogOut
} from 'lucide-react';
import DriverShell from '@/components/driver/DriverShell';
import { useAuthStore } from '@/lib/store';
import { MOCK_DELIVERY_PARTNER } from '@/lib/mock-data';

export default function DriverProfilePage() {
  const { currentUser, logout } = useAuthStore();
  const partner = MOCK_DELIVERY_PARTNER;

  const displayName = currentUser?.fullName || partner.fullName;
  const displayPhone = currentUser?.phone || partner.phone;
  const displayVehicle = currentUser?.vehicleType || partner.vehicleType;
  const displayPlate = currentUser?.vehicleNumber || partner.vehicleNumber;

  return (
    <DriverShell>
      <div className="p-4 border-b border-amber-500/20 bg-[#0E121B] flex items-center justify-between">
        <h1 className="text-sm font-bold text-white">Partner Profile & KYC</h1>
        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" /> Approved
        </span>
      </div>

      <div className="p-4 space-y-4 pb-24">
        {/* Profile Identity Card */}
        <div className="p-4 rounded-3xl bg-[#141823] border border-amber-500/20 space-y-3 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-amber-500/30 shadow-md">
              <img
                src={currentUser?.avatarUrl || partner.avatarUrl}
                alt={displayName}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">{displayName}</h2>
              <p className="text-xs text-neutral-400">{displayPhone}</p>
              <p className="text-[11px] text-amber-400 font-medium">Partner ID: #{currentUser?.id?.substring(0, 10) || 'DRV-84910'}</p>
            </div>
          </div>
        </div>

        {/* Registered Vehicle Details */}
        <div className="p-4 rounded-3xl bg-[#141823] border border-white/5 space-y-3 text-xs">
          <div className="flex items-center gap-2 font-bold text-white">
            <Bike className="w-4 h-4 text-amber-400" />
            <span>Registered Vehicle Information</span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between p-2.5 rounded-xl bg-black/20 border border-white/5">
              <span className="text-neutral-400">Vehicle Type</span>
              <span className="font-bold text-white">{displayVehicle}</span>
            </div>
            <div className="flex justify-between p-2.5 rounded-xl bg-black/20 border border-white/5">
              <span className="text-neutral-400">License Plate</span>
              <span className="font-mono font-bold text-amber-300">{displayPlate}</span>
            </div>
            <div className="flex justify-between p-2.5 rounded-xl bg-black/20 border border-white/5">
              <span className="text-neutral-400">Insurance & Pollution</span>
              <span className="text-emerald-400 font-bold">Valid through Oct 2027</span>
            </div>
          </div>
        </div>

        {/* KYC Compliance Status */}
        <div className="p-4 rounded-3xl bg-[#141823] border border-white/5 space-y-3 text-xs">
          <div className="flex items-center gap-2 font-bold text-white">
            <FileText className="w-4 h-4 text-emerald-400" />
            <span>Government Verification Documents</span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <span className="font-medium">Driver's License Photo</span>
              <span className="text-[10px] font-bold">VERIFIED</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <span className="font-medium">Criminal Background Check</span>
              <span className="text-[10px] font-bold">CLEARED</span>
            </div>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={() => logout()}
          className="w-full py-3 rounded-2xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 font-bold text-xs flex items-center justify-center gap-2 transition-colors mt-2"
        >
          <LogOut className="w-4 h-4" />
          Log Out of Courier Account
        </button>
      </div>
    </DriverShell>
  );
}
