/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Car {
  id: string;
  brand: string;
  model: string;
  type: 'SUV' | 'Sedan' | 'Sports' | 'Electric' | 'Luxury';
  year: number;
  pricePerDay: number;
  transmission: 'Automatic' | 'Manual';
  fuelType: 'Gasoline' | 'Diesel' | 'Electric' | 'Hybrid';
  fuelEfficiency: string;
  seats: number;
  imageUrl: string;
  status: 'available' | 'maintenance' | 'rented';
  features: string[];
  rating: number;
}

export interface Booking {
  id: string;
  carId: string;
  userEmail: string;
  userName: string;
  userPhone: string;
  licenseNumber: string;
  pickupDate: string;
  returnDate: string;
  pickupLocation: string;
  dropoffLocation: string;
  totalAmount: number;
  status: 'confirmed' | 'completed' | 'cancelled';
  insuranceType: 'basic' | 'premium';
  paymentId: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  licenseNumber: string;
  status: 'verified' | 'pending' | 'suspended';
  joinDate: string;
  totalSpent: number;
  bookingCount: number;
}

export interface PaymentRecord {
  id: string;
  bookingId: string;
  amount: number;
  status: 'succeeded' | 'failed';
  last4: string;
  cardBrand: string;
  createdAt: string;
}
