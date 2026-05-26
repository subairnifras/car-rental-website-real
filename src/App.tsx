/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import AvailabilityFilter from './components/AvailabilityFilter';
import FleetGrid from './components/FleetGrid';
import BookingModal from './components/BookingModal';
import AdminPanel from './components/AdminPanel';
import { Car, Booking, UserProfile, PaymentRecord } from './types';
import {
  INITIAL_CARS,
  INITIAL_BOOKINGS,
  INITIAL_USERS,
  INITIAL_PAYMENTS
} from './data';
import {
  Sparkles,
  Calendar,
  Lock,
  CarFront,
  CheckCircle,
  HelpCircle,
  Info
} from 'lucide-react';

export default function App() {
  // STATE MANAGEMENT WITH LOCAL STORAGE SYNC
  const [cars, setCars] = useState<Car[]>(() => {
    const cached = localStorage.getItem('fleetflow_cars');
    return cached ? JSON.parse(cached) : INITIAL_CARS;
  });

  const [bookings, setBookings] = useState<Booking[]>(() => {
    const cached = localStorage.getItem('fleetflow_bookings');
    return cached ? JSON.parse(cached) : INITIAL_BOOKINGS;
  });

  const [users, setUsers] = useState<UserProfile[]>(() => {
    const cached = localStorage.getItem('fleetflow_users');
    return cached ? JSON.parse(cached) : INITIAL_USERS;
  });

  const [payments, setPayments] = useState<PaymentRecord[]>(() => {
    const cached = localStorage.getItem('fleetflow_payments');
    return cached ? JSON.parse(cached) : INITIAL_PAYMENTS;
  });

  // Current global view switcher: 'showroom' | 'admin'
  const [currentView, setCurrentView] = useState<'showroom' | 'admin'>('showroom');

  // Interactive booking/filtering parameters
  const [filters, setFilters] = useState({
    pickupDate: '2026-05-27',
    returnDate: '2026-05-30',
    pickupLocation: 'Downtown Central Terminus',
    dropoffLocation: 'Downtown Central Terminus',
    carType: 'All',
    sortBy: 'popular',
    searchQuery: ''
  });

  // Selected car for active modal checkout
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);

  // Sync state modifications to Local Storage
  useEffect(() => {
    localStorage.setItem('fleetflow_cars', JSON.stringify(cars));
  }, [cars]);

  useEffect(() => {
    localStorage.setItem('fleetflow_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('fleetflow_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('fleetflow_payments', JSON.stringify(payments));
  }, [payments]);

  // ON SUCCESSFUL CARD TRANSACTION HANDLER
  const handleBookingSuccess = (newBooking: Booking) => {
    // 1. Append the new Booking record to state
    setBookings((prev) => [newBooking, ...prev]);

    // 2. Generate corresponding mock Payment record
    const newPayment: PaymentRecord = {
      id: newBooking.paymentId,
      bookingId: newBooking.id,
      amount: newBooking.totalAmount,
      status: 'succeeded',
      last4: '4242',
      cardBrand: 'Visa',
      createdAt: newBooking.createdAt
    };
    setPayments((prev) => [newPayment, ...prev]);

    // 3. Find if this user already exists, or append them.
    // Also increment booking stats & lifetime total spent.
    setUsers((prevUsers) => {
      const userIdx = prevUsers.findIndex((u) => u.email.toLowerCase() === newBooking.userEmail.toLowerCase());
      if (userIdx !== -1) {
        return prevUsers.map((u, idx) => {
          if (idx === userIdx) {
            return {
              ...u,
              bookingCount: u.bookingCount + 1,
              totalSpent: u.totalSpent + newBooking.totalAmount
            };
          }
          return u;
        });
      } else {
        const newUserProfile: UserProfile = {
          id: `usr-${Math.floor(1000 + Math.random() * 9000)}`,
          name: newBooking.userName,
          email: newBooking.userEmail,
          phone: newBooking.userPhone,
          licenseNumber: newBooking.licenseNumber,
          status: 'verified',
          joinDate: new Date().toISOString().split('T')[0],
          totalSpent: newBooking.totalAmount,
          bookingCount: 1
        };
        return [newUserProfile, ...prevUsers];
      }
    });

    // 4. Update the rented status of the car to 'rented' if dates are overlapping right now.
    // However, keeping availability mathematical (based on booking overlaps) is much safer.
    // We can also actively flag the status in-car model if needed.
  };

  // FILTERED CARS MAPPING LOGIC
  const processedCarsList = React.useMemo(() => {
    let result = [...cars];

    // Filter by category type
    if (filters.carType !== 'All') {
      result = result.filter((c) => c.type === filters.carType);
    }

    // Filter by text search
    if (filters.searchQuery.trim().length > 0) {
      const q = filters.searchQuery.toLowerCase();
      result = result.filter(
        (c) =>
          c.brand.toLowerCase().includes(q) ||
          c.model.toLowerCase().includes(q) ||
          c.type.toLowerCase().includes(q)
      );
    }

    // Sort operations
    if (filters.sortBy === 'price-asc') {
      result.sort((a, b) => a.pricePerDay - b.pricePerDay);
    } else if (filters.sortBy === 'price-desc') {
      result.sort((a, b) => b.pricePerDay - a.pricePerDay);
    } else if (filters.sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [cars, filters]);

  return (
    <div className="min-h-screen bg-slate-50/65 text-slate-900 font-sans antialiased selection:bg-indigo-600 selection:text-white">
      {/* Dynamic Header navbar */}
      <Header
        currentView={currentView}
        onChangeView={setCurrentView}
        bookingCount={bookings.filter((b) => b.status === 'confirmed').length}
      />

      {/* VIEW DELEGATOR PORTAL */}
      {currentView === 'showroom' ? (
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-fade-in">
          {/* Aesthetic Hero Presentation Area */}
          <div className="relative overflow-hidden rounded-3xl bg-slate-950 text-white p-8 sm:p-12 shadow-xl shadow-slate-950/10 border border-slate-800">
            {/* Ambient visual overlay circles */}
            <div className="absolute right-0 top-0 -translate-y-12 translate-x-12 h-96 w-96 rounded-full bg-gradient-to-br from-indigo-500/15 to-transparent blur-3xl pointer-events-none"></div>
            <div className="absolute left-1/3 bottom-0 translate-y-24 h-64 w-64 rounded-full bg-gradient-to-tr from-emerald-500/10 to-transparent blur-2xl pointer-events-none"></div>

            <div className="relative z-10 max-w-2xl space-y-4">
              <span className="inline-flex items-center rounded-full bg-indigo-500/15 border border-indigo-500/30 px-3 py-1 text-[10px] font-mono font-bold text-indigo-300 uppercase tracking-widest leading-none">
                <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                Next Generation Rental Grid
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-none text-white">
                Secure Premium Mobility Instantly At Scale
              </h1>
              <p className="text-sm text-slate-350 max-w-lg leading-relaxed font-medium">
                Our active system tracks real-time overlapping date records dynamically. Book premium vehicles with guaranteed low deductibles, zero deposit VIP waivers, and instant digital checkouts.
              </p>
            </div>
            
            {/* System Status Indicators Foot */}
            <div className="relative z-10 mt-8 pt-6 border-t border-slate-900 flex flex-wrap items-center gap-6 text-xs text-slate-400 font-mono">
              <div className="flex items-center space-x-2">
                <Lock className="h-3.5 w-3.5 text-indigo-400" />
                <span className="font-semibold">Encrypted PCI Compliance Block</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
                <span className="font-semibold">Zero Deductible VIP Elite Policy Available</span>
              </div>
            </div>
          </div>

          {/* Interactive Date Overlap Pick & Filters Panel */}
          <AvailabilityFilter
            filters={filters}
            onChangeFilters={setFilters}
          />

          {/* Real-time Dynamic Availability Warning Message context when Dates change */}
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4.5 flex items-start space-x-3.5 text-xs text-indigo-950 shadow-sm leading-relaxed">
            <Info className="h-5 w-5 text-indigo-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-extrabold text-indigo-900 font-sans text-sm">Date-Aware Reservation Safeguard</p>
              <p className="text-slate-650 mt-1 font-medium">
                Selecting dates <strong className="font-mono text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">{filters.pickupDate}</strong> to <strong className="font-mono text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">{filters.returnDate}</strong>. Our custom calendar locks out overlapping listings so you only see verified available cars.
              </p>
            </div>
          </div>

          {/* Core Fleet Catalog Grid */}
          <FleetGrid
            cars={processedCarsList}
            bookings={bookings}
            pickupDate={filters.pickupDate}
            returnDate={filters.returnDate}
            onSelectCar={(car) => setSelectedCar(car)}
          />
        </main>
      ) : (
        /* Protected Administrative Analytics Area */
        <main className="animate-fade-in bg-slate-50 min-h-[calc(110vh-64px)]">
          <AdminPanel
            cars={cars}
            bookings={bookings}
            users={users}
            payments={payments}
            onUpdateCars={setCars}
            onUpdateBookings={setBookings}
            onUpdateUsers={setUsers}
          />
        </main>
      )}

      {/* CORE SECURE BOOKING FLOW MODAL SHEET WITH SIMULATED GATEWAY */}
      {selectedCar && (
        <BookingModal
          car={selectedCar}
          pickupDate={filters.pickupDate}
          returnDate={filters.returnDate}
          pickupLocation={filters.pickupLocation}
          dropoffLocation={filters.dropoffLocation}
          onClose={() => setSelectedCar(null)}
          onBookingSuccess={handleBookingSuccess}
        />
      )}

      {/* Aesthetic Site Footer */}
      <footer className="w-full border-t border-slate-200 bg-white py-10 mt-20 text-xs text-slate-500 font-mono">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-bold text-slate-900">FLEETFLOW CAR RENTAL PORTAL SYSTEM // © 2026</p>
          <div className="flex space-x-6 text-[11px] font-sans font-semibold text-slate-450">
            <span className="hover:text-indigo-600 transition-colors cursor-pointer">PCI Security Gate</span>
            <span className="hover:text-indigo-600 transition-colors cursor-pointer">Waiver Agreements</span>
            <span className="hover:text-indigo-600 transition-colors cursor-pointer">Developer Ledger</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
