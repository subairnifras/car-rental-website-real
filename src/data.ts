/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Car, Booking, UserProfile, PaymentRecord } from './types';

export const PICKUP_LOCATIONS = [
  'Downtown Central Terminus',
  'International Airport (T1 Arrival)',
  'Grand Financial District Hub',
  'Westside Coastal Pier Station',
  'Northern Heights Executive Center'
];

export const INITIAL_CARS: Car[] = [
  {
    id: 'car-1',
    brand: 'Tesla',
    model: 'Model S Plaid',
    type: 'Electric',
    year: 2024,
    pricePerDay: 149,
    transmission: 'Automatic',
    fuelType: 'Electric',
    fuelEfficiency: '102 MPGe',
    seats: 5,
    imageUrl: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=800&q=80',
    status: 'available',
    features: ['Autopilot', 'Supercharging Access', 'Heated & Ventilated Seats', 'Panoramic Sunroof', 'Ludicrous Mode Speed'],
    rating: 4.9
  },
  {
    id: 'car-2',
    brand: 'Porsche',
    model: '911 Carrera GTS',
    type: 'Sports',
    year: 2023,
    pricePerDay: 219,
    transmission: 'Automatic',
    fuelType: 'Gasoline',
    fuelEfficiency: '23 MPG',
    seats: 4,
    imageUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
    status: 'available',
    features: ['Sport Chrono Package', 'Active Suspension', 'Bose Surround Audio', 'Carbon Fibre Trim', 'Launch Control'],
    rating: 4.95
  },
  {
    id: 'car-3',
    brand: 'Land Rover',
    model: 'Range Rover Sport',
    type: 'SUV',
    year: 2023,
    pricePerDay: 169,
    transmission: 'Automatic',
    fuelType: 'Diesel',
    fuelEfficiency: '28 MPG',
    seats: 7,
    imageUrl: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80',
    status: 'available',
    features: ['Adaptive Air Suspension', 'Meridian sound system', 'All-Wheel Drive', 'Terrain Response 2', 'Cooler Box'],
    rating: 4.75
  },
  {
    id: 'car-4',
    brand: 'Mercedes-Benz',
    model: 'E-Class Sedan',
    type: 'Luxury',
    year: 2023,
    pricePerDay: 129,
    transmission: 'Automatic',
    fuelType: 'Hybrid',
    fuelEfficiency: '34 MPG',
    seats: 5,
    imageUrl: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=800&q=80',
    status: 'available',
    features: ['MBUX Infotainment', 'Augmented Reality HUD', 'Ambient Lighting', 'Active Distance Assist', 'Soft Close Doors'],
    rating: 4.8
  },
  {
    id: 'car-5',
    brand: 'Audi',
    model: 'Q8 e-tron',
    type: 'SUV',
    year: 2024,
    pricePerDay: 159,
    transmission: 'Automatic',
    fuelType: 'Electric',
    fuelEfficiency: '85 MPGe',
    seats: 5,
    imageUrl: 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=800&q=80',
    status: 'available',
    features: ['Virtual Mirrors', 'Matrix LED Lights', 'Quattro Electric Drive', 'Bang & Olufsen 3D Sound', '4-Zone AC'],
    rating: 4.88
  },
  {
    id: 'car-6',
    brand: 'BMW',
    model: '330i M Sport',
    type: 'Sedan',
    year: 2023,
    pricePerDay: 99,
    transmission: 'Automatic',
    fuelType: 'Gasoline',
    fuelEfficiency: '30 MPG',
    seats: 5,
    imageUrl: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80',
    status: 'available',
    features: ['M Sport Suspension', 'Live Cockpit Professional', 'Wireless Apple CarPlay', 'Reverse Assistant', 'Launch Control'],
    rating: 4.65
  }
];

