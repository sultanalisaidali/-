export type Currency = 'USD' | 'KES';

export type TripType = 'one-way' | 'round-trip';

export type VehicleId = 'sedan' | 'prado' | 'van';

export type ServiceCategory = 'airport' | 'coastal' | 'safari' | 'charter';

export interface VehicleOption {
  id: VehicleId;
  name: string;
  model: string;
  maxPassengers: number;
  maxLuggage: string;
  multiplier: number;
  features: string[];
  bestFor: string;
  imageUrl?: string;
}

export interface AddonOption {
  id: string;
  name: string;
  description: string;
  priceUsd: number;
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  category: ServiceCategory;
  categoryLabel: string;
  summary: string;
  description: string;
  duration: string;
  distance: string;
  basePriceUsd: number;
  defaultVehicle: VehicleId;
  isAirport: boolean;
  supportsRoundTrip: boolean;
  defaultPickup: string;
  defaultDropoff: string;
  highlights: string[];
  included: string[];
  excluded: string[];
  pickupNote: string;
  imageUrl?: string;
  imageAlt?: string;
  featured?: boolean;
}

export interface RouteFare {
  id: string;
  origin: string;
  destination: string;
  distance: string;
  duration: string;
  sedanUsd: number;
  pradoUsd: number;
  vanUsd: number;
  serviceId: string;
  note: string;
}

export interface BookingInput {
  serviceId: string;
  serviceTitle: string;
  vehicleId: VehicleId;
  tripType: TripType;
  date: string;
  time: string;
  pickup: string;
  dropoff: string;
  flightNumber: string;
  passengers: number;
  addonIds: string[];
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes: string;
  currency: Currency;
  basePriceUsd: number;
  isAirport: boolean;
}

export interface FareBreakdown {
  baseUsd: number;
  vehicleUsd: number;
  returnUsd: number;
  roundTripDiscountUsd: number;
  addonsUsd: number;
  totalUsd: number;
  totalDisplay: number;
  currency: Currency;
}

export interface SavedBooking {
  reference: string;
  createdAt: string;
  status: 'Confirmed' | 'Cancelled';
  serviceId: string;
  serviceTitle: string;
  vehicleId: VehicleId;
  vehicleName: string;
  tripType: TripType;
  date: string;
  time: string;
  pickup: string;
  dropoff: string;
  flightNumber: string;
  passengers: number;
  addonNames: string[];
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes: string;
  currency: Currency;
  totalUsd: number;
  totalDisplay: number;
}

export interface ValidationErrors {
  date?: string;
  time?: string;
  pickup?: string;
  dropoff?: string;
  passengers?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
}

export const USD_TO_KES_RATE = 131;

export const VEHICLE_MAP: Record<VehicleId, { name: string; maxPassengers: number; multiplier: number }> = {
  sedan: { name: 'Comfort Sedan', maxPassengers: 3, multiplier: 1 },
  prado: { name: 'Land Cruiser Prado TX', maxPassengers: 5, multiplier: 1.25 },
  van: { name: 'Executive Tour Van', maxPassengers: 7, multiplier: 1.45 },
};

export const ADDON_PRICE_MAP: Record<string, number> = {
  child_seat: 8,
  extra_wait: 15,
  cooler_pack: 12,
  guide_stop: 25,
};

export function convertUsdToCurrency(amountUsd: number, currency: Currency): number {
  if (currency === 'USD') {
    return Math.round(amountUsd);
  }
  return Math.round((amountUsd * USD_TO_KES_RATE) / 100) * 100;
}

export function formatMoney(amountUsd: number, currency: Currency): string {
  const value = convertUsdToCurrency(amountUsd, currency);
  if (currency === 'USD') {
    return `$${value.toLocaleString('en-US')}`;
  }
  return `KES ${value.toLocaleString('en-US')}`;
}

