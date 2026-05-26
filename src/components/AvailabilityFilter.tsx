/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Search, Calendar, MapPin, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { PICKUP_LOCATIONS } from '../data';

interface FilterState {
  pickupDate: string;
  returnDate: string;
  pickupLocation: string;
  dropoffLocation: string;
  carType: string;
  sortBy: string;
  searchQuery: string;
}

interface AvailabilityFilterProps {
  filters: FilterState;
  onChangeFilters: (filters: FilterState) => void;
}

export default function AvailabilityFilter({ filters, onChangeFilters }: AvailabilityFilterProps) {
  const handleFilterChange = (key: keyof FilterState, value: string) => {
    onChangeFilters({
      ...filters,
      [key]: value
    });
  };

  const todayStr = '2026-05-26'; // Match System datetime anchor

  const isDateRangeInvalid = filters.pickupDate && filters.returnDate && (new Date(filters.pickupDate) > new Date(filters.returnDate));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md shadow-slate-100/60 space-y-5">
      {/* Search Input and Basic Info Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 font-medium" />
          <input
            id="search-filter-input"
            type="text"
            className="w-full rounded-xl border border-slate-205 bg-slate-50/50 py-2.5 pl-10 pr-4 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-100/30 focus:outline-none transition-all duration-200"
            placeholder="Search by brand or model (e.g., Tesla, Porsche ...)"
            value={filters.searchQuery}
            onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
          />
        </div>
        
        {/* Sort & Order selection */}
        <div className="flex items-center space-x-2">
          <label htmlFor="sort-select" className="inline-flex items-center text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider">
            <ArrowUpDown className="mr-1 h-3.5 w-3.5" />
            Sort By
          </label>
          <select
            id="sort-select"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 outline-none hover:bg-slate-50 cursor-pointer focus:border-indigo-500 transition-all"
            value={filters.sortBy}
            onChange={(e) => handleFilterChange('sortBy', e.target.value)}
          >
            <option value="popular font-semibold">Recommended</option>
            <option value="price-asc font-semibold">Price: Low to High</option>
            <option value="price-desc font-semibold">Price: High to Low</option>
            <option value="rating font-semibold">Top Rated (4.8+)</option>
          </select>
        </div>
      </div>

      {/* Booking Parameters & Dates Picker */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
        {/* Pickup Hub dropdown */}
        <div className="space-y-1.5 flex flex-col">
          <label htmlFor="pickup-loc-select" className="inline-flex items-center text-xs font-semibold text-slate-700 font-sans">
            <MapPin className="mr-1.5 h-3.5 w-3.5 text-indigo-500" />
            Pick-up Hub
          </label>
          <select
            id="pickup-loc-select"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100/30 focus:outline-none cursor-pointer transition-all"
            value={filters.pickupLocation}
            onChange={(e) => handleFilterChange('pickupLocation', e.target.value)}
          >
            {PICKUP_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        {/* Dropoff hub dropdown */}
        <div className="space-y-1.5 flex flex-col">
          <label htmlFor="dropoff-loc-select" className="inline-flex items-center text-xs font-semibold text-slate-700 font-sans">
            <MapPin className="mr-1.5 h-3.5 w-3.5 text-slate-400" />
            Drop-off Hub
          </label>
          <select
            id="dropoff-loc-select"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100/30 focus:outline-none cursor-pointer transition-all"
            value={filters.dropoffLocation}
            onChange={(e) => handleFilterChange('dropoffLocation', e.target.value)}
          >
            {PICKUP_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        {/* Pickup date */}
        <div className="space-y-1.5 flex flex-col">
          <label htmlFor="pickup-date-input" className="inline-flex items-center text-xs font-semibold text-slate-700 font-sans">
            <Calendar className="mr-1.5 h-3.5 w-3.5 text-indigo-500" />
            Pick-up Date
          </label>
          <input
            id="pickup-date-input"
            type="date"
            min={todayStr}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-600 focus:outline-none font-mono"
            value={filters.pickupDate}
            onChange={(e) => handleFilterChange('pickupDate', e.target.value)}
          />
        </div>

        {/* Return date */}
        <div className="space-y-1.5 flex flex-col">
          <label htmlFor="return-date-input" className="inline-flex items-center text-xs font-semibold text-slate-700 font-sans">
            <Calendar className="mr-1.5 h-3.5 w-3.5 text-slate-400" />
            Return Date
          </label>
          <input
            id="return-date-input"
            type="date"
            min={filters.pickupDate || todayStr}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-600 focus:outline-none font-mono"
            value={filters.returnDate}
            onChange={(e) => handleFilterChange('returnDate', e.target.value)}
          />
        </div>
      </div>

      {/* Date Range Warning Banner */}
      {isDateRangeInvalid && (
        <div className="rounded-xl bg-rose-50 border border-rose-200/80 p-3.5 text-xs text-rose-700 font-medium">
          The return scheduled date must occur after or on the pickup date. Please adjust your date range selection.
        </div>
      )}

      {/* Type category filter chips */}
      <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-slate-100">
        <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider mr-2 font-bold">Category:</span>
        {['All', 'SUV', 'Sedan', 'Sports', 'Electric', 'Luxury'].map((type) => (
          <button
            key={type}
            id={`filter-chip-${type.toLowerCase()}`}
            onClick={() => handleFilterChange('carType', type)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide transition-all cursor-pointer ${
              (filters.carType === type)
                ? 'bg-slate-900 text-white shadow-sm shadow-slate-950/15'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
            }`}
          >
            {type}
          </button>
        ))}
      </div>
    </div>
  );
}
