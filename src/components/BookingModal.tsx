/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Calendar, MapPin, ShieldCheck, CreditCard, Lock, Sparkles, AlertCircle, CheckCircle, FileText, Download } from 'lucide-react';
import { Car, Booking } from '../types';
import { calculateRentalDays, formatCurrency, generateId } from '../utils';

interface BookingModalProps {
  car: Car;
  pickupDate: string;
  returnDate: string;
  pickupLocation: string;
  dropoffLocation: string;
  onClose: () => void;
  onBookingSuccess: (newBooking: Booking) => void;
}

type Step = 'details' | 'insurance' | 'payment' | 'receipt';

export default function BookingModal({
  car,
  pickupDate: initialPickup,
  returnDate: initialReturn,
  pickupLocation: initialPickupLoc,
  dropoffLocation: initialDropoffLoc,
  onClose,
  onBookingSuccess,
}: BookingModalProps) {
  // Step state
  const [step, setStep] = useState<Step>('details');

  // Input States
  const [pickupDate, setPickupDate] = useState(initialPickup);
  const [returnDate, setReturnDate] = useState(initialReturn);
  const [pickupLoc, setPickupLoc] = useState(initialPickupLoc);
  const [dropoffLoc, setDropoffLoc] = useState(initialDropoffLoc);

  // Driver details state
  const [driverName, setDriverName] = useState('');
  const [driverEmail, setDriverEmail] = useState('');
  const [driverPhone, setDriverPhone] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');

  // Insurance option
  const [insuranceType, setInsuranceType] = useState<'basic' | 'premium'>('basic');

  // Payment states
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'succeeded' | 'failed'>('idle');
  const [paymentProgress, setPaymentProgress] = useState('');

  // Form errors
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Calculations
  const rentalDays = calculateRentalDays(pickupDate, returnDate);
  const basePrice = car.pricePerDay * rentalDays;
  const insurancePrice = insuranceType === 'premium' ? 25 * rentalDays : 0;
  const taxAmount = (basePrice + insurancePrice) * 0.10; // 10% VAT
  const totalAmount = basePrice + insurancePrice + taxAmount;

  // Final confirmation receipt booking
  const [completedBooking, setCompletedBooking] = useState<Booking | null>(null);

  // Auto-fill dates if none provided
  useEffect(() => {
    const today = '2026-05-27';
    const future = '2026-05-30';
    if (!pickupDate) setPickupDate(today);
    if (!returnDate) setReturnDate(future);
  }, []);

  // Format Card Number
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let clean = e.target.value.replace(/\D/g, '');
    if (clean.length > 16) clean = clean.slice(0, 16);
    // Add spaces every 4 digits
    const formatted = clean.match(/.{1,4}/g)?.join(' ') || '';
    setCardNumber(formatted);
  };

  // Format Expiry
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let clean = e.target.value.replace(/\D/g, '');
    if (clean.length > 4) clean = clean.slice(0, 4);
    if (clean.length > 2) {
      setCardExpiry(`${clean.slice(0, 2)}/${clean.slice(2)}`);
    } else {
      setCardExpiry(clean);
    }
  };

  // Validate Details form
  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!driverName.trim()) errors.driverName = 'Full Name is required';
    if (!driverEmail.includes('@')) errors.driverEmail = 'Please provide a valid email';
    if (!driverPhone.trim()) errors.driverPhone = 'Phone number is required';
    if (!licenseNumber.trim()) errors.licenseNumber = 'Drivers license license number is required';

    const pDate = new Date(pickupDate);
    const rDate = new Date(returnDate);
    if (pDate > rDate) {
      errors.dates = 'Return dates must occur on or after pick-up date';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
    } else {
      setFormErrors({});
      setStep('insurance');
    }
  };

  // Validate Payment
  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!cardName.trim()) errors.cardName = 'Cardholder name is required';
    if (cardNumber.replace(/\s/g, '').length < 16) errors.cardNumber = 'Full Class 16-digit card required';
    if (cardExpiry.length < 5) errors.cardExpiry = 'Expiry date (MM/YY) required';
    if (cardCvv.length < 3) errors.cardCvv = 'CVV digits required';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    setPaymentStatus('processing');

    const steps = [
      'Contacting bank clearing house...',
      'Encrypting payment token bundle with modern TLS...',
      'Securing standard pre-authorization block standard funds...',
      'Finalizing secure booking confirmation with Fleetflow base...'
    ];

    for (let i = 0; i < steps.length; i++) {
      setPaymentProgress(steps[i]);
      await new Promise((resolve) => setTimeout(resolve, 800));
    }

    // Success simulation
    setPaymentStatus('succeeded');
    
    // Create new booking record
    const payId = generateId('PAY');
    const bId = generateId('TXN');
    const newBookingRecord: Booking = {
      id: bId,
      carId: car.id,
      userEmail: driverEmail,
      userName: driverName,
      userPhone: driverPhone,
      licenseNumber: licenseNumber,
      pickupDate: pickupDate,
      returnDate: returnDate,
      pickupLocation: pickupLoc,
      dropoffLocation: dropoffLoc,
      totalAmount: parseFloat(totalAmount.toFixed(2)),
      status: 'confirmed',
      insuranceType: insuranceType,
      paymentId: payId,
      createdAt: new Date().toISOString()
    };

    setCompletedBooking(newBookingRecord);
    onBookingSuccess(newBookingRecord);
    setStep('receipt');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
      <div id="booking-modal-container" className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-950/15 transition-all max-h-[90vh] flex flex-col font-sans">
        {/* Header section with Close Button */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4.5 bg-gradient-to-r from-slate-50 to-white">
          <div>
            <span className="text-[9px] font-mono text-indigo-600 uppercase tracking-widest font-bold">Secure PCI Gateway</span>
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight font-sans">
              Checkout &bull; {car.brand} {car.model}
            </h2>
          </div>
          <button id="modal-close-btn" onClick={onClose} className="rounded-lg p-1.5 text-slate-450 hover:bg-slate-100 hover:text-slate-900 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Wizard Steps Indicator */}
        {step !== 'receipt' && (
          <div className="flex border-b border-slate-100 bg-slate-50/85 px-6 py-3.5 text-[11px] justify-between">
            <div className="flex items-center space-x-6">
              <span className={`font-bold transition-all duration-300 pb-0.5 ${step === 'details' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-450'}`}>1. Details & Driver</span>
              <span className={`font-bold transition-all duration-300 pb-0.5 ${step === 'insurance' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-450'}`}>2. Protection</span>
              <span className={`font-bold transition-all duration-300 pb-0.5 ${step === 'payment' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-450'}`}>3. Checkout Pay</span>
            </div>
            <div className="hidden sm:flex items-center text-slate-500 font-mono font-bold">
              DAILY RATE: {formatCurrency(car.pricePerDay)}
            </div>
          </div>
        )}

        {/* Body content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {step === 'details' && (
            <form onSubmit={handleDetailsSubmit} className="space-y-5">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest border-l-2 border-indigo-600 pl-2">Driver Contact & Verification Details</h3>
              
              {formErrors.dates && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700 font-semibold">
                  {formErrors.dates}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Full Name */}
                <div className="space-y-1">
                  <label htmlFor="driver-name-input" className="text-xs font-semibold text-slate-700">Driver Full Name *</label>
                  <input
                    id="driver-name-input"
                    type="text"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-indigo-650 focus:ring-4 focus:ring-indigo-100/30 focus:outline-none transition-all"
                    placeholder="E.g., Michael Scott"
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                  />
                  {formErrors.driverName && <span className="text-[10px] text-rose-600 font-bold">{formErrors.driverName}</span>}
                </div>

                {/* Email address */}
                <div className="space-y-1">
                  <label htmlFor="driver-email-input" className="text-xs font-semibold text-slate-700">Email Address *</label>
                  <input
                    id="driver-email-input"
                    type="email"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-indigo-650 focus:ring-4 focus:ring-indigo-100/30 focus:outline-none transition-all"
                    placeholder="E.g., michael@dundermifflin.com"
                    value={driverEmail}
                    onChange={(e) => setDriverEmail(e.target.value)}
                  />
                  {formErrors.driverEmail && <span className="text-[10px] text-rose-600 font-bold">{formErrors.driverEmail}</span>}
                </div>

                {/* Mobile Phone */}
                <div className="space-y-1">
                  <label htmlFor="driver-phone-input" className="text-xs font-semibold text-slate-700">Phone Mobile Number *</label>
                  <input
                    id="driver-phone-input"
                    type="tel"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-indigo-650 focus:ring-4 focus:ring-indigo-100/30 focus:outline-none transition-all"
                    placeholder="E.g., +1 (555) 892-0928"
                    value={driverPhone}
                    onChange={(e) => setDriverPhone(e.target.value)}
                  />
                  {formErrors.driverPhone && <span className="text-[10px] text-rose-600 font-bold">{formErrors.driverPhone}</span>}
                </div>

                {/* Driver's license */}
                <div className="space-y-1">
                  <label htmlFor="driver-license-input" className="text-xs font-semibold text-slate-700">Driver's License ID *</label>
                  <input
                    id="driver-license-input"
                    type="text"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-indigo-650 focus:ring-4 focus:ring-indigo-100/30 focus:outline-none transition-all"
                    placeholder="E.g., DL-92813-PA"
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                  />
                  {formErrors.licenseNumber && <span className="text-[10px] text-rose-600 font-bold">{formErrors.licenseNumber}</span>}
                </div>
              </div>

              {/* Terminal station confirmation override */}
              <div className="border-t border-slate-100 pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="modal-pickup-date-input" className="text-xs font-semibold text-slate-700">Adjust Pick-up Date</label>
                  <input
                    id="modal-pickup-date-input"
                    type="date"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-600 focus:outline-none font-mono"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="modal-return-date-input" className="text-xs font-semibold text-slate-700">Adjust Return Date</label>
                  <input
                    id="modal-return-date-input"
                    type="date"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-600 focus:outline-none font-mono"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex justify-end pt-5 border-t border-slate-100">
                <button
                  id="details-continue-btn"
                  type="submit"
                  className="rounded-xl bg-slate-900 text-white px-5 py-2.5 text-xs font-bold tracking-wide hover:bg-indigo-650 hover:shadow-lg hover:shadow-indigo-650/15 transition-all duration-200 cursor-pointer"
                >
                  Continue to Protection Package
                </button>
              </div>
            </form>
          )}

          {step === 'insurance' && (
            <div className="space-y-6 animate-fade-in font-sans">
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest border-l-2 border-indigo-600 pl-2">Choose Protection & Peace of Mind</h3>
                <p className="text-xs text-slate-500 mt-1">Our comprehensive premium packages ensure that your journey remains absolutely seamless and zero-risk.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Basic protection */}
                <div
                  onClick={() => setInsuranceType('basic')}
                  className={`rounded-2xl border p-4.5 cursor-pointer transition-all flex flex-col justify-between ${
                    insuranceType === 'basic'
                      ? 'border-slate-900 bg-slate-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-350 hover:shadow-sm'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h4 className="font-extrabold text-slate-900 text-xs tracking-tight">Basic Shelter Coverage</h4>
                      <span className="text-[10px] font-mono text-slate-400 font-extrabold uppercase">Included</span>
                    </div>
                    <ul className="mt-3 text-xs text-slate-500 space-y-1.5 list-disc pl-4 font-semibold">
                      <li>Third-party damage liability limit ($1M)</li>
                      <li>$1,500 Collision Insurance Deductible</li>
                      <li>Standard roadside rescue queue</li>
                      <li>Stolen vehicle recovery tracing</li>
                    </ul>
                  </div>
                  <div className="pt-3 border-t border-slate-100 mt-4 text-emerald-600 text-xs font-bold text-right font-mono">
                    {insuranceType === 'basic' ? '✓ Selected' : 'Select Package'}
                  </div>
                </div>

                {/* VIP Premium Protection */}
                <div
                  onClick={() => setInsuranceType('premium')}
                  className={`rounded-2xl border p-4.5 cursor-pointer transition-all flex flex-col justify-between ${
                    insuranceType === 'premium'
                      ? 'border-indigo-600 bg-indigo-50/40 ring-4 ring-indigo-50/50'
                      : 'border-slate-200 bg-white hover:border-slate-350 hover:shadow-sm'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1">
                        <h4 className="font-extrabold text-indigo-950 text-xs tracking-tight">VIP Elite Waiver Block</h4>
                        <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[9px] font-extrabold text-indigo-700 uppercase">Top Seller</span>
                      </div>
                      <span className="text-[11px] font-bold text-indigo-600 font-mono">+$25.00/day</span>
                    </div>
                    <ul className="mt-3 text-xs text-indigo-950/80 space-y-1.5 list-disc pl-4 font-semibold">
                      <li><strong className="text-indigo-950 font-black">$0.00 Deductible Zero liability</strong></li>
                      <li>Free tire, scratch, and glass repairs</li>
                      <li>Priority 24/7 instant VIP roadside emergency dispatch</li>
                      <li>Zero fees for delayed return (up to 3 hours grace)</li>
                    </ul>
                  </div>
                  <div className="pt-3 border-t border-indigo-100 mt-4 text-indigo-600 text-xs font-bold text-right font-mono">
                    {insuranceType === 'premium' ? `✓ Selected (+$${(25 * rentalDays).toFixed(2)})` : 'Upgrade to VIP'}
                  </div>
                </div>
              </div>

              {/* Progress Buttons */}
              <div className="flex items-center justify-between pt-5 border-t border-slate-100">
                <button
                  id="insurance-back-btn"
                  onClick={() => setStep('details')}
                  className="text-xs font-bold text-slate-450 hover:text-slate-900 transition-colors"
                >
                  &larr; Back to driver information
                </button>
                <button
                  id="insurance-continue-btn"
                  onClick={() => setStep('payment')}
                  className="rounded-xl bg-slate-900 text-white px-5 py-2.5 text-xs font-bold tracking-wide hover:bg-indigo-650 hover:shadow-lg hover:shadow-indigo-650/15 transition-all duration-200 cursor-pointer"
                >
                  Proceed to Secure Checkout
                </button>
              </div>
            </div>
          )}

          {step === 'payment' && (
            <div className="space-y-6 animate-fade-in font-sans">
              {paymentStatus === 'processing' ? (
                <div className="flex flex-col items-center justify-center py-12 text-center space-y-4">
                  <div className="relative flex h-16 w-16 items-center justify-center">
                    <div className="absolute inset-0 rounded-full border-4 border-slate-100"></div>
                    <div className="absolute inset-0 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin"></div>
                    <CreditCard className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest leading-none">Processing Bank Transaction Details</h3>
                    <p className="text-xs text-slate-500 font-mono mt-3.5 bg-slate-50 px-4 py-2 rounded-xl border border-slate-150 inline-block font-semibold">
                      {paymentProgress}
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handlePaymentSubmit} className="space-y-6">
                  {/* Order summary block */}
                  <div className="rounded-2xl bg-slate-50/60 border border-slate-200 p-4.5 space-y-3 text-xs">
                    <h4 className="font-extrabold text-[10px] tracking-widest text-slate-400 uppercase">Rental Bill Calculation</h4>
                    <div className="flex justify-between font-medium text-slate-650">
                      <span>{car.brand} {car.model} rental ({rentalDays} {rentalDays === 1 ? 'day' : 'days'})</span>
                      <span className="font-mono text-slate-900 font-bold">{formatCurrency(basePrice)}</span>
                    </div>
                    {insuranceType === 'premium' && (
                      <div className="flex justify-between font-semibold">
                        <span className="text-indigo-600">VIP Elite Waiver Protection Insurance</span>
                        <span className="font-mono text-indigo-700 font-black">+{formatCurrency(insurancePrice)}</span>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-slate-100 pt-2.5 font-medium text-slate-500">
                      <span>Government Tax & Surcharges (10%)</span>
                      <span className="font-mono text-slate-755 font-bold">{formatCurrency(taxAmount)}</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 pt-3 text-sm">
                      <strong className="text-slate-900 font-extrabold">Total Amount Due</strong>
                      <span className="font-black font-mono text-indigo-650 text-base">{formatCurrency(totalAmount)}</span>
                    </div>
                  </div>

                  {/* Card values inputs */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Credit Card Information</h4>
                      <span className="flex items-center text-[10px] font-bold text-emerald-600 font-mono uppercase bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                        <Lock className="mr-1 h-3 w-3" />
                        256-Bit SSL Enforceable
                      </span>
                    </div>

                    <div className="space-y-3.5">
                      {/* Name of holder */}
                      <div className="space-y-1">
                        <label htmlFor="card-name-input" className="text-xs font-semibold text-slate-750">Cardholder Name *</label>
                        <input
                          id="card-name-input"
                          type="text"
                          required
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-indigo-650 focus:ring-4 focus:ring-indigo-100/30 focus:outline-none transition-all"
                          placeholder="Exactly as written on card"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                        />
                        {formErrors.cardName && <span className="text-[10px] text-rose-600 font-bold">{formErrors.cardName}</span>}
                      </div>

                      {/* Card number input */}
                      <div className="space-y-1">
                        <label htmlFor="card-num-input" className="text-xs font-semibold text-slate-750">Card Number *</label>
                        <div className="relative">
                          <input
                            id="card-num-input"
                            type="text"
                            required
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-3.5 pr-10 py-2.5 text-xs font-semibold text-slate-800 placeholder:font-sans focus:bg-white focus:border-indigo-650 focus:ring-4 focus:ring-indigo-100/30 focus:outline-none transition-all font-mono"
                            placeholder="xxxx xxxx xxxx xxxx"
                            value={cardNumber}
                            onChange={handleCardNumberChange}
                          />
                          <div className="absolute top-1/2 right-3 -translate-y-1/2 flex items-center">
                            <CreditCard className="h-4 w-4 text-slate-400" />
                          </div>
                        </div>
                        {formErrors.cardNumber && <span className="text-[10px] text-rose-600 font-bold">{formErrors.cardNumber}</span>}
                      </div>

                      {/* Expiry and CVV */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label htmlFor="card-exp-input" className="text-xs font-semibold text-slate-750">Expiry Date *</label>
                          <input
                            id="card-exp-input"
                            type="text"
                            required
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:bg-white focus:border-indigo-650 focus:ring-4 focus:ring-indigo-100/30 focus:outline-none transition-all font-mono"
                            placeholder="MM / YY"
                            value={cardExpiry}
                            onChange={handleExpiryChange}
                          />
                          {formErrors.cardExpiry && <span className="text-[10px] text-rose-600 font-bold">{formErrors.cardExpiry}</span>}
                        </div>

                        <div className="space-y-1">
                          <label htmlFor="card-cvv-input" className="text-xs font-semibold text-slate-750">CVV Guard *</label>
                          <input
                            id="card-cvv-input"
                            type="password"
                            required
                            maxLength={4}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:bg-white focus:border-indigo-650 focus:ring-4 focus:ring-indigo-100/30 focus:outline-none transition-all font-mono"
                            placeholder="3 or 4 digits"
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                          />
                          {formErrors.cardCvv && <span className="text-[10px] text-rose-600 font-bold">{formErrors.cardCvv}</span>}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Buttons */}
                  <div className="flex items-center justify-between pt-5 border-t border-slate-100">
                    <button
                      id="payment-back-btn"
                      type="button"
                      onClick={() => setStep('insurance')}
                      className="text-xs font-bold text-slate-450 hover:text-slate-900 transition-colors"
                    >
                      &larr; Back to Insurance options
                    </button>
                    <button
                      id="payment-submit-btn"
                      type="submit"
                      className="rounded-xl bg-slate-900 text-white px-5 py-2.5 text-xs font-bold tracking-wide hover:bg-indigo-650 hover:shadow-lg hover:shadow-indigo-650/15 transition-all duration-200 cursor-pointer"
                    >
                      Process & Transact {formatCurrency(totalAmount)}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {step === 'receipt' && completedBooking && (
            <div className="space-y-6 animate-fade-in font-sans">
              <div className="flex flex-col items-center justify-center text-center space-y-3 pb-5 border-b border-slate-100">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-250">
                  <CheckCircle className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 tracking-tight font-sans">Booking Secured & Settled Successfully</h3>
                  <p className="text-xs text-slate-500 font-mono mt-1 font-bold">Voucher Reference ID: {completedBooking.id}</p>
                </div>
              </div>

              {/* Dynamic Voucher ticket design */}
              <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-5 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[9px] font-mono text-indigo-600 uppercase tracking-widest font-black bg-indigo-100/65 px-2 py-0.5 rounded leading-none">Voucher Pass</span>
                    <h4 className="text-base font-extrabold text-slate-900 leading-tight mt-2 pb-0.5">
                      {car.brand} {car.model}
                    </h4>
                    <p className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">Fleet ID: {car.id}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] font-mono uppercase text-slate-400 block font-black">Total Charged</span>
                    <span className="text-lg font-black text-indigo-650 font-mono">{formatCurrency(completedBooking.totalAmount)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-slate-200/60 pt-4 text-xs font-semibold">
                  <div>
                    <span className="font-mono text-[9px] font-bold text-slate-400 uppercase tracking-wide block">Pick-up Hub</span>
                    <p className="font-bold text-slate-800 mt-0.5">{completedBooking.pickupLocation}</p>
                    <p className="text-[10px] font-mono font-bold text-slate-500 mt-1">Date: {completedBooking.pickupDate}</p>
                  </div>
                  <div>
                    <span className="font-mono text-[9px] font-bold text-slate-400 uppercase tracking-wide block">Drop-off Hub</span>
                    <p className="font-bold text-slate-800 mt-0.5">{completedBooking.dropoffLocation}</p>
                    <p className="text-[10px] font-mono font-bold text-slate-500 mt-1">Date: {completedBooking.returnDate}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-slate-200/60 pt-4 text-xs font-semibold">
                  <div>
                    <span className="font-mono text-[9px] font-bold text-slate-400 uppercase tracking-wide block">Driver Credentials</span>
                    <p className="font-bold text-slate-800 mt-0.5">{completedBooking.userName}</p>
                    <p className="text-[10px] font-mono text-slate-500 mt-0.5 font-bold">License: {completedBooking.licenseNumber}</p>
                  </div>
                  <div>
                    <span className="font-mono text-[9px] font-bold text-slate-400 uppercase tracking-wide block">Waiver & Protection</span>
                    <p className="font-bold text-emerald-600 mt-0.5 capitalize">{completedBooking.insuranceType} Protection</p>
                    <p className="text-[10px] font-mono text-slate-500 mt-0.5 font-bold">AUTH: {completedBooking.paymentId}</p>
                  </div>
                </div>

                {/* Printable dynamic Barcode Graphic */}
                <div className="border-t border-slate-200/60 pt-4 flex flex-col items-center">
                  <div className="flex flex-col items-center bg-white border border-slate-200 rounded-xl p-3 w-full justify-center shadow-inner">
                    {/* Simulated barcode using styled lines */}
                    <div className="flex h-10 w-4/5 justify-between items-stretch">
                      {[1,3,2,4,1,3,1,2,4,2,3,1,4,1,2,3,1,4,1,2,3,1,3,1,4,2].map((x, idx) => (
                        <div key={idx} className={`bg-slate-950`} style={{ width: `${x}px` }}></div>
                      ))}
                    </div>
                    <span className="text-[9px] font-mono tracking-[0.25em] text-slate-400 mt-1.5 uppercase leading-none font-bold">
                      *{completedBooking.id}-{completedBooking.paymentId}*
                    </span>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center space-x-3 pt-5 justify-end">
                <button
                  id="export-invoice-pdf-btn"
                  onClick={() => {
                    // Simulated download as a text log invoice
                    const invoiceText = `
FLEETFLOW ELITE CAR RENTAL BILL RECEIPT
========================================
Voucher reference: ${completedBooking.id}
Date Processed: ${completedBooking.createdAt}
Car Spec: ${car.brand} ${car.model} (Year ${car.year})
Transmission: ${car.transmission}
Category: ${car.type}
========================================
PICKUP INFORMATION:
  Station: ${completedBooking.pickupLocation}
  Date: ${completedBooking.pickupDate}

DROPOFF INFORMATION:
  Station: ${completedBooking.dropoffLocation}
  Date: ${completedBooking.returnDate}

DRIVER DETAILS:
  Driver Name: ${completedBooking.userName}
  Contact Phone: ${completedBooking.userPhone}
  Driver License: ${completedBooking.licenseNumber}
========================================
BILLING OVERVIEW:
  Daily Rate Base: ${formatCurrency(car.pricePerDay)}/day
  Deductible Coverage Category: ${completedBooking.insuranceType}
  Total Paid Settled Amount: ${formatCurrency(completedBooking.totalAmount)}
========================================
Thank you for booking with Fleetflow! Drive safely.
`;
                    const blob = new Blob([invoiceText], { type: 'text/plain;charset=utf-8;' });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.setAttribute('href', url);
                    link.setAttribute('download', `Rental_Voucher_${completedBooking.id}.txt`);
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  className="rounded-xl border border-slate-250 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors inline-flex items-center cursor-pointer"
                >
                  <Download className="mr-1.5 h-3.5 w-3.5" />
                  Download Plain Invoice
                </button>
                <button
                  id="checkout-close-btn"
                  onClick={onClose}
                  className="rounded-xl bg-slate-950 text-white px-5 py-2.5 text-xs font-bold hover:bg-slate-900 transition-colors cursor-pointer"
                >
                  Return to Showroom
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
