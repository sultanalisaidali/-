import { ExternalLink, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import { BUSINESS_INFO } from '../data/catalog';
import { buildWhatsAppUrl, type SavedBooking } from '../utils/booking';

interface SavedBookingsDrawerProps {
  isOpen: boolean;
  bookings: SavedBooking[];
  onClose: () => void;
  onCancelBooking: (reference: string) => void;
  onStartNewBooking: () => void;
}

export function SavedBookingsDrawer({
  isOpen,
  bookings,
  onClose,
  onCancelBooking,
  onStartNewBooking,
}: SavedBookingsDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0F1D1E]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="saved-bookings-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-[#FFFFFF] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E6E3]">
          <h2
            id="saved-bookings-title"
            className="font-display text-xl font-medium text-[#0F1D1E]"
          >
            Your bookings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bookings drawer"
            className="p-2 -mr-2 text-[#526261] hover:text-[#0F1D1E] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E5E63] rounded-sm"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {bookings.length === 0 ? (
            <div className="h-full flex flex-col items-start justify-center py-12">
              <p className="font-display text-lg text-[#0F1D1E]">No rides booked yet</p>
              <p className="text-sm text-[#526261] mt-2 leading-relaxed">
                Confirmed airport transfers, day trips, and charters you reserve here are saved for quick access before your trip.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartNewBooking();
                }}
                className="mt-6 px-5 py-2.5 text-sm font-medium text-white bg-[#0E5E63] hover:bg-[#0A464A] transition-colors rounded-sm cursor-pointer"
              >
                Book a Drive
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E2E6E3]">
              {bookings.map((booking) => (
                <li key={booking.reference} className="py-5 first:pt-0 space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-xs text-[#0E5E63] font-medium">
                      {booking.reference}
                    </span>
                    <span className="font-mono text-sm font-medium text-[#0F1D1E] tabular-nums">
                      {booking.currency === 'USD'
                        ? `$${booking.totalDisplay.toLocaleString('en-US')}`
                        : `KES ${booking.totalDisplay.toLocaleString('en-US')}`}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-[#0F1D1E]">
                    {booking.serviceTitle}
                  </div>
                  <div className="text-xs text-[#526261] leading-relaxed">
                    <div>
                      {booking.date} at {booking.time} · {booking.passengers} guest
                      {booking.passengers === 1 ? '' : 's'}
                    </div>
                    <div>
                      {booking.pickup} → {booking.dropoff}
                    </div>
                    <div>{booking.vehicleName}</div>
                  </div>
                  <div className="flex items-center gap-4 pt-1">
                    <a
                      href={buildWhatsAppUrl(booking, BUSINESS_INFO.phoneDigits)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0E5E63] hover:underline"
                    >
                      WhatsApp dispatch
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      aria-label={`Cancel booking ${booking.reference}`}
                      onClick={() => onCancelBooking(booking.reference)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#526261] hover:text-red-700 cursor-pointer ml-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
