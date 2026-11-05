'use client';

import React, { useState } from 'react';
import {
  Bike,
  CheckCircle2,
  XCircle,
  FileText,
  Star,
  Search,
  DollarSign,
  ShieldAlert
} from 'lucide-react';
import { MOCK_DELIVERY_PARTNER } from '@/lib/mock-data';
import { DeliveryPartner, DriverStatus } from '@/types';

export default function SuperAdminDriversPage() {
  const [drivers, setDrivers] = useState<DeliveryPartner[]>([
    MOCK_DELIVERY_PARTNER,
    {
      id: 'partner_2',
      userId: 'user_driver_2',
      fullName: 'Sara Chen',
      phone: '+1 (555) 789-0123',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200',
      status: 'PENDING',
      vehicleType: 'Scooter',
      vehicleNumber: 'NY-5510',
      currentLatitude: 40.7308,
      currentLongitude: -74.0016,
      isOnline: false,
      todayEarnings: 0,
      totalEarnings: 0,
      todayDeliveries: 0,
      totalDeliveries: 0,
      rating: 5.0,
    },
    {
      id: 'partner_3',
      userId: 'user_driver_3',
      fullName: 'Liam Patel',
      phone: '+1 (555) 432-1098',
      avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200',
      status: 'APPROVED',
      vehicleType: 'Bicycle',
      vehicleNumber: 'ECO-BIKE',
      currentLatitude: 40.7188,
      currentLongitude: -74.0022,
      isOnline: true,
      todayEarnings: 62.00,
      totalEarnings: 1840.00,
      todayDeliveries: 5,
      totalDeliveries: 142,
      rating: 4.88,
    },
  ]);

  const [searchTerm, setSearchTerm] = useState('');

  const handleUpdateStatus = (id: string, newStatus: DriverStatus) => {
    setDrivers(drivers.map((d) => (d.id === id ? { ...d, status: newStatus } : d)));
  };

  const filtered = drivers.filter(
    (d) =>
      d.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.vehicleNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="pb-2 border-b border-white/5">
        <h1 className="text-xl font-extrabold text-white">Courier Fleet & KYC Compliance</h1>
        <p className="text-xs text-neutral-400">
          Verify government driver identification, vehicle roadworthiness, and active courier dispatch radar.
        </p>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search couriers by name or vehicle plate..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#121622] border border-white/10 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-purple-500"
          />
        </div>

        <span className="text-xs font-bold text-neutral-400">
          {filtered.length} Couriers Registered
        </span>
      </div>

      <div className="rounded-3xl bg-[#121622] border border-white/5 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-black/30 border-b border-white/5 text-[10px] uppercase font-black tracking-wider text-neutral-400">
              <tr>
                <th className="p-4">Courier</th>
                <th className="p-4">Vehicle Details</th>
                <th className="p-4">Total Deliveries</th>
                <th className="p-4">Wallet Balance</th>
                <th className="p-4">Status & KYC</th>
                <th className="p-4 text-right">Approval Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-neutral-300">
              {filtered.map((driver) => (
                <tr key={driver.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl overflow-hidden bg-black/40 flex-shrink-0">
                        <img src={driver.avatarUrl} alt={driver.fullName} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <span className="font-bold text-white block">{driver.fullName}</span>
                        <span className="text-[10px] text-neutral-400 font-mono">{driver.phone}</span>
                      </div>
                    </div>
                  </td>

                  <td className="p-4">
                    <div className="flex items-center gap-1.5 font-bold text-white">
                      <Bike className="w-3.5 h-3.5 text-amber-400" />
                      <span>{driver.vehicleType}</span>
                    </div>
                    <span className="text-[10px] text-neutral-400 font-mono block mt-0.5">
                      Plate: {driver.vehicleNumber}
                    </span>
                  </td>

                  <td className="p-4">
                    <span className="font-bold text-white">{driver.totalDeliveries} trips</span>
                    <div className="flex items-center gap-1 text-[10px] text-amber-400 font-bold mt-0.5">
                      <Star className="w-3 h-3 fill-current" />
                      {driver.rating}
                    </div>
                  </td>

                  <td className="p-4">
                    <span className="font-bold text-emerald-400 font-mono">
                      ${driver.todayEarnings.toFixed(2)}
                    </span>
                    <span className="text-[10px] text-neutral-400 block">
                      Lifetime: ${driver.totalEarnings.toFixed(0)}
                    </span>
                  </td>

                  <td className="p-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                        driver.status === 'APPROVED' || driver.status === 'ONLINE'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : driver.status === 'PENDING'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse'
                          : 'bg-red-500/20 text-red-400 border border-red-500/30'
                      }`}
                    >
                      {driver.status}
                    </span>
                  </td>

                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {driver.status === 'PENDING' ? (
                        <>
                          <button
                            onClick={() => handleUpdateStatus(driver.id, 'APPROVED')}
                            className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Approve Driver
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(driver.id, 'REJECTED')}
                            className="px-3 py-1.5 rounded-xl bg-red-600/30 hover:bg-red-600 text-red-300 hover:text-white font-bold text-xs"
                          >
                            Reject
                          </button>
                        </>
                      ) : driver.status === 'APPROVED' || driver.status === 'ONLINE' ? (
                        <button
                          onClick={() => handleUpdateStatus(driver.id, 'SUSPENDED')}
                          className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-red-500/20 text-neutral-400 hover:text-red-400 text-xs font-semibold"
                        >
                          Suspend Fleet
                        </button>
                      ) : (
                        <button
                          onClick={() => handleUpdateStatus(driver.id, 'APPROVED')}
                          className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-400 hover:text-white text-xs font-semibold"
                        >
                          Un-suspend
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
