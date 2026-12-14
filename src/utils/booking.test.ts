import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateFare,
  convertUsdToCurrency,
  formatBookingSummary,
  formatMoney,
  generateBookingReference,
  validateBooking,
  type BookingInput,
  type SavedBooking,
} from './booking';

test('convertUsdToCurrency returns rounded USD and KES values', () => {
  assert.equal(convertUsdToCurrency(95, 'USD'), 95);
  assert.equal(convertUsdToCurrency(95, 'KES'), 12400);
  assert.equal(formatMoney(30, 'USD'), '$30');
  assert.equal(formatMoney(30, 'KES'), 'KES 3,900');
});

test('calculateFare applies vehicle multiplier, round-trip 10% discount, and add-ons', () => {
  const oneWay = calculateFare({
    basePriceUsd: 100,
    vehicleId: 'prado',
    tripType: 'one-way',
    addonIds: ['child_seat', 'cooler_pack'],
    currency: 'USD',
  });
  assert.equal(oneWay.vehicleUsd, 125);
  assert.equal(oneWay.returnUsd, 0);
  assert.equal(oneWay.addonsUsd, 20);
  assert.equal(oneWay.totalUsd, 145);

  const roundTrip = calculateFare({
    basePriceUsd: 100,
    vehicleId: 'sedan',
    tripType: 'round-trip',
    addonIds: [],
    currency: 'USD',
  });
  assert.equal(roundTrip.vehicleUsd, 100);
  assert.equal(roundTrip.roundTripDiscountUsd, 10);
  assert.equal(roundTrip.returnUsd, 90);
  assert.equal(roundTrip.totalUsd, 190);
});

test('calculateFare honors exactOverrideUsd for fixed route table bookings', () => {
  const fare = calculateFare({
    basePriceUsd: 95,
    vehicleId: 'van',
    tripType: 'one-way',
    addonIds: ['extra_wait'],
    currency: 'USD',
    exactOverrideUsd: 135,
  });
  assert.equal(fare.vehicleUsd, 135);
  assert.equal(fare.addonsUsd, 15);
  assert.equal(fare.totalUsd, 150);
});

test('validateBooking catches missing fields, invalid email, phone, and seat overflow', () => {
  const invalid: BookingInput = {
    serviceId: 'mba-watamu',
    serviceTitle: 'Moi Airport Transfer',
    vehicleId: 'sedan',
    tripType: 'one-way',
    date: '',
    time: '',
    pickup: 'A',
    dropoff: '',
    flightNumber: '',
    passengers: 5,
    addonIds: [],
    customerName: 'J',
    customerEmail: 'bad-email',
    customerPhone: '123',
    notes: '',
    currency: 'USD',
    basePriceUsd: 95,
    isAirport: true,
  };

  const errors = validateBooking(invalid);
  assert.ok(errors.date);
  assert.ok(errors.time);
  assert.ok(errors.pickup);
  assert.ok(errors.dropoff);
  assert.ok(errors.passengers);
  assert.ok(errors.customerName);
  assert.ok(errors.customerEmail);
  assert.ok(errors.customerPhone);
});

test('validateBooking passes on valid complete booking input', () => {
  const valid: BookingInput = {
    serviceId: 'mba-watamu',
    serviceTitle: 'Moi Airport Transfer',
    vehicleId: 'prado',
    tripType: 'one-way',
    date: '2026-12-20',
    time: '14:30',
    pickup: 'Moi International Airport (MBA)',
    dropoff: 'Hemingways Watamu',
    flightNumber: 'KQ 604',
    passengers: 4,
    addonIds: ['cooler_pack'],
    customerName: 'Claire Bennett',
    customerEmail: 'claire.bennett@example.com',
    customerPhone: '+44 7700 900123',
    notes: 'Two surfboards in bags.',
    currency: 'USD',
    basePriceUsd: 95,
    isAirport: true,
  };

  const errors = validateBooking(valid);
  assert.deepEqual(errors, {});
});

test('generateBookingReference and formatBookingSummary produce clean strings', () => {
  const ref = generateBookingReference(4812);
  assert.equal(ref, 'STP-2026-5812');

  const booking: SavedBooking = {
    reference: ref,
    createdAt: '2026-12-13T10:00:00.000Z',
    status: 'Confirmed',
    serviceId: 'mba-watamu',
    serviceTitle: 'Moi Airport (MBA) ↔ Watamu',
    vehicleId: 'prado',
    vehicleName: 'Land Cruiser Prado TX',
    tripType: 'round-trip',
    date: '2026-12-20',
    time: '14:30',
    pickup: 'Moi International Airport (MBA)',
    dropoff: 'Hemingways Watamu',
    flightNumber: 'KQ 604',
    passengers: 3,
    addonNames: ['Child Seat'],
    customerName: 'Claire Bennett',
    customerEmail: 'claire@example.com',
    customerPhone: '+44 7700 900123',
    notes: 'Arriving from Nairobi',
    currency: 'USD',
    totalUsd: 230,
    totalDisplay: 230,
  };

  const summary = formatBookingSummary(booking);
  assert.match(summary, /STP-2026-5812/);
  assert.match(summary, /KQ 604/);
  assert.match(summary, /Round-trip/);
  assert.match(summary, /\$230/);
});
