/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowRight, ArrowUpRight, Check, Mail, Phone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BookingModal, type BookingPrefill } from './components/BookingModal';
import { Header } from './components/Header';
import { ImageWithFallback } from './components/ImageWithFallback';
import { LogoMark } from './components/LogoMark';
import { SavedBookingsDrawer } from './components/SavedBookingsDrawer';
import { ServiceDetailModal } from './components/ServiceDetailModal';
import {
  ASSETS,
  BUSINESS_INFO,
  ROUTE_FARES,
  SERVICES,
  TESTIMONIALS,
  VEHICLES,
} from './data/catalog';
import {
  formatMoney,
  loadSavedBookings,
  persistSavedBookings,
  type Currency,
  type RouteFare,
  type SavedBooking,
  type ServiceCategory,
  type ServiceItem,
  type TripType,
  type VehicleId,
} from './utils/booking';

type FilterValue = 'all' | ServiceCategory;

const FILTER_TABS: { id: FilterValue; label: string }[] = [
  { id: 'all', label: 'All Services' },
  { id: 'airport', label: 'Airport Transfers' },
  { id: 'coastal', label: 'Coastal Trips' },
  { id: 'safari', label: 'Safari & Nature' },
  { id: 'charter', label: 'Private Charter' },
];

export default function App() {
  const [activeFilter, setActiveFilter] = useState<FilterValue>('all');
  const [currency, setCurrency] = useState<Currency>('USD');
  const [detailService, setDetailService] = useState<ServiceItem | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill | null>(null);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const [savedBookings, setSavedBookings] = useState<SavedBooking[]>([]);

  useEffect(() => {
    setSavedBookings(loadSavedBookings());
  }, []);

  const openBooking = (prefill: BookingPrefill | null = null) => {
    setBookingPrefill(prefill);
    setBookingOpen(true);
  };

  const handleProceedFromDetail = (
    service: ServiceItem,
    vehicleId: VehicleId,
    tripType: TripType
  ) => {
    setDetailService(null);
    openBooking({
      serviceId: service.id,
      vehicleId,
      tripType,
      pickup: service.defaultPickup,
      dropoff: service.defaultDropoff,
    });
  };

  const handleRouteBook = (route: RouteFare, vehicleId: VehicleId) => {
    const exactOverrideUsd =
      vehicleId === 'sedan'
        ? route.sedanUsd
        : vehicleId === 'prado'
        ? route.pradoUsd
        : route.vanUsd;

    openBooking({
      serviceId: route.serviceId,
      vehicleId,
      tripType: 'one-way',
      pickup: route.origin,
      dropoff: route.destination,
      exactOverrideUsd,
    });
  };

  const handleBookingConfirmed = (booking: SavedBooking) => {
    setSavedBookings((prev) => {
      const updated = [booking, ...prev];
      persistSavedBookings(updated);
      return updated;
    });
  };

  const handleCancelBooking = (reference: string) => {
    setSavedBookings((prev) => {
      const updated = prev.filter((item) => item.reference !== reference);
      persistSavedBookings(updated);
      return updated;
    });
  };

  const filteredServices =
    activeFilter === 'all'
      ? SERVICES
      : SERVICES.filter((service) => service.category === activeFilter);

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F8F9F7] text-[#0F1D1E]">
      <Header
        bookingCount={savedBookings.length}
        onOpenBooking={() => openBooking(null)}
        onOpenSavedBookings={() => setSavedDrawerOpen(true)}
      />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-6 sm:pt-10 pb-12 sm:pb-16">
          <div className="relative w-full min-h-[470px] sm:min-h-0 sm:aspect-[16/9] lg:aspect-[21/10] rounded-sm overflow-hidden bg-[#0F1D1E] flex flex-col justify-end">
            <div className="absolute inset-0">
              <ImageWithFallback
                src={ASSETS.heroCoast}
                alt="New-model pearl-white Toyota Alphard parked on a palm-lined coastal road overlooking Watamu's turquoise Indian Ocean"
                fallbackTitle="Saidi Ali Watamu coastal transfers"
                className="w-full h-full object-cover object-center -scale-x-100"
              />
            </div>
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0F1D1E]/90 via-[#0F1D1E]/45 to-[#0F1D1E]/20"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#0F1D1E]/75 via-[#0F1D1E]/30 to-transparent"
            />
            <div className="relative z-10 p-6 sm:p-10 lg:p-14 pt-20 sm:pt-10">
              <div className="max-w-2xl">
                <p className="text-xs sm:text-sm font-medium text-white/85 mb-3">
                  Watamu, Kilifi County · Coastal Kenya
                </p>
                <h1 className="font-display text-[clamp(2rem,4.4vw,3.75rem)] leading-[1.06] font-medium tracking-tight text-white text-balance">
                  Private rides across Watamu and the Kenyan coast.
                </h1>
                <p className="mt-4 text-sm sm:text-base text-white/90 max-w-xl leading-relaxed">
                  Fixed-fare transfers from Moi and Malindi airports, curated coastal day trips, Tsavo East safaris, and dedicated chauffeur charters—booked online in minutes.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-5">
                  <button
                    type="button"
                    onClick={() => openBooking(null)}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#0E5E63] hover:bg-[#0A464A] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F1D1E] focus-visible:ring-white"
                  >
                    Book a Drive
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="#services"
                    className="text-sm font-medium text-white border-b border-white/60 hover:border-white pb-0.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    Explore all services
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Hairline Fact Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-[#E2E6E3] py-6 sm:py-8 gap-y-6 gap-x-8">
            <div>
              <div className="font-mono text-xl sm:text-2xl font-medium text-[#0F1D1E] tabular-nums">
                24 / 7
              </div>
              <div className="text-xs sm:text-sm text-[#526261] mt-1">
                Pre-booked airport pickups with flight tracking
              </div>
            </div>
            <div>
              <div className="font-mono text-xl sm:text-2xl font-medium text-[#0F1D1E] tabular-nums">
                20+ yrs
              </div>
              <div className="text-xs sm:text-sm text-[#526261] mt-1">
                Driving Watamu, Malindi, Kilifi, and Mombasa
              </div>
            </div>
            <div>
              <div className="font-mono text-xl sm:text-2xl font-medium text-[#0F1D1E] tabular-nums">
                Fixed
              </div>
              <div className="text-xs sm:text-sm text-[#526261] mt-1">
                Upfront KES &amp; USD fares before you travel
              </div>
            </div>
            <div>
              <div className="font-mono text-xl sm:text-2xl font-medium text-[#0F1D1E] tabular-nums">
                10% off
              </div>
              <div className="text-xs sm:text-sm text-[#526261] mt-1">
                Automatic savings on round-trip transfers
              </div>
            </div>
          </div>
        </section>

        {/* Services & Booking Catalog */}
        <section
          id="services"
          className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-20"
        >
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#0F1D1E] text-balance">
              Every coastal service, clearly detailed.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#526261] leading-relaxed">
              Select any service to inspect inclusions, pickup guidance, and vehicle options—or book directly with instant fare confirmation.
            </p>
          </div>

          <div className="mt-8 pb-6 border-b border-[#E2E6E3] flex flex-wrap items-center justify-between gap-4">
            {/* Interactive filter control */}
            <div
              role="tablist"
              aria-label="Filter services by category"
              className="flex flex-wrap items-center gap-1 p-1 bg-[#FFFFFF] border border-[#E2E6E3] rounded-sm"
            >
              {FILTER_TABS.map((tab) => {
                const active = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setActiveFilter(tab.id)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#0E5E63] text-white'
                        : 'text-[#526261] hover:text-[#0F1D1E] hover:bg-[#F8F9F7]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Currency Switcher */}
            <div className="inline-flex p-1 bg-[#FFFFFF] border border-[#E2E6E3] rounded-sm shrink-0">
              <button
                type="button"
                onClick={() => setCurrency('USD')}
                className={`px-3 py-1.5 text-xs font-mono font-medium rounded-sm cursor-pointer transition-colors ${
                  currency === 'USD'
                    ? 'bg-[#0F1D1E] text-white'
                    : 'text-[#526261] hover:text-[#0F1D1E]'
                }`}
              >
                USD
              </button>
              <button
                type="button"
                onClick={() => setCurrency('KES')}
                className={`px-3 py-1.5 text-xs font-mono font-medium rounded-sm cursor-pointer transition-colors ${
                  currency === 'KES'
                    ? 'bg-[#0F1D1E] text-white'
                    : 'text-[#526261] hover:text-[#0F1D1E]'
                }`}
              >
                KES
              </button>
            </div>
          </div>

          {(() => {
            const photoServices =
              activeFilter === 'all'
                ? filteredServices.filter((s) => Boolean(s.imageUrl))
                : [];
            const gridServices =
              activeFilter === 'all'
                ? filteredServices.filter((s) => !s.imageUrl)
                : filteredServices;

            return (
              <div className="mt-10 space-y-10">
                {photoServices.length > 0 && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {photoServices.map((service) => (
                      <article
                        key={service.id}
                        className="flex flex-col bg-[#FFFFFF] border border-[#E2E6E3] rounded-sm overflow-hidden transition-colors hover:border-[#0E5E63]/50"
                      >
                        <div className="aspect-[16/10] w-full overflow-hidden bg-[#E8F1F1]">
                          <ImageWithFallback
                            src={service.imageUrl}
                            alt={service.imageAlt ?? service.title}
                            fallbackTitle={service.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 p-6 sm:p-7 flex flex-col">
                          <div className="text-xs text-[#526261] font-medium">
                            <span>{service.number}. {service.categoryLabel}</span>
                            <span aria-hidden="true" className="mx-2">·</span>
                            <span>{service.duration}</span>
                            <span aria-hidden="true" className="mx-2">·</span>
                            <span>{service.distance}</span>
                          </div>
                          <h3 className="mt-3 font-display text-2xl font-medium text-[#0F1D1E] leading-snug">
                            {service.title}
                          </h3>
                          <p className="mt-2.5 text-sm text-[#526261] leading-relaxed">
                            {service.summary}
                          </p>
                          <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-[#526261]">
                            {service.highlights.map((point) => (
                              <li key={point} className="flex items-start gap-2">
                                <Check
                                  className="w-3.5 h-3.5 text-[#0E5E63] shrink-0 mt-0.5"
                                  aria-hidden="true"
                                />
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                          <div className="mt-auto pt-6 border-t border-[#E2E6E3] flex items-end justify-between gap-4">
                            <div>
                              <div className="text-[11px] text-[#526261]">From</div>
                              <div className="font-mono text-xl font-medium text-[#0F1D1E] tabular-nums">
                                {formatMoney(service.basePriceUsd, currency)}
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <button
                                type="button"
                                onClick={() => setDetailService(service)}
                                className="text-xs font-medium text-[#0F1D1E] hover:text-[#0E5E63] underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                              >
                                Details
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  openBooking({
                                    serviceId: service.id,
                                    vehicleId: service.defaultVehicle,
                                    tripType: 'one-way',
                                    pickup: service.defaultPickup,
                                    dropoff: service.defaultDropoff,
                                  })
                                }
                                className="px-4 py-2 text-xs font-medium text-white bg-[#0E5E63] hover:bg-[#0A464A] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                Book
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                  {gridServices.map((service) => (
                    <article
                      key={service.id}
                      className="flex flex-col bg-[#FFFFFF] border border-[#E2E6E3] rounded-sm p-6 transition-colors hover:border-[#0E5E63]/50"
                    >
                      <div className="text-xs text-[#526261] font-medium">
                        <span>{service.number}. {service.categoryLabel}</span>
                        <span aria-hidden="true" className="mx-2">·</span>
                        <span>{service.duration}</span>
                      </div>

                      <h3 className="mt-3 font-display text-xl font-medium text-[#0F1D1E] leading-snug">
                        {service.title}
                      </h3>

                      <p className="mt-2.5 text-sm text-[#526261] leading-relaxed">
                        {service.summary}
                      </p>

                      <ul className="mt-4 space-y-1.5 text-xs text-[#526261] pb-6">
                        {service.highlights.slice(0, 3).map((point) => (
                          <li key={point} className="flex items-start gap-2">
                            <Check
                              className="w-3.5 h-3.5 text-[#0E5E63] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-auto pt-5 border-t border-[#E2E6E3] flex items-end justify-between gap-4">
                        <div>
                          <div className="text-[11px] text-[#526261]">From</div>
                          <div className="font-mono text-lg font-medium text-[#0F1D1E] tabular-nums">
                            {formatMoney(service.basePriceUsd, currency)}
                          </div>
                        </div>

                        <div className="flex items-center gap-3.5">
                          <button
                            type="button"
                            onClick={() => setDetailService(service)}
                            className="text-xs font-medium text-[#0F1D1E] hover:text-[#0E5E63] underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                          >
                            Details
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              openBooking({
                                serviceId: service.id,
                                vehicleId: service.defaultVehicle,
                                tripType: 'one-way',
                                pickup: service.defaultPickup,
                                dropoff: service.defaultDropoff,
                              })
                            }
                            className="px-3.5 py-2 text-xs font-medium text-white bg-[#0E5E63] hover:bg-[#0A464A] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Book
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            );
          })()}
        </section>

        {/* Fixed Route Fare Matrix */}
        <section
          id="routes"
          className="bg-[#FFFFFF] border-y border-[#E2E6E3]"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div className="max-w-xl">
                <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#0F1D1E] text-balance">
                  Popular routes &amp; fixed fares
                </h2>
                <p className="mt-2.5 text-sm sm:text-base text-[#526261]">
                  Transparent point-to-point coastal pricing across all three vehicle classes. Select any fare to open a pre-filled booking.
                </p>
              </div>
              <div className="inline-flex self-start p-1 bg-[#F8F9F7] border border-[#E2E6E3] rounded-sm">
                <button
                  type="button"
                  onClick={() => setCurrency('USD')}
                  className={`px-3 py-1.5 text-xs font-mono font-medium rounded-sm cursor-pointer ${
                    currency === 'USD' ? 'bg-[#FFFFFF] text-[#0F1D1E] shadow-xs' : 'text-[#526261]'
                  }`}
                >
                  USD ($)
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency('KES')}
                  className={`px-3 py-1.5 text-xs font-mono font-medium rounded-sm cursor-pointer ${
                    currency === 'KES' ? 'bg-[#FFFFFF] text-[#0F1D1E] shadow-xs' : 'text-[#526261]'
                  }`}
                >
                  KES
                </button>
              </div>
            </div>

            <div className="overflow-x-auto -mx-5 px-5 sm:mx-0 sm:px-0">
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#0F1D1E]/15 text-xs font-semibold text-[#526261]">
                    <th className="py-3.5 pr-4">Route</th>
                    <th className="py-3.5 px-4">Distance / Time</th>
                    <th className="py-3.5 px-4 text-right">Sedan (1–3)</th>
                    <th className="py-3.5 px-4 text-right">Prado TX (1–5)</th>
                    <th className="py-3.5 px-4 text-right">Tour Van (1–7)</th>
                    <th className="py-3.5 pl-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E6E3] text-sm">
                  {ROUTE_FARES.map((route) => (
                    <tr
                      key={route.id}
                      className="hover:bg-[#F8F9F7]/70 transition-colors"
                    >
                      <td className="py-4 pr-4">
                        <div className="font-medium text-[#0F1D1E]">
                          {route.origin} → {route.destination}
                        </div>
                        <div className="text-xs text-[#526261] mt-0.5">{route.note}</div>
                      </td>
                      <td className="py-4 px-4 font-mono text-xs text-[#526261] tabular-nums whitespace-nowrap">
                        {route.distance} · {route.duration}
                      </td>
                      <td className="py-4 px-4 text-right font-mono tabular-nums text-[#0F1D1E]">
                        <button
                          type="button"
                          onClick={() => handleRouteBook(route, 'sedan')}
                          className="hover:text-[#0E5E63] hover:underline cursor-pointer"
                        >
                          {formatMoney(route.sedanUsd, currency)}
                        </button>
                      </td>
                      <td className="py-4 px-4 text-right font-mono tabular-nums text-[#0F1D1E]">
                        <button
                          type="button"
                          onClick={() => handleRouteBook(route, 'prado')}
                          className="hover:text-[#0E5E63] hover:underline cursor-pointer"
                        >
                          {formatMoney(route.pradoUsd, currency)}
                        </button>
                      </td>
                      <td className="py-4 px-4 text-right font-mono tabular-nums text-[#0F1D1E]">
                        <button
                          type="button"
                          onClick={() => handleRouteBook(route, 'van')}
                          className="hover:text-[#0E5E63] hover:underline cursor-pointer"
                        >
                          {formatMoney(route.vanUsd, currency)}
                        </button>
                      </td>
                      <td className="py-4 pl-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleRouteBook(route, 'prado')}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#0E5E63] hover:text-[#0A464A] cursor-pointer whitespace-nowrap"
                        >
                          Book
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Fleet & Driver Section */}
        <section
          id="fleet"
          className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-20"
        >
          {/* Fleet Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between space-y-8">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#0F1D1E] text-balance">
                  Clean, air-conditioned vehicles built for the coast.
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#526261] leading-relaxed">
                  Every vehicle is inspected before long airport runs, stocked with chilled water, and maintained for both coastal tarmac and Tsavo dirt tracks.
                </p>
              </div>

              <div className="divide-y divide-[#E2E6E3] border-t border-[#E2E6E3]">
                {VEHICLES.map((vehicle) => (
                  <div key={vehicle.id} className="py-5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-lg font-medium text-[#0F1D1E]">
                        {vehicle.name}
                      </h3>
                      <span className="font-mono text-xs text-[#526261] tabular-nums">
                        Up to {vehicle.maxPassengers} guests
                      </span>
                    </div>
                    <p className="text-xs text-[#0E5E63] font-medium mt-0.5">{vehicle.model}</p>
                    <p className="text-sm text-[#526261] mt-2 leading-relaxed">
                      {vehicle.bestFor}. {vehicle.maxLuggage}.
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 aspect-[4/3] lg:aspect-auto lg:h-full overflow-hidden rounded-sm bg-[#E8F1F1]">
              <ImageWithFallback
                src={ASSETS.fleetInterior}
                alt="Spotless leather rear cabin of the Land Cruiser Prado with chilled glass water bottles and coastal palm views"
                fallbackTitle="Executive SUV cabin interior"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Driver Profile + Adjacent Guest Proof */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pt-16 border-t border-[#E2E6E3] items-stretch">
            <div className="lg:col-span-4 aspect-[3/4] overflow-hidden rounded-sm bg-[#E8F1F1]">
              <ImageWithFallback
                src={ASSETS.driverPortrait}
                alt="Saidi Ali standing beside his white Land Cruiser Prado beneath palm trees in Watamu"
                fallbackTitle="Saidi Ali, Private Driver in Watamu"
                className="w-full h-full object-cover object-top"
              />
            </div>

            <div className="lg:col-span-8 flex flex-col justify-between gap-10">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-[#526261] mb-2">
                  Meet your driver · Born &amp; raised in Watamu
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#0F1D1E]">
                  {BUSINESS_INFO.driverName}, your local coastal host.
                </h2>
                <p className="mt-4 text-sm sm:text-base text-[#526261] leading-relaxed">
                  With more than twenty years driving families, kitesurfers, and safari travelers between Mombasa, Watamu, and Malindi, Saidi Ali combines punctual PSV-licensed professionalism with deep local knowledge—from the quietest sunset spot on Mida Creek to the fastest route around Mombasa traffic. Fluent in English, Swahili, and conversational Italian.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-[#E2E6E3]">
                {TESTIMONIALS.map((item) => (
                  <blockquote key={item.id} className="flex flex-col justify-between space-y-4">
                    <p className="text-sm text-[#0F1D1E] leading-relaxed">
                      “{item.quote}”
                    </p>
                    <footer className="text-xs text-[#526261]">
                      <div className="font-semibold text-[#0F1D1E]">{item.author}</div>
                      <div>{item.role}</div>
                      <div className="mt-0.5 text-[#0E5E63]">{item.trip}</div>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Final Booking CTA Band */}
        <section className="bg-[#0F1D1E] text-white">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-20 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-balance">
                Ready to plan your coastal arrival?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-white/75 leading-relaxed">
                Reserve online with upfront KES or USD pricing, automatic flight tracking, and instant confirmation ready to share on WhatsApp.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openBooking(null)}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-medium text-white bg-[#0E5E63] hover:bg-[#13747A] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
            >
              Book a Drive
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-[#0F1D1E] border-t border-white/10 text-white/75">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 grid grid-cols-1 md:grid-cols-12 gap-8 text-sm">
          <div className="md:col-span-5 space-y-2.5">
            <div className="inline-flex items-center gap-2.5 font-display text-xl text-white">
              <LogoMark className="w-6 h-6 text-[#0E5E63] shrink-0" />
              <span>{BUSINESS_INFO.name}</span>
            </div>
            <p className="text-xs text-white/60 max-w-xs leading-relaxed">
              {BUSINESS_INFO.location}. {BUSINESS_INFO.hours}.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2 text-xs">
            <div className="font-semibold text-white mb-3">Navigate</div>
            <ul className="space-y-2">
              <li>
                <a href="#services" className="hover:text-white transition-colors">
                  Services
                </a>
              </li>
              <li>
                <a href="#routes" className="hover:text-white transition-colors">
                  Routes &amp; Fares
                </a>
              </li>
              <li>
                <a href="#fleet" className="hover:text-white transition-colors">
                  Fleet &amp; Driver
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setSavedDrawerOpen(true)}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Saved Bookings
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5 text-xs">
            <div className="font-semibold text-white mb-3">Direct Contact</div>
            <a
              href={`tel:+${BUSINESS_INFO.phoneDigits}`}
              className="flex items-center gap-2 hover:text-white transition-colors font-mono"
            >
              <Phone className="w-3.5 h-3.5" aria-hidden="true" />
              {BUSINESS_INFO.phoneDisplay}
            </a>
            <a
              href={`mailto:${BUSINESS_INFO.email}`}
              className="flex items-center gap-2 hover:text-white transition-colors"
            >
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              {BUSINESS_INFO.email}
            </a>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-white/50">
            <span>© 2026 {BUSINESS_INFO.fullName}. All rights reserved.</span>
            <span>Watamu · Malindi · Kilifi · Mombasa · Tsavo East</span>
          </div>
        </div>
      </footer>

      {/* Service Details Sheet */}
      <ServiceDetailModal
        service={detailService}
        currency={currency}
        onClose={() => setDetailService(null)}
        onProceedToBook={handleProceedFromDetail}
      />

      {/* Online Booking Modal */}
      <BookingModal
        isOpen={bookingOpen}
        prefill={bookingPrefill}
        currency={currency}
        onCurrencyChange={setCurrency}
        onClose={() => setBookingOpen(false)}
        onBookingConfirmed={handleBookingConfirmed}
      />

      {/* Saved Bookings Drawer */}
      <SavedBookingsDrawer
        isOpen={savedDrawerOpen}
        bookings={savedBookings}
        onClose={() => setSavedDrawerOpen(false)}
        onCancelBooking={handleCancelBooking}
        onStartNewBooking={() => openBooking(null)}
      />
    </div>
  );
}
