/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CarFront, Shield, Wrench, FileText, CalendarRange } from 'lucide-react';

interface HeaderProps {
  currentView: 'showroom' | 'admin';
  onChangeView: (view: 'showroom' | 'admin') => void;
  bookingCount: number;
}

export default function Header({ currentView, onChangeView, bookingCount }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-md shadow-sm">
      <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Identity */}
        <div className="flex items-center space-x-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white shadow-md shadow-indigo-950/20 ring-1 ring-white/10">
            <CarFront className="h-5 w-5 text-indigo-150 animate-pulse" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-slate-900 font-sans">
              Fleetflow <span className="text-indigo-600">Rent</span>
            </h1>
            <p className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest leading-none">
              Premium Mobility Solutions
            </p>
          </div>
        </div>

        {/* Navigation Buttons */}
        <nav className="flex items-center space-x-2.5">
          <button
            id="nav-showroom-btn"
            onClick={() => onChangeView('showroom')}
            className={`flex items-center space-x-2 rounded-xl px-4 py-2 text-xs font-semibold tracking-wide transition-all duration-200 ${
              currentView === 'showroom'
                ? 'bg-indigo-50/80 text-indigo-700 ring-1 ring-indigo-155/50 border border-indigo-100'
                : 'text-slate-600 border border-transparent hover:bg-slate-50 hover:text-slate-950'
            }`}
          >
            <CalendarRange className="h-4 w-4" />
            <span>Fleet Showroom</span>
            {bookingCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1.5 text-[9px] font-black text-white shadow-sm">
                {bookingCount}
              </span>
            )}
          </button>

          <button
            id="nav-admin-btn"
            onClick={() => onChangeView('admin')}
            className={`flex items-center space-x-2 rounded-xl px-4 py-2 text-xs font-semibold tracking-wide transition-all duration-200 ${
              currentView === 'admin'
                ? 'bg-slate-900 text-white shadow-md shadow-slate-950/20 ring-1 ring-slate-800'
                : 'text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Shield className="h-4 w-4" />
            <span>Admin Center</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
