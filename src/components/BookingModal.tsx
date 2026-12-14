import { Check, Copy, ExternalLink, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ADDONS, BUSINESS_INFO, PICKUP_SUGGESTIONS, SERVICES, VEHICLES } from '../data/catalog';
import {
  buildWhatsAppUrl,
  calculateFare,
  formatBookingSummary,
  formatMoney,
  generateBookingReference,
  validateBooking,
  type Currency,
  type SavedBooking,
  type TripType,
  type ValidationErrors,
  type VehicleId,
} from '../utils/booking';

export interface BookingPrefill {
  serviceId: string;
  vehicleId?: VehicleId;
  tripType?: TripType;
  pickup?: string;
  dropoff?: string;
  exactOverrideUsd?: number;
}

interface BookingModalProps {
  isOpen: boolean;
  prefill: BookingPrefill | null;
  currency: Currency;
  onCurrencyChange: (currency: Currency) => void;
  onClose: () => void;
  onBookingConfirmed: (booking: SavedBooking) => void;
}

function getTomorrowIso(): string {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return tomorrow.toISOString().split('T')[0];
}

export function BookingModal({
  isOpen,
  prefill,
  currency,
  onCurrencyChange,
  onClose,
  onBookingConfirmed,
}: BookingModalProps) {
  const [serviceId, setServiceId] = useState(SERVICES[0].id);
  const [vehicleId, setVehicleId] = useState<VehicleId>('prado');
  const [tripType, setTripType] = useState<TripType>('one-way');
  const [date, setDate] = useState(getTomorrowIso);
  const [time, setTime] = useState('10:00');
  const [pickup, setPickup] = useState(SERVICES[0].defaultPickup);
  const [dropoff, setDropoff] = useState(SERVICES[0].defaultDropoff);
  const [flightNumber, setFlightNumber] = useState('');
  const [passengers, setPassengers] = useState(2);
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [exactOverrideUsd, setExactOverrideUsd] = useState<number | undefined>(undefined);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [confirmedBooking, setConfirmedBooking] = useState<SavedBooking | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setConfirmedBooking(null);
    setCopied(false);
    setErrors({});

    const targetService =
      SERVICES.find((s) => s.id === prefill?.serviceId) ?? SERVICES[0];

    setServiceId(targetService.id);
    setVehicleId(prefill?.vehicleId ?? targetService.defaultVehicle);
    setTripType(
      targetService.supportsRoundTrip ? (prefill?.tripType ?? 'one-way') : 'one-way'
    );
    setPickup(prefill?.pickup ?? targetService.defaultPickup);
    setDropoff(prefill?.dropoff ?? targetService.defaultDropoff);
    setExactOverrideUsd(prefill?.exactOverrideUsd);
  }, [isOpen, prefill]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeService = SERVICES.find((s) => s.id === serviceId) ?? SERVICES[0];
  const activeVehicle = VEHICLES.find((v) => v.id === vehicleId) ?? VEHICLES[0];

  const handleServiceChange = (newId: string) => {
    const next = SERVICES.find((s) => s.id === newId);
    if (!next) return;
    setServiceId(next.id);
    setPickup(next.defaultPickup);
    setDropoff(next.defaultDropoff);
    setExactOverrideUsd(undefined);
    if (!next.supportsRoundTrip) {
      setTripType('one-way');
    }
  };

  const toggleAddon = (id: string) => {
    setAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const fare = calculateFare({
    basePriceUsd: activeService.basePriceUsd,
    vehicleId,
    tripType: activeService.supportsRoundTrip ? tripType : 'one-way',
    addonIds,
    currency,
    exactOverrideUsd,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateBooking({
      serviceId: activeService.id,
      serviceTitle: activeService.title,
      vehicleId,
      tripType: activeService.supportsRoundTrip ? tripType : 'one-way',
      date,
      time,
      pickup,
      dropoff,
      flightNumber,
      passengers,
      addonIds,
      customerName,
      customerEmail,
      customerPhone,
      notes,
      currency,
      basePriceUsd: activeService.basePriceUsd,
      isAirport: activeService.isAirport,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const booking: SavedBooking = {
      reference: generateBookingReference(),
      createdAt: new Date().toISOString(),
      status: 'Confirmed',
      serviceId: activeService.id,
      serviceTitle: activeService.title,
      vehicleId,
      vehicleName: activeVehicle.name,
      tripType: activeService.supportsRoundTrip ? tripType : 'one-way',
      date,
      time,
      pickup: pickup.trim(),
      dropoff: dropoff.trim(),
      flightNumber: flightNumber.trim(),
      passengers,
      addonNames: ADDONS.filter((a) => addonIds.includes(a.id)).map((a) => a.name),
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      notes: notes.trim(),
      currency,
      totalUsd: fare.totalUsd,
      totalDisplay: fare.totalDisplay,
    };

    setErrors({});
    setConfirmedBooking(booking);
    onBookingConfirmed(booking);
  };

  const handleCopySummary = async () => {
    if (!confirmedBooking) return;
    try {
      await navigator.clipboard.writeText(formatBookingSummary(confirmedBooking));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-[#0F1D1E]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-screen sm:max-h-[92vh] bg-[#FFFFFF] sm:rounded-sm overflow-y-auto shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#FFFFFF] border-b border-[#E2E6E3]">
          <div>
            <h2
              id="booking-modal-title"
              className="font-display text-xl sm:text-2xl font-medium text-[#0F1D1E]"
            >
              {confirmedBooking ? 'Booking confirmed' : 'Reserve your coastal drive'}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {!confirmedBooking && (
              <div className="inline-flex p-0.5 bg-[#F8F9F7] border border-[#E2E6E3] rounded-sm">
                <button
                  type="button"
                  onClick={() => onCurrencyChange('USD')}
                  className={`px-2.5 py-1 text-xs font-mono font-medium rounded-sm cursor-pointer ${
                    currency === 'USD'
                      ? 'bg-[#FFFFFF] text-[#0F1D1E] shadow-xs'
                      : 'text-[#526261]'
                  }`}
                >
                  USD
                </button>
                <button
                  type="button"
                  onClick={() => onCurrencyChange('KES')}
                  className={`px-2.5 py-1 text-xs font-mono font-medium rounded-sm cursor-pointer ${
                    currency === 'KES'
                      ? 'bg-[#FFFFFF] text-[#0F1D1E] shadow-xs'
                      : 'text-[#526261]'
                  }`}
                >
                  KES
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking form"
              className="p-2 -mr-2 text-[#526261] hover:text-[#0F1D1E] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E5E63] rounded-sm"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {confirmedBooking ? (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex items-start gap-4 p-5 bg-[#E8F1F1]/70 border border-[#0E5E63]/20 rounded-sm">
              <div className="w-9 h-9 rounded-full bg-[#0E5E63] text-white flex items-center justify-center shrink-0">
                <Check className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#0F1D1E]">
                  Your reservation is saved locally under reference{' '}
                  <span className="font-mono">{confirmedBooking.reference}</span>
                </p>
                <p className="text-sm text-[#526261] mt-1">
                  Send the pre-filled message below via WhatsApp to lock in live dispatch with {BUSINESS_INFO.driverName}.
                </p>
              </div>
            </div>

            <div className="border border-[#E2E6E3] divide-y divide-[#E2E6E3] text-sm">
              <div className="px-4 py-3 flex justify-between gap-4">
                <span className="text-[#526261]">Service</span>
                <span className="font-medium text-[#0F1D1E] text-right">{confirmedBooking.serviceTitle}</span>
              </div>
              <div className="px-4 py-3 flex justify-between gap-4">
                <span className="text-[#526261]">Date &amp; time</span>
                <span className="font-mono text-[#0F1D1E] tabular-nums">
                  {confirmedBooking.date} · {confirmedBooking.time}
                </span>
              </div>
              <div className="px-4 py-3 flex justify-between gap-4">
                <span className="text-[#526261]">Route</span>
                <span className="text-[#0F1D1E] text-right">
                  {confirmedBooking.pickup} → {confirmedBooking.dropoff}
                </span>
              </div>
              <div className="px-4 py-3 flex justify-between gap-4">
                <span className="text-[#526261]">Vehicle &amp; guests</span>
                <span className="text-[#0F1D1E]">
                  {confirmedBooking.vehicleName} · {confirmedBooking.passengers} guest
                  {confirmedBooking.passengers === 1 ? '' : 's'}
                </span>
              </div>
              {confirmedBooking.flightNumber && (
                <div className="px-4 py-3 flex justify-between gap-4">
                  <span className="text-[#526261]">Flight number</span>
                  <span className="font-mono text-[#0F1D1E]">{confirmedBooking.flightNumber}</span>
                </div>
              )}
              {confirmedBooking.addonNames.length > 0 && (
                <div className="px-4 py-3 flex justify-between gap-4">
                  <span className="text-[#526261]">Add-ons</span>
                  <span className="text-[#0F1D1E] text-right">{confirmedBooking.addonNames.join(', ')}</span>
                </div>
              )}
              <div className="px-4 py-3 flex justify-between gap-4 bg-[#F8F9F7]">
                <span className="font-semibold text-[#0F1D1E]">Estimated total</span>
                <span className="font-mono font-semibold text-[#0E5E63] tabular-nums">
                  {confirmedBooking.currency === 'USD'
                    ? `$${confirmedBooking.totalDisplay.toLocaleString('en-US')}`
                    : `KES ${confirmedBooking.totalDisplay.toLocaleString('en-US')}`}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={buildWhatsAppUrl(confirmedBooking, BUSINESS_INFO.phoneDigits)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0E5E63] hover:bg-[#0A464A] transition-colors rounded-sm"
              >
                Confirm on WhatsApp
                <ExternalLink className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0F1D1E] border border-[#E2E6E3] hover:bg-[#F8F9F7] transition-colors rounded-sm cursor-pointer"
              >
                <Copy className="w-4 h-4" />
                {copied ? 'Summary copied' : 'Copy summary'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="ml-auto px-4 py-2.5 text-sm font-medium text-[#526261] hover:text-[#0F1D1E] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="p-6 sm:p-8 space-y-6">
            {/* Service & Trip Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="booking-service"
                  className="block text-xs font-semibold text-[#0F1D1E] mb-1.5"
                >
                  Service
                </label>
                <select
                  id="booking-service"
                  value={serviceId}
                  onChange={(e) => handleServiceChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#E2E6E3] rounded-sm focus:outline-none focus:border-[#0E5E63] text-[#0F1D1E]"
                >
                  {SERVICES.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.number}. {service.title} (from {formatMoney(service.basePriceUsd, currency)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="booking-vehicle"
                  className="block text-xs font-semibold text-[#0F1D1E] mb-1.5"
                >
                  Vehicle class
                </label>
                <select
                  id="booking-vehicle"
                  value={vehicleId}
                  onChange={(e) => {
                    setVehicleId(e.target.value as VehicleId);
                    setExactOverrideUsd(undefined);
                  }}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#E2E6E3] rounded-sm focus:outline-none focus:border-[#0E5E63] text-[#0F1D1E]"
                >
                  {VEHICLES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} (up to {v.maxPassengers} guests)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#0F1D1E] mb-1.5">
                  Trip type
                </span>
                <div className="grid grid-cols-2 p-0.5 bg-[#F8F9F7] border border-[#E2E6E3] rounded-sm h-[42px]">
                  <button
                    type="button"
                    onClick={() => setTripType('one-way')}
                    className={`text-xs font-medium rounded-sm cursor-pointer transition-colors ${
                      tripType === 'one-way'
                        ? 'bg-[#FFFFFF] text-[#0F1D1E] shadow-xs'
                        : 'text-[#526261] hover:text-[#0F1D1E]'
                    }`}
                  >
                    One-way
                  </button>
                  <button
                    type="button"
                    disabled={!activeService.supportsRoundTrip}
                    onClick={() => setTripType('round-trip')}
                    className={`text-xs font-medium rounded-sm transition-colors ${
                      !activeService.supportsRoundTrip
                        ? 'text-[#526261]/40 cursor-not-allowed'
                        : tripType === 'round-trip'
                        ? 'bg-[#FFFFFF] text-[#0F1D1E] shadow-xs cursor-pointer'
                        : 'text-[#526261] hover:text-[#0F1D1E] cursor-pointer'
                    }`}
                  >
                    Round-trip (-10%)
                  </button>
                </div>
              </div>
            </div>

            {/* Schedule & Route */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#E2E6E3]">
              <div>
                <label
                  htmlFor="booking-date"
                  className="block text-xs font-semibold text-[#0F1D1E] mb-1.5"
                >
                  Pickup date
                </label>
                <input
                  id="booking-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={`w-full px-3 py-2.5 text-sm border rounded-sm focus:outline-none focus:border-[#0E5E63] ${
                    errors.date ? 'border-red-600' : 'border-[#E2E6E3]'
                  }`}
                />
                {errors.date && <p className="mt-1 text-xs text-red-700">{errors.date}</p>}
              </div>

              <div>
                <label
                  htmlFor="booking-time"
                  className="block text-xs font-semibold text-[#0F1D1E] mb-1.5"
                >
                  Pickup time
                </label>
                <input
                  id="booking-time"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className={`w-full px-3 py-2.5 text-sm border rounded-sm focus:outline-none focus:border-[#0E5E63] ${
                    errors.time ? 'border-red-600' : 'border-[#E2E6E3]'
                  }`}
                />
                {errors.time && <p className="mt-1 text-xs text-red-700">{errors.time}</p>}
              </div>

              <div>
                <label
                  htmlFor="booking-passengers"
                  className="block text-xs font-semibold text-[#0F1D1E] mb-1.5"
                >
                  Passengers
                </label>
                <input
                  id="booking-passengers"
                  type="number"
                  min={1}
                  max={7}
                  value={passengers}
                  onChange={(e) => setPassengers(Number(e.target.value))}
                  className={`w-full px-3 py-2.5 text-sm font-mono border rounded-sm focus:outline-none focus:border-[#0E5E63] ${
                    errors.passengers ? 'border-red-600' : 'border-[#E2E6E3]'
                  }`}
                />
                {errors.passengers && (
                  <p className="mt-1 text-xs text-red-700">{errors.passengers}</p>
                )}
              </div>

              <div className="sm:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="booking-pickup"
                    className="block text-xs font-semibold text-[#0F1D1E] mb-1.5"
                  >
                    Pickup location
                  </label>
                  <input
                    id="booking-pickup"
                    type="text"
                    list="watamu-pickup-list"
                    value={pickup}
                    onChange={(e) => setPickup(e.target.value)}
                    placeholder="Hotel, villa name, or airport"
                    className={`w-full px-3.5 py-2.5 text-sm border rounded-sm focus:outline-none focus:border-[#0E5E63] ${
                      errors.pickup ? 'border-red-600' : 'border-[#E2E6E3]'
                    }`}
                  />
                  {errors.pickup && <p className="mt-1 text-xs text-red-700">{errors.pickup}</p>}
                </div>

                <div>
                  <label
                    htmlFor="booking-dropoff"
                    className="block text-xs font-semibold text-[#0F1D1E] mb-1.5"
                  >
                    Drop-off destination
                  </label>
                  <input
                    id="booking-dropoff"
                    type="text"
                    list="watamu-pickup-list"
                    value={dropoff}
                    onChange={(e) => setDropoff(e.target.value)}
                    placeholder="Resort, town, or park gate"
                    className={`w-full px-3.5 py-2.5 text-sm border rounded-sm focus:outline-none focus:border-[#0E5E63] ${
                      errors.dropoff ? 'border-red-600' : 'border-[#E2E6E3]'
                    }`}
                  />
                  {errors.dropoff && <p className="mt-1 text-xs text-red-700">{errors.dropoff}</p>}
                </div>
              </div>

              <datalist id="watamu-pickup-list">
                {PICKUP_SUGGESTIONS.map((place) => (
                  <option key={place} value={place} />
                ))}
              </datalist>

              {activeService.isAirport && (
                <div className="sm:col-span-3">
                  <label
                    htmlFor="booking-flight"
                    className="block text-xs font-semibold text-[#0F1D1E] mb-1.5"
                  >
                    Flight number (optional, for live delay tracking)
                  </label>
                  <input
                    id="booking-flight"
                    type="text"
                    value={flightNumber}
                    onChange={(e) => setFlightNumber(e.target.value)}
                    placeholder="e.g. KQ 604 or LH 590"
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-[#E2E6E3] rounded-sm focus:outline-none focus:border-[#0E5E63]"
                  />
                </div>
              )}
            </div>

            {/* Optional Add-ons */}
            <div className="pt-4 border-t border-[#E2E6E3]">
              <span className="block text-xs font-semibold text-[#0F1D1E] mb-3">
                Optional add-ons
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ADDONS.map((addon) => {
                  const checked = addonIds.includes(addon.id);
                  return (
                    <label
                      key={addon.id}
                      className={`flex items-start gap-3 p-3 rounded-sm border cursor-pointer transition-colors ${
                        checked
                          ? 'border-[#0E5E63] bg-[#E8F1F1]/50'
                          : 'border-[#E2E6E3] hover:border-[#0E5E63]/40'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddon(addon.id)}
                        className="mt-1 accent-[#0E5E63]"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#0F1D1E]">{addon.name}</span>
                          <span className="text-xs font-mono text-[#0E5E63] tabular-nums shrink-0">
                            +{formatMoney(addon.priceUsd, currency)}
                          </span>
                        </div>
                        <p className="text-xs text-[#526261] mt-0.5 leading-snug">
                          {addon.description}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Guest Details */}
            <div className="pt-4 border-t border-[#E2E6E3] grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="booking-name"
                  className="block text-xs font-semibold text-[#0F1D1E] mb-1.5"
                >
                  Full name
                </label>
                <input
                  id="booking-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your name"
                  className={`w-full px-3.5 py-2.5 text-sm border rounded-sm focus:outline-none focus:border-[#0E5E63] ${
                    errors.customerName ? 'border-red-600' : 'border-[#E2E6E3]'
                  }`}
                />
                {errors.customerName && (
                  <p className="mt-1 text-xs text-red-700">{errors.customerName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-email"
                  className="block text-xs font-semibold text-[#0F1D1E] mb-1.5"
                >
                  Email address
                </label>
                <input
                  id="booking-email"
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={`w-full px-3.5 py-2.5 text-sm border rounded-sm focus:outline-none focus:border-[#0E5E63] ${
                    errors.customerEmail ? 'border-red-600' : 'border-[#E2E6E3]'
                  }`}
                />
                {errors.customerEmail && (
                  <p className="mt-1 text-xs text-red-700">{errors.customerEmail}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-phone"
                  className="block text-xs font-semibold text-[#0F1D1E] mb-1.5"
                >
                  WhatsApp / Phone
                </label>
                <input
                  id="booking-phone"
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+254 7XX XXX XXX"
                  className={`w-full px-3.5 py-2.5 text-sm border rounded-sm focus:outline-none focus:border-[#0E5E63] ${
                    errors.customerPhone ? 'border-red-600' : 'border-[#E2E6E3]'
                  }`}
                />
                {errors.customerPhone && (
                  <p className="mt-1 text-xs text-red-700">{errors.customerPhone}</p>
                )}
              </div>

              <div className="sm:col-span-3">
                <label
                  htmlFor="booking-notes"
                  className="block text-xs font-semibold text-[#0F1D1E] mb-1.5"
                >
                  Special requests (optional)
                </label>
                <textarea
                  id="booking-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Surfboard bags, grocery stop, preferred meeting point..."
                  className="w-full px-3.5 py-2 text-sm border border-[#E2E6E3] rounded-sm focus:outline-none focus:border-[#0E5E63] resize-none"
                />
              </div>
            </div>

            {/* Live Fare Summary & Submit */}
            <div className="pt-4 border-t border-[#E2E6E3] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-0.5">
                <div className="text-xs text-[#526261]">
                  {fare.roundTripDiscountUsd > 0
                    ? `Includes ${formatMoney(fare.roundTripDiscountUsd, currency)} round-trip discount`
                    : 'Fixed upfront fare · No hidden tolls'}
                </div>
                <div className="font-mono text-2xl font-medium text-[#0F1D1E] tabular-nums">
                  {formatMoney(fare.totalUsd, currency)}
                </div>
              </div>

              <button
                type="submit"
                className="px-7 py-3 text-sm font-medium text-white bg-[#0E5E63] hover:bg-[#0A464A] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0E5E63]"
              >
                Confirm booking
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
