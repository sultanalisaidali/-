import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { LogoMark } from './LogoMark';

interface HeaderProps {
  bookingCount: number;
  onOpenBooking: () => void;
  onOpenSavedBookings: () => void;
}

export function Header({
  bookingCount,
  onOpenBooking,
  onOpenSavedBookings,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#F8F9F7]/95 backdrop-blur-sm border-b border-[#E2E6E3]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="inline-flex items-center gap-2.5 font-display text-2xl font-medium tracking-tight text-[#0F1D1E] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E5E63] rounded-sm"
        >
          <LogoMark className="w-7 h-7 text-[#0E5E63] shrink-0" />
          <span>Saidi Ali</span>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#526261]"
        >
          <a
            href="#services"
            className="hover:text-[#0F1D1E] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#0E5E63]"
          >
            Services
          </a>
          <a
            href="#routes"
            className="hover:text-[#0F1D1E] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#0E5E63]"
          >
            Routes
          </a>
          <a
            href="#fleet"
            className="hover:text-[#0F1D1E] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#0E5E63]"
          >
            Fleet
          </a>
          <button
            type="button"
            onClick={onOpenSavedBookings}
            className="hover:text-[#0F1D1E] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#0E5E63] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E5E63] rounded-sm"
          >
            {bookingCount > 0 ? `Bookings (${bookingCount})` : 'Bookings'}
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBooking}
            className="px-4 py-2 text-sm font-medium text-white bg-[#0E5E63] hover:bg-[#0A464A] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0E5E63]"
          >
            Book a Drive
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="md:hidden p-2 -mr-2 text-[#0F1D1E] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E5E63] rounded-sm"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E2E6E3] bg-[#FFFFFF] px-5 py-4 flex flex-col gap-3 text-sm font-medium text-[#0F1D1E]"
        >
          <a
            href="#services"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 border-b border-[#E2E6E3]/60"
          >
            Services
          </a>
          <a
            href="#routes"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 border-b border-[#E2E6E3]/60"
          >
            Routes &amp; Fares
          </a>
          <a
            href="#fleet"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 border-b border-[#E2E6E3]/60"
          >
            Fleet &amp; Driver
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenSavedBookings();
            }}
            className="py-2 text-left cursor-pointer"
          >
            {bookingCount > 0 ? `Bookings (${bookingCount})` : 'Bookings'}
          </button>
        </nav>
      )}
    </header>
  );
}
