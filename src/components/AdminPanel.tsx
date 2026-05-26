/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Car,
  Booking,
  UserProfile,
  PaymentRecord
} from '../types';
import {
  Wrench,
  Users,
  TrendingUp,
  Plus,
  Trash2,
  Edit,
  ShieldAlert,
  Download,
  CheckCircle,
  XCircle,
  AlertTriangle,
  FileSpreadsheet,
  Grid,
  Search,
  Check,
  Fuel,
  Zap,
  DollarSign
} from 'lucide-react';
import { formatCurrency, downloadCSV, generateId } from '../utils';

interface AdminPanelProps {
  cars: Car[];
  bookings: Booking[];
  users: UserProfile[];
  payments: PaymentRecord[];
  onUpdateCars: (cars: Car[]) => void;
  onUpdateBookings: (bookings: Booking[]) => void;
  onUpdateUsers: (users: UserProfile[]) => void;
}

type AdminTab = 'overview' | 'fleet' | 'users' | 'reports';

export default function AdminPanel({
  cars,
  bookings,
  users,
  payments,
  onUpdateCars,
  onUpdateBookings,
  onUpdateUsers,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  
  // Search parameters for different sub-grids
  const [fleetSearch, setFleetSearch] = useState('');
  const [usersSearch, setUsersSearch] = useState('');
  const [reportsSearch, setReportsSearch] = useState('');

  // Car Form states (Add / Edit)
  const [showCarModal, setShowCarModal] = useState(false);
  const [editingCarId, setEditingCarId] = useState<string | null>(null);
  const [carForm, setCarForm] = useState({
    brand: '',
    model: '',
    type: 'SUV' as 'SUV' | 'Sedan' | 'Sports' | 'Electric' | 'Luxury',
    year: 2024,
    pricePerDay: 99,
    transmission: 'Automatic' as 'Automatic' | 'Manual',
    fuelType: 'Gasoline' as 'Gasoline' | 'Diesel' | 'Electric' | 'Hybrid',
    fuelEfficiency: '28 MPG',
    seats: 5,
    imageUrl: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80',
    status: 'available' as 'available' | 'maintenance' | 'rented',
    features: 'Heated Seats, Backup Camera, Bluetooth'
  });

  // METRICS COMPUTATIONS
  const totalRevenue = bookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((sum, b) => sum + b.totalAmount, 0);

  const activeBookingsCount = bookings.filter((b) => b.status === 'confirmed').length;
  
  const fleetUtilizationRate = cars.length > 0 
    ? Math.round((bookings.filter((b) => b.status === 'confirmed').length / cars.length) * 100) 
    : 0;

  const verifiedUsersCount = users.filter((u) => u.status === 'verified').length;

  // REQUISITE FLEET ACTIONS
  const handleOpenAddCar = () => {
    setEditingCarId(null);
    setCarForm({
      brand: '',
      model: '',
      type: 'SUV',
      year: 2024,
      pricePerDay: 99,
      transmission: 'Automatic',
      fuelType: 'Gasoline',
      fuelEfficiency: '28 MPG',
      seats: 5,
      imageUrl: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80',
      status: 'available',
      features: 'Back-up Assist, Proximity Sensors, Apple CarPlay'
    });
    setShowCarModal(true);
  };

  const handleOpenEditCar = (car: Car) => {
    setEditingCarId(car.id);
    setCarForm({
      brand: car.brand,
      model: car.model,
      type: car.type,
      year: car.year,
      pricePerDay: car.pricePerDay,
      transmission: car.transmission,
      fuelType: car.fuelType,
      fuelEfficiency: car.fuelEfficiency,
      seats: car.seats,
      imageUrl: car.imageUrl,
      status: car.status,
      features: car.features.join(', ')
    });
    setShowCarModal(true);
  };

  const handleSaveCar = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedFeatures = carForm.features
      .split(',')
      .map((f) => f.trim())
      .filter((f) => f.length > 0);

    if (editingCarId) {
      // Edit
      const newCars = cars.map((c) => {
        if (c.id === editingCarId) {
          return {
            ...c,
            brand: carForm.brand,
            model: carForm.model,
            type: carForm.type,
            year: Number(carForm.year),
            pricePerDay: Number(carForm.pricePerDay),
            transmission: carForm.transmission,
            fuelType: carForm.fuelType,
            fuelEfficiency: carForm.fuelEfficiency,
            seats: Number(carForm.seats),
            imageUrl: carForm.imageUrl,
            status: carForm.status,
            features: updatedFeatures
          };
        }
        return c;
      });
      onUpdateCars(newCars);
    } else {
      // Add
      const newCar: Car = {
        id: generateId('car'),
        brand: carForm.brand,
        model: carForm.model,
        type: carForm.type,
        year: Number(carForm.year),
        pricePerDay: Number(carForm.pricePerDay),
        transmission: carForm.transmission,
        fuelType: carForm.fuelType,
        fuelEfficiency: carForm.fuelEfficiency,
        seats: Number(carForm.seats),
        imageUrl: carForm.imageUrl || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80',
        status: carForm.status,
        features: updatedFeatures,
        rating: 5.0
      };
      onUpdateCars([newCar, ...cars]);
    }
    setShowCarModal(false);
  };

  const handleDeleteCar = (id: string) => {
    if (window.confirm('Are you sure you want to retire this car from the main active fleet?')) {
      onUpdateCars(cars.filter((c) => c.id !== id));
    }
  };

  const handleToggleMaintenance = (id: string) => {
    const newCars = cars.map((c) => {
      if (c.id === id) {
        const nextStatus = c.status === 'maintenance' ? 'available' : 'maintenance';
        return { ...c, status: nextStatus as 'available' | 'maintenance' };
      }
      return c;
    });
    onUpdateCars(newCars);
  };

  // REQUISITE USER ACTIONS
  const handleToggleUserVerification = (id: string) => {
    const newUsers = users.map((u) => {
      if (u.id === id) {
        const nextStatus = u.status === 'verified' ? 'suspended' : 'verified';
        return { ...u, status: nextStatus as 'verified' | 'suspended' };
      }
      return u;
    });
    onUpdateUsers(newUsers);
  };

  // REQUISITE BOOKING ACTIONS
  const handleUpdateBookingStatus = (id: string, newStatus: 'confirmed' | 'completed' | 'cancelled') => {
    const newBooked = bookings.map((b) => {
      if (b.id === id) {
        return { ...b, status: newStatus };
      }
      return b;
    });
    onUpdateBookings(newBooked);
  };

  // DYNAMIC REPORTS CSV EXPORT ENGINE
  const handleExportCSV = () => {
    let headers = 'Booking ID,Car ID,Driver Name,Driver Email,Pickup Hub,Dropoff Hub,Pickup Date,Return Date,Amount,Status,Insurance,Payment Auth ID,Created On\n';
    const rows = bookings.map((b) => {
      const sanitizedName = b.userName.replace(/"/g, '""');
      const sanitizedPickup = b.pickupLocation.replace(/"/g, '""');
      const sanitizedDropoff = b.dropoffLocation.replace(/"/g, '""');
      return `"${b.id}","${b.carId}","${sanitizedName}","${b.userEmail}","${sanitizedPickup}","${sanitizedDropoff}","${b.pickupDate}","${b.returnDate}",${b.totalAmount},"${b.status}","${b.insuranceType}","${b.paymentId}","${b.createdAt}"`;
    }).join('\n');
    
    downloadCSV(`Fleetflow_Rental_Report_${new Date().toISOString().split('T')[0]}.csv`, headers + rows);
  };

  // SEARCH FILTERS MATCHERS
  const filteredCars = cars.filter(
    (c) =>
      c.brand.toLowerCase().includes(fleetSearch.toLowerCase()) ||
      c.model.toLowerCase().includes(fleetSearch.toLowerCase()) ||
      c.type.toLowerCase().includes(fleetSearch.toLowerCase())
  );

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(usersSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(usersSearch.toLowerCase()) ||
      u.licenseNumber.toLowerCase().includes(usersSearch.toLowerCase())
  );

  const filteredBookings = bookings.filter(
    (b) =>
      b.id.toLowerCase().includes(reportsSearch.toLowerCase()) ||
      b.userName.toLowerCase().includes(reportsSearch.toLowerCase()) ||
      b.userEmail.toLowerCase().includes(reportsSearch.toLowerCase()) ||
      b.carId.toLowerCase().includes(reportsSearch.toLowerCase())
  );

  // SVG Chart dataset representing Monthly Cumulative booking amounts
  const monthlyData = [
    { label: 'Jan', revenue: 1420 },
    { label: 'Feb', revenue: 2190 },
    { label: 'Mar', revenue: 2890 },
    { label: 'Apr', revenue: 3950 },
    { label: 'May', revenue: bookings.reduce((tot, b) => b.status !== 'cancelled' ? tot + b.totalAmount : tot, 0) },
  ];

  const maxRevenue = Math.max(...monthlyData.map((d) => d.revenue), 5000);
  const graphHeight = 160;
  const graphWidth = 550;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 font-sans">
      {/* Admin Title line and CSV exporter trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight font-sans">Administrative Suite</h1>
          <p className="text-[10px] text-slate-400 mt-1 font-mono font-bold tracking-wider">
            OPERATED AT: UTILITY SYSTEM HUB // CONFIG PERSISTED VIA LOCAL STORAGE
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            id="export-csv-top-btn"
            onClick={handleExportCSV}
            className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 tracking-wide inline-flex items-center cursor-pointer shadow-sm transition-all"
          >
            <Download className="mr-1.5 h-4 w-4 text-slate-500" />
            Export Live Sheets CSV
          </button>
        </div>
      </div>

      {/* Internal Navigation tabs for subsections */}
      <div className="flex border-b border-slate-200 space-x-6 text-xs">
        {(['overview', 'fleet', 'users', 'reports'] as AdminTab[]).map((tab) => (
          <button
            key={tab}
            id={`tab-${tab}`}
            onClick={() => setActiveTab(tab)}
            className={`pb-3 font-bold uppercase border-b-2 transition-all cursor-pointer tracking-wider ${
              activeTab === tab
                ? 'border-indigo-600 text-indigo-600 font-extrabold'
                : 'border-transparent text-slate-450 hover:text-slate-900'
            }`}
          >
            {tab === 'users' ? 'Registered Drivers' : tab}
          </button>
        ))}
      </div>

      {/* OVERVIEW CONTENT VIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Bento Stats Display */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Revenue */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5.5 shadow-md shadow-slate-100/50">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-extrabold block">Total Sales Revenue</span>
              <p className="text-2xl font-black text-slate-950 mt-1.5 font-mono tracking-tight">{formatCurrency(totalRevenue)}</p>
              <div className="mt-3 flex items-center space-x-1 text-[11px] text-emerald-600 font-bold">
                <TrendingUp className="h-3.5 w-3.5" />
                <span>+12.8% since last quarter</span>
              </div>
            </div>

            {/* Total confirmed Bookings count */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5.5 shadow-md shadow-slate-100/50">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-extrabold block">Occupied Reservations</span>
              <p className="text-2xl font-black text-slate-950 mt-1.5 font-sans tracking-tight">{activeBookingsCount} Active</p>
              <div className="mt-3 text-[11px] text-slate-500 font-medium">
                Out of <span className="font-mono font-bold text-slate-850">{bookings.length}</span> total log transactions
              </div>
            </div>

            {/* Fleet utilization percentage */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5.5 shadow-md shadow-slate-100/50">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-extrabold block">Fleet Utilization Rate</span>
              <p className="text-2xl font-black text-slate-950 mt-1.5 font-mono tracking-tight">{fleetUtilizationRate}%</p>
              <div className="mt-3 flex items-center space-x-1 text-[11px]">
                <div className="h-1.5 rounded-full bg-slate-100 flex-1 overflow-hidden">
                  <div className="h-full bg-indigo-600" style={{ width: `${fleetUtilizationRate}%` }}></div>
                </div>
              </div>
            </div>

            {/* Verified Drivers count */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5.5 shadow-md shadow-slate-100/50">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-extrabold block font-sans">Verified Drivers</span>
              <p className="text-2xl font-black text-slate-950 mt-1.5 font-sans tracking-tight">{verifiedUsersCount} Drivers</p>
              <div className="mt-3 text-[11px] text-emerald-600 font-semibold">
                {users.filter(u => u.status === 'pending').length} approvals pending
              </div>
            </div>
          </div>

          {/* Interactive Custom SVG Chart Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider">Revenue Stream Projection</h3>
                  <p className="text-xs text-zinc-400">Cumulative rental fees booked per month (in USD terms)</p>
                </div>
                <span className="rounded bg-indigo-50 border border-indigo-100 px-2 py-0.5 font-mono text-xs font-bold text-indigo-600 uppercase">
                  UTC Time Live
                </span>
              </div>

              {/* Custom SVG Line logic with markers */}
              <div className="overflow-x-auto pt-2">
                <svg
                  viewBox={`0 0 ${graphWidth} ${graphHeight + 30}`}
                  className="w-full h-auto min-w-[450px]"
                >
                  {/* Background gridlines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((p, idx) => (
                    <line
                      key={idx}
                      x1="40"
                      y1={30 + p * (graphHeight - 30)}
                      x2={graphWidth - 20}
                      y2={30 + p * (graphHeight - 30)}
                      stroke="#f1f1f5"
                      strokeWidth="1"
                    />
                  ))}

                  {/* Polyline Path Drawing */}
                  <path
                    fill="none"
                    stroke="#4f46e5"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d={monthlyData.map((d, idx) => {
                      const spaceX = 40 + (idx * (graphWidth - 60)) / (monthlyData.length - 1);
                      const coordY = graphHeight - ((d.revenue / maxRevenue) * (graphHeight - 30));
                      return `${idx === 0 ? 'M' : 'L'} ${spaceX} ${coordY}`;
                    }).join(' ')}
                  />

                  {/* Coordinate Data Dots */}
                  {monthlyData.map((d, idx) => {
                    const spaceX = 40 + (idx * (graphWidth - 60)) / (monthlyData.length - 1);
                    const coordY = graphHeight - ((d.revenue / maxRevenue) * (graphHeight - 30));
                    return (
                      <g key={idx}>
                        <circle
                          cx={spaceX}
                          cy={coordY}
                          r="5"
                          fill="#4f46e5"
                          stroke="#ffffff"
                          strokeWidth="2"
                        />
                        <text
                          x={spaceX}
                          y={coordY - 10}
                          textAnchor="middle"
                          fontSize="9"
                          fontFamily="monospace"
                          fontWeight="bold"
                          fill="#18181b"
                        >
                          ${Math.round(d.revenue)}
                        </text>
                        {/* Month Label */}
                        <text
                          x={spaceX}
                          y={graphHeight + 15}
                          textAnchor="middle"
                          fontSize="10"
                          fontFamily="sans-serif"
                          fontWeight="500"
                          fill="#71717a"
                        >
                          {d.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Quick Audit status ledger */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider">Fleet Breakdown status</h3>
              
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                  <div className="flex items-center space-x-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-600"></span>
                    <span className="text-xs font-semibold text-zinc-700">Service Active Available</span>
                  </div>
                  <span className="font-mono text-xs font-bold text-zinc-900">
                    {cars.filter(c => c.status === 'available').length} cars
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                  <div className="flex items-center space-x-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500"></span>
                    <span className="text-xs font-semibold text-zinc-700">Workshop Maintenance</span>
                  </div>
                  <span className="font-mono text-xs font-bold text-zinc-900">
                    {cars.filter(c => c.status === 'maintenance').length} cars
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                  <div className="flex items-center space-x-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-blue-500"></span>
                    <span className="text-xs font-semibold text-zinc-700">Active Rented</span>
                  </div>
                  <span className="font-mono text-xs font-bold text-zinc-900">
                    {cars.filter(c => c.status === 'rented').length} cars
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FLEET MANAGEMENT TAB ACTIONS */}
      {activeTab === 'fleet' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                id="fleet-admin-search"
                type="text"
                className="w-full rounded-xl border border-zinc-200 py-2 pl-10 pr-4 text-xs font-medium focus:outline-none"
                placeholder="Lookup brand or model..."
                value={fleetSearch}
                onChange={(e) => setFleetSearch(e.target.value)}
              />
            </div>
            <button
              id="add-new-car-btn"
              onClick={handleOpenAddCar}
              className="rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-2 text-xs font-bold tracking-wide inline-flex items-center justify-center cursor-pointer"
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Launch New Car
            </button>
          </div>

          {/* Cars management grid */}
          <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
            <p id="fleet-count-summary" className="px-5 py-3 text-[10px] font-mono font-bold text-zinc-400 bg-zinc-50 border-b border-zinc-200">
              ACTIVE INBOUND RECORDS DECLARED: {filteredCars.length} OF {cars.length}
            </p>
            <table className="min-w-full divide-y divide-zinc-200 text-left text-xs">
              <thead className="bg-zinc-50 font-bold uppercase text-zinc-500 font-mono text-[10px]">
                <tr>
                  <th className="px-5 py-3.5">Vehicle Description</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Fee / Day</th>
                  <th className="px-5 py-3.5">Parameters</th>
                  <th className="px-5 py-3.5">Workplace Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 bg-white text-zinc-700">
                {filteredCars.map((car) => (
                  <tr key={car.id} className="hover:bg-zinc-50/50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center space-x-3">
                        <img
                          src={car.imageUrl}
                          alt={car.brand}
                          referrerPolicy="no-referrer"
                          className="h-9 w-14 rounded-lg object-cover border border-zinc-200 flex-shrink-0"
                        />
                        <div>
                          <p className="font-bold text-zinc-900">{car.brand} {car.model}</p>
                          <p className="text-[10px] text-zinc-400 font-mono">ID: {car.id} // Year {car.year}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-medium">{car.type}</td>
                    <td className="px-5 py-3.5 font-mono font-bold text-zinc-900">
                      {formatCurrency(car.pricePerDay)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex space-x-2 text-[10px] font-medium text-zinc-500">
                        <span className="flex items-center rounded-md bg-zinc-100 px-2 py-0.5">
                          <Zap className="mr-1 h-3 w-3" />
                          {car.transmission}
                        </span>
                        <span className="flex items-center rounded-md bg-zinc-100 px-2 py-0.5">
                          <Fuel className="mr-1 h-3 w-3" />
                          {car.fuelType}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      {car.status === 'maintenance' ? (
                        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-800 uppercase tracking-wider">
                          Workshop Repair
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                          Ready Active
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-1 whitespace-nowrap">
                      <button
                        id={`toggle-maint-btn-${car.id}`}
                        onClick={() => handleToggleMaintenance(car.id)}
                        className="rounded-lg border border-zinc-200 hover:bg-zinc-50 p-1.5 text-zinc-600 inline-flex items-center justify-center cursor-pointer"
                        title="Toggle Maintenance Mode"
                      >
                        <Wrench className="h-4 w-4" />
                      </button>
                      <button
                        id={`edit-car-btn-${car.id}`}
                        onClick={() => handleOpenEditCar(car)}
                        className="rounded-lg border border-zinc-200 hover:bg-zinc-50 p-1.5 text-indigo-600 inline-flex items-center justify-center cursor-pointer"
                        title="Edit Details"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        id={`delete-car-btn-${car.id}`}
                        onClick={() => handleDeleteCar(car.id)}
                        className="rounded-lg border border-zinc-200 hover:bg-rose-50 p-1.5 text-rose-600 inline-flex items-center justify-center cursor-pointer"
                        title="Delete vehicle"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REGISTERED DRIVERS DIRECTORY TAB */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              id="users-admin-search"
              type="text"
              className="w-full rounded-xl border border-zinc-200 py-2 pl-10 pr-4 text-xs font-medium focus:outline-none"
              placeholder="Search by driver email or verification license..."
              value={usersSearch}
              onChange={(e) => setUsersSearch(e.target.value)}
            />
          </div>

          <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
            <table className="min-w-full divide-y divide-zinc-200 text-left text-xs">
              <thead className="bg-zinc-50 font-bold uppercase text-zinc-500 font-mono text-[10px]">
                <tr>
                  <th className="px-5 py-3.5">Name & Address</th>
                  <th className="px-5 py-3.5">License Number</th>
                  <th className="px-5 py-3.5">Approval Status</th>
                  <th className="px-5 py-3.5">Volume Count</th>
                  <th className="px-5 py-3.5">LTV Spent</th>
                  <th className="px-5 py-3.5 text-right">Verification Override</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 bg-white text-zinc-700">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-zinc-50/50">
                    <td className="px-5 py-3.5">
                      <div>
                        <p className="font-bold text-zinc-900">{user.name}</p>
                        <p className="text-[10px] text-zinc-400 font-mono">{user.email} // Join date {user.joinDate}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono">{user.licenseNumber}</td>
                    <td className="px-5 py-3.5">
                      {user.status === 'verified' ? (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                          Cleared Valid
                        </span>
                      ) : user.status === 'pending' ? (
                        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-800 uppercase tracking-wider">
                          Audit Pending
                        </span>
                      ) : (
                        <span className="rounded-full bg-rose-100 px-2.5 py-1 text-[10px] font-bold text-rose-800 uppercase tracking-wider">
                          Suspended
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-mono">{user.bookingCount} Rentings</td>
                    <td className="px-5 py-3.5 font-mono font-bold text-zinc-950">
                      {formatCurrency(user.totalSpent)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        id={`toggle-user-verify-btn-${user.id}`}
                        onClick={() => handleToggleUserVerification(user.id)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer transition-all border ${
                          user.status === 'verified'
                            ? 'border-zinc-200 text-rose-600 hover:bg-rose-50'
                            : 'border-zinc-200 text-emerald-600 bg-emerald-50/20 hover:bg-emerald-50'
                        }`}
                      >
                        {user.status === 'verified' ? 'Suspend Account' : 'Verify Driver'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RENTAL REPORTS AUDIT TAB */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                id="reports-admin-search"
                type="text"
                className="w-full rounded-xl border border-zinc-200 py-2 pl-10 pr-4 text-xs font-medium focus:outline-none"
                placeholder="Search transaction code or name..."
                value={reportsSearch}
                onChange={(e) => setReportsSearch(e.target.value)}
              />
            </div>
            
            <button
              id="export-csv-reports-btn"
              onClick={handleExportCSV}
              className="rounded-xl bg-zinc-900 text-white px-4 py-2 text-xs font-semibold inline-flex items-center justify-center cursor-pointer shadow-sm"
            >
              <FileSpreadsheet className="mr-1.5 h-4 w-4" />
              Download Audit Spreadsheet
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
            <table className="min-w-full divide-y divide-zinc-200 text-left text-xs">
              <thead className="bg-zinc-50 font-bold uppercase text-zinc-500 font-mono text-[10px]">
                <tr>
                  <th className="px-5 py-3.5">Booking Certificate</th>
                  <th className="px-5 py-3.5">Selected Car</th>
                  <th className="px-5 py-3.5">Driver & Contacts</th>
                  <th className="px-5 py-3.5">Schedules Pick/Return</th>
                  <th className="px-5 py-3.5">Revenue Total</th>
                  <th className="px-5 py-3.5">Security status</th>
                  <th className="px-5 py-3.5 text-right">Change Reservation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 bg-white text-zinc-700">
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-zinc-50/50">
                    <td className="px-5 py-3.5 font-mono font-bold text-zinc-900">{b.id}</td>
                    <td className="px-5 py-3.5 font-medium">{b.carId}</td>
                    <td className="px-5 py-3.5 font-medium">
                      <div>
                        <p className="font-bold text-zinc-900">{b.userName}</p>
                        <p className="text-[10px] text-zinc-400 font-mono">{b.userEmail}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div>
                        <p className="text-[11px] font-bold text-zinc-800">{b.pickupDate} → {b.returnDate}</p>
                        <p className="text-[9px] text-zinc-400 font-sans">{b.pickupLocation}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono font-bold text-indigo-650">
                      {formatCurrency(b.totalAmount)}
                    </td>
                    <td className="px-5 py-3.5 uppercase text-[10px] font-bold">
                      {b.status === 'confirmed' ? (
                        <span className="rounded bg-emerald-50 border border-emerald-100 px-2 py-1 text-emerald-700">
                          Active Ready
                        </span>
                      ) : b.status === 'completed' ? (
                        <span className="rounded bg-zinc-100 border border-zinc-200 px-2 py-1 text-zinc-600">
                          Returned
                        </span>
                      ) : (
                        <span className="rounded bg-rose-50 border border-rose-100 px-2 py-1 text-rose-700">
                          Rescheduled
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-1 whitespace-nowrap">
                      {b.status === 'confirmed' && (
                        <>
                          <button
                            id={`complete-book-btn-${b.id}`}
                            onClick={() => handleUpdateBookingStatus(b.id, 'completed')}
                            className="rounded-lg bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-700 px-2 py-1 font-bold font-mono text-[9px] cursor-pointer"
                          >
                            Mark Returned
                          </button>
                          <button
                            id={`cancel-book-btn-${b.id}`}
                            onClick={() => handleUpdateBookingStatus(b.id, 'cancelled')}
                            className="rounded-lg bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 px-2 py-1 font-bold font-mono text-[9px] cursor-pointer"
                          >
                            Void Order
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CAR MANAGEMENT DIALOG MODAL (Add / Edit) */}
      {showCarModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-205 bg-white shadow-2xl transition-all">
            <div className="border-b border-zinc-100 px-6 py-4.5 flex justify-between items-center">
              <h3 className="text-base font-bold text-zinc-900 tracking-tight">
                {editingCarId ? 'Update Existing Vehicle Details' : 'Introduce New Fleet Vehicle'}
              </h3>
              <button
                id="car-modal-close-btn"
                onClick={() => setShowCarModal(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCar} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="form-brand-input" className="text-xs font-semibold text-zinc-700">Brand Name *</label>
                  <input
                    id="form-brand-input"
                    type="text"
                    required
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 focus:outline-none"
                    placeholder="E.g., Tesla"
                    value={carForm.brand}
                    onChange={(e) => setCarForm({ ...carForm, brand: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="form-model-input" className="text-xs font-semibold text-zinc-700">Model Name *</label>
                  <input
                    id="form-model-input"
                    type="text"
                    required
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 focus:outline-none"
                    placeholder="E.g., Model S"
                    value={carForm.model}
                    onChange={(e) => setCarForm({ ...carForm, model: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="form-type-select" className="text-xs font-semibold text-zinc-700">Category Type</label>
                  <select
                    id="form-type-select"
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 focus:outline-none"
                    value={carForm.type}
                    onChange={(e) => setCarForm({ ...carForm, type: e.target.value as any })}
                  >
                    {['SUV', 'Sedan', 'Sports', 'Electric', 'Luxury'].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="form-price-input" className="text-xs font-semibold text-zinc-700">Daily Rental Fee (USD) *</label>
                  <input
                    id="form-price-input"
                    type="number"
                    required
                    min={1}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 focus:outline-none font-mono"
                    value={carForm.pricePerDay}
                    onChange={(e) => setCarForm({ ...carForm, pricePerDay: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="form-trans-select" className="text-xs font-semibold text-zinc-700">Transmission</label>
                  <select
                    id="form-trans-select"
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800"
                    value={carForm.transmission}
                    onChange={(e) => setCarForm({ ...carForm, transmission: e.target.value as any })}
                  >
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="form-fuel-select" className="text-xs font-semibold text-zinc-700">Fuel Grade</label>
                  <select
                    id="form-fuel-select"
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800"
                    value={carForm.fuelType}
                    onChange={(e) => setCarForm({ ...carForm, fuelType: e.target.value as any })}
                  >
                    <option value="Gasoline">Gasoline</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Electric">Electric</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label htmlFor="form-year-input" className="text-xs font-semibold text-zinc-700">Year *</label>
                  <input
                    id="form-year-input"
                    type="number"
                    required
                    min={2018}
                    max={2027}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800"
                    value={carForm.year}
                    onChange={(e) => setCarForm({ ...carForm, year: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="form-seats-input" className="text-xs font-semibold text-zinc-700">Seats Count *</label>
                  <input
                    id="form-seats-input"
                    type="number"
                    required
                    min={2}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800"
                    value={carForm.seats}
                    onChange={(e) => setCarForm({ ...carForm, seats: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1 col-span-1">
                  <label htmlFor="form-eff-input" className="text-xs font-semibold text-zinc-700">Efficiency</label>
                  <input
                    id="form-eff-input"
                    type="text"
                    required
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800"
                    placeholder="E.g., 28 MPG"
                    value={carForm.fuelEfficiency}
                    onChange={(e) => setCarForm({ ...carForm, fuelEfficiency: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="form-image-input" className="text-xs font-semibold text-zinc-700">Vehicle Image Unsplash Link</label>
                <input
                  id="form-image-input"
                  type="url"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800"
                  placeholder="Can be empty for fallback placeholder"
                  value={carForm.imageUrl}
                  onChange={(e) => setCarForm({ ...carForm, imageUrl: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="form-features-input" className="text-xs font-semibold text-zinc-700">Highlight Features (Comma separated)</label>
                <input
                  id="form-features-input"
                  type="text"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800"
                  placeholder="E.g., Autopilot, Moonroof, Cold Climate Seats"
                  value={carForm.features}
                  onChange={(e) => setCarForm({ ...carForm, features: e.target.value })}
                />
              </div>

              <div className="flex justify-end pt-4 space-x-2 border-t border-zinc-100">
                <button
                  id="car-form-cancel-btn"
                  type="button"
                  onClick={() => setShowCarModal(false)}
                  className="rounded-xl border border-zinc-200 hover:bg-zinc-50 px-4 py-2.5 text-xs font-semibold text-zinc-650 cursor-pointer"
                >
                  Discard Changes
                </button>
                <button
                  id="car-form-submit-btn"
                  type="submit"
                  className="rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white px-5 py-2.5 text-xs font-bold tracking-wide cursor-pointer"
                >
                  Save Vehicles Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