export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'usr-1',
    name: 'Sarah Mitchell',
    email: 'sarah.mitchell@outlook.com',
    phone: '+1 (555) 381-0492',
    licenseNumber: 'DL-93821-NJ',
    status: 'verified',
    joinDate: '2025-11-12',
    totalSpent: 960,
    bookingCount: 3
  },
  {
    id: 'usr-2',
    name: 'Marcus Chen',
    email: 'marcus.chen@gmail.com',
    phone: '+1 (555) 722-1049',
    licenseNumber: 'DL-57820-CA',
    status: 'verified',
    joinDate: '2026-01-08',
    totalSpent: 2190,
    bookingCount: 5
  },
  {
    id: 'usr-3',
    name: 'Elena Rostova',
    email: 'elena@rostova-design.io',
    phone: '+1 (555) 490-2817',
    licenseNumber: 'DL-11928-NY',
    status: 'pending',
    joinDate: '2026-05-15',
    totalSpent: 420,
    bookingCount: 1
  },
  {
    id: 'usr-4',
    name: 'Devon Foster',
    email: 'd.foster@ventures.co',
    phone: '+1 (555) 893-7721',
    licenseNumber: 'DL-84729-TX',
    status: 'suspended',
    joinDate: '2025-08-20',
    totalSpent: 1290,
    bookingCount: 4
  }
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'TXN-948120',
    carId: 'car-1',
    userEmail: 'marcus.chen@gmail.com',
    userName: 'Marcus Chen',
    userPhone: '+1 (555) 722-1049',
    licenseNumber: 'DL-57820-CA',
    pickupDate: '2026-05-20',
    returnDate: '2026-05-23',
    pickupLocation: 'International Airport (T1 Arrival)',
    dropoffLocation: 'International Airport (T1 Arrival)',
    totalAmount: 491.70,
    status: 'completed',
    insuranceType: 'premium',
    paymentId: 'PAY-481920',
    createdAt: '2026-05-18T10:14:00Z'
  },
  {
    id: 'TXN-381928',
    carId: 'car-2',
    userEmail: 'sarah.mitchell@outlook.com',
    userName: 'Sarah Mitchell',
    userPhone: '+1 (555) 381-0492',
    licenseNumber: 'DL-93821-NJ',
    pickupDate: '2026-05-28',
    returnDate: '2026-05-30',
    pickupLocation: 'Downtown Central Terminus',
    dropoffLocation: 'Downtown Central Terminus',
    totalAmount: 481.80,
    status: 'confirmed',
    insuranceType: 'premium',
    paymentId: 'PAY-371829',
    createdAt: '2026-05-24T08:30:00Z'
  },
  {
    id: 'TXN-119283',
    carId: 'car-3',
    userEmail: 'd.foster@ventures.co',
    userName: 'Devon Foster',
    userPhone: '+1 (555) 893-7721',
    licenseNumber: 'DL-84729-TX',
    pickupDate: '2026-06-01',
    returnDate: '2026-06-05',
    pickupLocation: 'Grand Financial District Hub',
    dropoffLocation: 'Grand Financial District Hub',
    totalAmount: 760.50,
    status: 'confirmed',
    insuranceType: 'basic',
    paymentId: 'PAY-110293',
    createdAt: '2026-05-25T15:45:00Z'
  }
];

export const INITIAL_PAYMENTS: PaymentRecord[] = [
  {
    id: 'PAY-481920',
    bookingId: 'TXN-948120',
    amount: 491.70,
    status: 'succeeded',
    last4: '4242',
    cardBrand: 'Visa',
    createdAt: '2026-05-18T10:14:00Z'
  },
  {
    id: 'PAY-371829',
    bookingId: 'TXN-381928',
    amount: 481.80,
    status: 'succeeded',
    last4: '5561',
    cardBrand: 'MasterCard',
    createdAt: '2026-05-24T08:30:00Z'
  },
  {
    id: 'PAY-110293',
    bookingId: 'TXN-119283',
    amount: 760.50,
    status: 'succeeded',
    last4: '9902',
    cardBrand: 'Amex',
    createdAt: '2026-05-25T15:45:00Z'
  }
];
