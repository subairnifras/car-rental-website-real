/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Star, Eye, Zap, Fuel, Sparkles, AlertCircle } from 'lucide-react';
import { Car, Booking } from '../types';
import { isCarAvailable, formatCurrency } from '../utils';

interface FleetGridProps {
  cars: Car[];
  bookings: Booking[];
  pickupDate: string;
  returnDate: string;
  onSelectCar: (car: Car) => void;
}

export default function FleetGrid({
  cars,
  bookings,
  pickupDate,
  returnDate,
  onSelectCar,
}: FleetGridProps) {
  
  return (
    <div className="space-y-6">
      {/* Grid Headline Info */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight">Available Premium Fleet</h2>
          <p className="text-xs text-zinc-500 font-sans mt-0.5">
            Prices include unlimited mileage and standard local breakdown shelter.
          </p>
        </div>
        <div className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-mono text-zinc-600">
          Showing {cars.length} vehicles
        </div>
      </div>

      {cars.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-200 py-16 text-center">
          <AlertCircle className="h-10 w-10 text-zinc-300 mb-3" />
          <h3 className="text-base font-semibold text-zinc-900">No vehicles match filters</h3>
          <p className="text-xs text-zinc-500 mt-1 max-w-sm">
            Try resetting your vehicle category filter chips or type a different search keyword.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cars.map((car) => {
            const available = isCarAvailable(car.id, pickupDate, returnDate, bookings);
            const isMaintenance = car.status === 'maintenance';

            return (
              <div
                key={car.id}
                id={`car-card-${car.id}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:shadow-xl hover:shadow-slate-100/80 hover:border-slate-300/80"
              >
                {/* Image & Badges */}
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-50 border-b border-slate-100">
                  <img
                    src={car.imageUrl}
                    alt={`${car.brand} ${car.model}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  
                  {/* Category Pill */}
                  <div className="absolute top-3.5 left-3.5 rounded-lg bg-slate-900/90 backdrop-blur-sm px-2.5 py-1 text-[9px] font-black text-white uppercase tracking-widest leading-none shadow-sm">
                    {car.type}
                  </div>

                  {/* Status Overlay Badge */}
                  <div className="absolute top-3.5 right-3.5 flex flex-col items-end gap-1.5">
                    {isMaintenance ? (
                      <span className="rounded-lg bg-amber-500/90 backdrop-blur-sm px-2.5 py-1 text-[9px] font-black text-white shadow-sm uppercase tracking-wider leading-none">
                        Maintenance
                      </span>
                    ) : !available ? (
                      <span className="rounded-lg bg-rose-600/90 backdrop-blur-sm px-2.5 py-1 text-[9px] font-black text-white shadow-sm uppercase tracking-wider leading-none">
                        Reserved
                      </span>
                    ) : (
                      <span className="rounded-lg bg-emerald-600/95 backdrop-blur-sm px-2.5 py-1 text-[9px] font-black text-white shadow-sm uppercase tracking-wider leading-none">
                        Active Ready
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Content Details */}
                <div className="flex flex-1 flex-col p-5.5">
                  {/* Brand & Model Name & Rating */}
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors tracking-tight">
                        {car.brand} <span className="font-normal text-slate-500">{car.model}</span>
                      </h3>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5 tracking-wider font-bold">Model Year // {car.year}</p>
                    </div>
                    <div className="flex items-center space-x-1 rounded-lg bg-slate-50 px-2 py-1 text-xs font-bold border border-slate-100">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span className="text-slate-700">{car.rating.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Specification chips row */}
                  <div className="mt-4.5 grid grid-cols-2 gap-2.5 border-y border-slate-100 py-3.5 text-xs">
                    <div className="flex items-center text-slate-500 font-medium">
                      <Zap className="mr-1.5 h-3.5 w-3.5 text-slate-400" />
                      <span>{car.transmission}</span>
                    </div>
                    <div className="flex items-center text-slate-500 font-medium font-mono text-[11px]">
                      <Fuel className="mr-1.5 h-3.5 w-3.5 text-slate-400" />
                      <span>{car.fuelType}</span>
                    </div>
                    <div className="flex items-center text-slate-500 font-medium">
                      <span className="font-mono text-[10px] text-slate-400 mr-2 font-bold">SEATS:</span>
                      <span className="font-semibold text-slate-700">{car.seats} Adults</span>
                    </div>
                    <div className="flex items-center text-slate-500 font-medium">
                      <span className="font-mono text-[10px] text-slate-400 mr-2 font-bold">EFF:</span>
                      <span className="font-semibold text-slate-700 text-ellipsis overflow-hidden whitespace-nowrap">{car.fuelEfficiency}</span>
                    </div>
                  </div>

                  {/* Highlights/Features */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {car.features.slice(0, 2).map((feat, idx) => (
                      <span
                        key={idx}
                        className="rounded bg-slate-50 border border-slate-150 px-2 py-0.5 text-[9px] font-semibold text-slate-500 tracking-wide"
                      >
                        {feat}
                      </span>
                    ))}
                    {car.features.length > 2 && (
                      <span className="rounded bg-slate-50 border border-slate-150 px-1.5 py-0.5 text-[9px] font-semibold text-slate-400 font-mono">
                        +{car.features.length - 2} more
                      </span>
                    )}
                  </div>

                  {/* Price & Primary Call to Action Footer */}
                  <div className="mt-auto pt-5.5 flex items-center justify-between border-t border-slate-50 mt-4.5">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider font-bold">Daily Rate</span>
                      <p className="text-lg font-black text-slate-950 leading-none mt-1 font-mono">
                        {formatCurrency(car.pricePerDay)}
                        <span className="text-xs font-normal text-slate-450 font-sans">/day</span>
                      </p>
                    </div>

                    <button
                      id={`book-btn-${car.id}`}
                      disabled={isMaintenance || !available}
                      onClick={() => onSelectCar(car)}
                      className={`inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-xs font-bold tracking-wider transition-all duration-200 cursor-pointer ${
                        isMaintenance
                          ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200/50'
                          : !available
                          ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-dashed border-slate-200'
                          : 'bg-slate-900 text-white hover:bg-indigo-650 hover:shadow-lg hover:shadow-indigo-650/15'
                      }`}
                    >
                      {isMaintenance ? (
                        'Service Down'
                      ) : !available ? (
                        'Reserved'
                      ) : (
                        <span className="flex items-center">
                          Instant Book
                          <Sparkles className="ml-1.5 h-3.5 w-3.5 text-indigo-300" />
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
