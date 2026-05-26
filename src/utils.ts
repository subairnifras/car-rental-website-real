/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Booking } from './types';

/**
 * Checks if two date blocks overlap.
 * Formats: YYYY-MM-DD
 */
export function doDatesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  const sA = new Date(startA).getTime();
  const eA = new Date(endA).getTime();
  const sB = new Date(startB).getTime();
  const eB = new Date(endB).getTime();

  return sA <= eB && eA >= sB;
}

/**
 * Determines if a specific car is available for a selected date range
 */
export function isCarAvailable(
  carId: string,
  pickup: string,
  returnDate: string,
  bookings: Booking[]
): boolean {
  if (!pickup || !returnDate) return true;

  // Filter out any cancelled bookings
  const activeBookings = bookings.filter(
    (b) => b.carId === carId && b.status !== 'cancelled'
  );

  for (const b of activeBookings) {
    if (doDatesOverlap(pickup, returnDate, b.pickupDate, b.returnDate)) {
      return false;
    }
  }
  return true;
}

/**
 * Clean currency formatting
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Generates an checkout transaction token
 */
export function generateId(prefix: string = 'ID'): string {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${prefix}-${result}`;
}

/**
 * Calculates days between two YYYY-MM-DD input strings
 */
export function calculateRentalDays(pickup: string, returnDate: string): number {
  if (!pickup || !returnDate) return 1;
  const p = new Date(pickup);
  const r = new Date(returnDate);
  const diffTime = r.getTime() - p.getTime();
  if (diffTime <= 0) return 1;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays || 1;
}

/**
 * Helper to download structured records into a virtual spreadsheet (CSV format)
 */
export function downloadCSV(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