export function calculateFare(params: {
  basePriceUsd: number;
  vehicleId: VehicleId;
  tripType: TripType;
  addonIds: string[];
  currency: Currency;
  exactOverrideUsd?: number;
}): FareBreakdown {
  const multiplier = VEHICLE_MAP[params.vehicleId].multiplier;
  const vehicleUsd =
    typeof params.exactOverrideUsd === 'number'
      ? Math.round(params.exactOverrideUsd)
      : Math.round(params.basePriceUsd * multiplier);

  const isRoundTrip = params.tripType === 'round-trip';
  const rawReturn = isRoundTrip ? vehicleUsd : 0;
  const roundTripDiscountUsd = isRoundTrip ? Math.round(vehicleUsd * 0.1) : 0;
  const returnUsd = rawReturn - roundTripDiscountUsd;

  const addonsUsd = params.addonIds.reduce((sum, id) => {
    return sum + (ADDON_PRICE_MAP[id] ?? 0);
  }, 0);

  const totalUsd = vehicleUsd + returnUsd + addonsUsd;

  return {
    baseUsd: params.basePriceUsd,
    vehicleUsd,
    returnUsd,
    roundTripDiscountUsd,
    addonsUsd,
    totalUsd,
    totalDisplay: convertUsdToCurrency(totalUsd, params.currency),
    currency: params.currency,
  };
}

export function validateBooking(input: BookingInput): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!input.date.trim()) {
    errors.date = 'Select a pickup date.';
  }

  if (!input.time.trim()) {
    errors.time = 'Select a pickup time.';
  }

  if (!input.pickup.trim() || input.pickup.trim().length < 3) {
    errors.pickup = 'Enter your pickup hotel, villa, or landmark.';
  }

  if (!input.dropoff.trim() || input.dropoff.trim().length < 3) {
    errors.dropoff = 'Enter your drop-off destination.';
  }

  const maxSeats = VEHICLE_MAP[input.vehicleId].maxPassengers;
  if (!Number.isFinite(input.passengers) || input.passengers < 1) {
    errors.passengers = 'At least 1 passenger is required.';
  } else if (input.passengers > maxSeats) {
    errors.passengers = `${VEHICLE_MAP[input.vehicleId].name} seats up to ${maxSeats} guests. Choose a larger vehicle.`;
  }

  if (!input.customerName.trim() || input.customerName.trim().length < 2) {
    errors.customerName = 'Enter your full name.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(input.customerEmail.trim())) {
    errors.customerEmail = 'Enter a valid email address.';
  }

  const digits = input.customerPhone.replace(/[^\d+]/g, '');
  if (digits.length < 8) {
    errors.customerPhone = 'Enter a reachable WhatsApp or phone number.';
  }

  return errors;
}

export function generateBookingReference(seed?: number): string {
  const year = 2026;
  const num =
    typeof seed === 'number'
      ? String(Math.abs(Math.floor(seed)) % 9000 + 1000)
      : String(Math.floor(1000 + Math.random() * 9000));
  return `STP-${year}-${num}`;
}

export function formatBookingSummary(booking: SavedBooking): string {
  const lines = [
    `Saidi Ali Watamu Booking Request`,
    `Reference: ${booking.reference}`,
    `Service: ${booking.serviceTitle}`,
    `Trip: ${booking.tripType === 'round-trip' ? 'Round-trip (10% return discount)' : 'One-way'}`,
    `Date & Time: ${booking.date} at ${booking.time}`,
    `Route: ${booking.pickup} -> ${booking.dropoff}`,
    `Vehicle: ${booking.vehicleName} (${booking.passengers} guest${booking.passengers === 1 ? '' : 's'})`,
  ];

  if (booking.flightNumber.trim()) {
    lines.push(`Flight: ${booking.flightNumber.trim()}`);
  }
  if (booking.addonNames.length > 0) {
    lines.push(`Add-ons: ${booking.addonNames.join(', ')}`);
  }
  lines.push(`Guest: ${booking.customerName} | ${booking.customerPhone} | ${booking.customerEmail}`);
  if (booking.notes.trim()) {
    lines.push(`Notes: ${booking.notes.trim()}`);
  }
  lines.push(
    `Estimated Total: ${booking.currency === 'USD' ? `$${booking.totalDisplay.toLocaleString('en-US')}` : `KES ${booking.totalDisplay.toLocaleString('en-US')}`}`
  );
  return lines.join('\n');
}

export function buildWhatsAppUrl(booking: SavedBooking, businessPhone = '254718303088'): string {
  const text = encodeURIComponent(formatBookingSummary(booking));
  return `https://wa.me/${businessPhone}?text=${text}`;
}

export const STORAGE_KEY = 'saidi_ali_watamu_bookings_v1';

export function loadSavedBookings(): SavedBooking[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSavedBookings(bookings: SavedBooking[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  } catch {
    // Ignore storage quota errors gracefully.
  }
}
