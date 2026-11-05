'use client';

import React from 'react';
import { History, CheckCircle2, Clock, MapPin, Star } from 'lucide-react';
import DriverShell from '@/components/driver/DriverShell';

export default function DriverHistoryPage() {
  const historyTrips = [
    {
      id: 'zm-trip-902',
      restaurant: 'The Burger Theory & Co.',
      customerArea: 'Tribeca, Hudson St',
      time: 'Today, 2:15 PM',
      distance: '3.4 km',
      earned: 12.80,
      rating: 5,
    },
    {
      id: 'zm-trip-901',
      restaurant: 'Fire & Slice Artisanal Pizzeria',
      customerArea: 'Greenwich Village, Prince St',
      time: 'Today, 1:20 PM',
      distance: '2.1 km',
      earned: 10.50,
      rating: 5,
    },
    {
      id: 'zm-trip-899',
      restaurant: 'Sweet Alchemy Patisserie',
      customerArea: 'Flatiron District',
      time: 'Today, 11:45 AM',
      distance: '4.8 km',
      earned: 15.20,
      rating: 5,
    },
    {
      id: 'zm-trip-884',
      restaurant: 'Tokyo Ramen & Dumpling Bar',
      customerArea: 'Chinatown, Mott St',
      time: 'Yesterday, 8:30 PM',
      distance: '1.8 km',
      earned: 8.90,
      rating: 4,
    },
  ];

  return (
    <DriverShell>
      <div className="p-4 border-b border-amber-500/20 bg-[#0E121B]">
        <h1 className="text-sm font-bold text-white">Completed Trips History</h1>
        <p className="text-[11px] text-neutral-400">Past assignments and ratings</p>
      </div>

      <div className="p-4 space-y-3 pb-24">
        {historyTrips.map((trip) => (
          <div
            key={trip.id}
            className="p-3.5 rounded-2xl bg-[#141823] border border-white/5 space-y-2 text-xs shadow-lg"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-white">{trip.restaurant}</h3>
                <p className="text-[10px] text-neutral-400">{trip.customerArea}</p>
              </div>
              <span className="font-black text-emerald-400 text-sm">
                +${trip.earned.toFixed(2)}
              </span>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-white/5 text-[10px] text-neutral-400">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-neutral-500" />
                {trip.time}
              </span>
              <span>•</span>
              <span>{trip.distance}</span>
              <span>•</span>
              <span className="flex items-center gap-0.5 text-amber-400 font-bold">
                <Star className="w-3 h-3 fill-current" />
                {trip.rating}.0
              </span>
            </div>
          </div>
        ))}
      </div>
    </DriverShell>
  );
}
