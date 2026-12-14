import { Check, Minus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { VEHICLES } from '../data/catalog';
import {
  calculateFare,
  formatMoney,
  type Currency,
  type ServiceItem,
  type TripType,
  type VehicleId,
} from '../utils/booking';
import { ImageWithFallback } from './ImageWithFallback';

interface ServiceDetailModalProps {
  service: ServiceItem | null;
  currency: Currency;
  onClose: () => void;
  onProceedToBook: (service: ServiceItem, vehicleId: VehicleId, tripType: TripType) => void;
}

export function ServiceDetailModal({
  service,
  currency,
  onClose,
  onProceedToBook,
}: ServiceDetailModalProps) {
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleId>('prado');
  const [tripType, setTripType] = useState<TripType>('one-way');

  useEffect(() => {
    if (service) {
      setSelectedVehicle(service.defaultVehicle);
      setTripType('one-way');
    }
  }, [service]);

  useEffect(() => {
    if (!service) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [service, onClose]);

  if (!service) return null;

  const fare = calculateFare({
    basePriceUsd: service.basePriceUsd,
    vehicleId: selectedVehicle,
    tripType,
    addonIds: [],
    currency,
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-[#0F1D1E]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-detail-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl h-full bg-[#FFFFFF] overflow-y-auto shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 sm:px-8 py-4 bg-[#FFFFFF] border-b border-[#E2E6E3]">
          <div className="text-xs font-medium text-[#526261]">
            <span>{service.number}. {service.categoryLabel}</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>{service.duration}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close service details"
            className="p-2 -mr-2 text-[#526261] hover:text-[#0F1D1E] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E5E63] rounded-sm"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 px-6 sm:px-8 py-7 space-y-8">
          <div>
            <h2
              id="service-detail-title"
              className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#0F1D1E] text-balance"
            >
              {service.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#526261] leading-relaxed">
              {service.description}
            </p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#526261] font-mono tabular-nums">
              <span>Distance: {service.distance}</span>
              <span>Duration: {service.duration}</span>
              <span>Route: {service.defaultPickup} → {service.defaultDropoff}</span>
            </div>
          </div>

          {service.imageUrl && (
            <div className="aspect-[16/9] w-full overflow-hidden rounded-sm bg-[#E8F1F1]">
              <ImageWithFallback
                src={service.imageUrl}
                alt={service.imageAlt ?? service.title}
                fallbackTitle={service.title}
              />
            </div>
          )}

          {/* Included & Excluded */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 border-t border-[#E2E6E3]">
            <div>
              <h3 className="font-sans text-xs font-semibold tracking-wide text-[#0F1D1E] mb-3">
                What is included
              </h3>
              <ul className="space-y-2.5 text-sm text-[#526261]">
                {service.included.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#0E5E63] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-sans text-xs font-semibold tracking-wide text-[#0F1D1E] mb-3">
                Not included
              </h3>
              <ul className="space-y-2.5 text-sm text-[#526261]">
                {service.excluded.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Minus className="w-4 h-4 text-[#526261] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-[#F8F9F7] border border-[#E2E6E3] p-4 rounded-sm text-sm text-[#526261]">
            <span className="font-semibold text-[#0F1D1E]">Pickup note: </span>
            {service.pickupNote}
          </div>

          {/* Interactive configuration preview */}
          <div className="pt-6 border-t border-[#E2E6E3] space-y-5">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-[#0F1D1E]">Select vehicle</span>
                {service.supportsRoundTrip && (
                  <div className="inline-flex p-0.5 bg-[#F8F9F7] border border-[#E2E6E3] rounded-sm">
                    <button
                      type="button"
                      onClick={() => setTripType('one-way')}
                      className={`px-3 py-1 text-xs font-medium rounded-sm cursor-pointer transition-colors whitespace-nowrap ${
                        tripType === 'one-way'
                          ? 'bg-[#FFFFFF] text-[#0F1D1E] shadow-xs'
                          : 'text-[#526261] hover:text-[#0F1D1E]'
                      }`}
                    >
                      One-way
                    </button>
                    <button
                      type="button"
                      onClick={() => setTripType('round-trip')}
                      className={`px-3 py-1 text-xs font-medium rounded-sm cursor-pointer transition-colors whitespace-nowrap ${
                        tripType === 'round-trip'
                          ? 'bg-[#FFFFFF] text-[#0F1D1E] shadow-xs'
                          : 'text-[#526261] hover:text-[#0F1D1E]'
                      }`}
                    >
                      Round-trip (-10%)
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {VEHICLES.map((vehicle) => {
                  const active = selectedVehicle === vehicle.id;
                  const vehiclePrice = calculateFare({
                    basePriceUsd: service.basePriceUsd,
                    vehicleId: vehicle.id,
                    tripType,
                    addonIds: [],
                    currency,
                  }).totalUsd;
                  return (
                    <button
                      key={vehicle.id}
                      type="button"
                      onClick={() => setSelectedVehicle(vehicle.id)}
                      className={`text-left p-3.5 rounded-sm border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#0E5E63] bg-[#E8F1F1]/60'
                          : 'border-[#E2E6E3] hover:border-[#0E5E63]/50 bg-[#FFFFFF]'
                      }`}
                    >
                      <div className="text-sm font-semibold text-[#0F1D1E]">{vehicle.name}</div>
                      <div className="text-xs text-[#526261] mt-0.5">Up to {vehicle.maxPassengers} guests</div>
                      <div className="font-mono text-sm font-medium text-[#0E5E63] tabular-nums mt-2">
                        {formatMoney(vehiclePrice, currency)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 px-6 sm:px-8 py-4 bg-[#FFFFFF] border-t border-[#E2E6E3] flex items-center justify-between gap-4">
          <div>
            <div className="text-xs text-[#526261]">Estimated fixed fare</div>
            <div className="font-mono text-xl font-medium text-[#0F1D1E] tabular-nums">
              {formatMoney(fare.totalUsd, currency)}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onProceedToBook(service, selectedVehicle, tripType)}
            className="px-6 py-3 text-sm font-medium text-white bg-[#0E5E63] hover:bg-[#0A464A] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0E5E63]"
          >
            Book this service
          </button>
        </div>
      </div>
    </div>
  );
}
