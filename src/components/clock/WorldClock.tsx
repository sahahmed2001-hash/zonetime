import { useState, useEffect, useCallback, useMemo } from 'react';
import type { CityData } from '../../data/cities';
import {
  cities,
  getDefaultCities,
  formatTime,
  formatTimeShort,
  getUTCOffset,
  getTimezoneAbbr,
  formatDate,
  isDaytime,
  searchCities,
} from '../../data/cities';
import SmartSearch from '../search/SmartSearch';

interface WorldClockProps {
  is24Hour: boolean;
}

/* ------------------------------------------------------------------ */
/*  SVG icons                                                          */
/* ------------------------------------------------------------------ */

function SunIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  );
}

function MoonIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function PlusIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function CloseIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function HomeIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

/** Build a pseudo-CityData for the user's local timezone. */
function getLocalCity(): CityData {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;

  // Try to find an existing city in the database that matches
  const match = cities.find((c) => c.timezone === tz);

  if (match) {
    return { ...match, id: '__local__' };
  }

  // Derive a display name from the IANA zone (e.g. "Asia/Kolkata" → "Kolkata")
  const parts = tz.split('/');
  const cityName = (parts[parts.length - 1] || tz).replace(/_/g, ' ');

  return {
    id: '__local__',
    name: cityName,
    country: '',
    countryCode: '',
    timezone: tz,
    lat: 0,
    lng: 0,
  };
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function WorldClock({ is24Hour }: WorldClockProps) {
  /* ---- state ---------------------------------------------------- */
  const [selectedCities, setSelectedCities] = useState<CityData[]>([]);
  const [now, setNow] = useState<Date | null>(null);
  const [showSearch, setShowSearch] = useState(false);
  const [mounted, setMounted] = useState(false);

  /* ---- initialise on mount (SSR-safe) --------------------------- */
  useEffect(() => {
    const localCity = getLocalCity();
    const defaults = getDefaultCities().slice(0, 7);
    // Remove duplicates with local
    const filtered = defaults.filter((c) => c.timezone !== localCity.timezone);
    setSelectedCities([localCity, ...filtered.slice(0, 7)]);
    setNow(new Date());
    setMounted(true);
  }, []);

  /* ---- live tick ------------------------------------------------- */
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  /* ---- handlers ------------------------------------------------- */
  const handleAddCity = useCallback(
    (city: CityData) => {
      setSelectedCities((prev) => {
        if (prev.some((c) => c.id === city.id || c.timezone === city.timezone)) {
          return prev; // no duplicates
        }
        return [...prev, city];
      });
      setShowSearch(false);
    },
    [],
  );

  const handleRemoveCity = useCallback((id: string) => {
    setSelectedCities((prev) => prev.filter((c) => c.id !== id));
  }, []);

  /* ---- render --------------------------------------------------- */
  if (!mounted || !now) {
    // SSR / hydration placeholder
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="card-elevated h-44 animate-pulse"
            style={{ opacity: 0.4 }}
          />
        ))}
      </div>
    );
  }

  return (
    <div>
      {/* Clock Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {selectedCities.map((city, index) => {
          const isDay = isDaytime(city.timezone, now);
          const isLocal = city.id === '__local__';

          return (
            <div
              key={city.id}
              className="card-elevated relative overflow-hidden group transition-smooth h-44 flex flex-col"
              style={{
                animation: `worldclock-fadein 0.4s ease-out ${index * 0.05}s both`,
              }}
            >
              {/* Day / night tint overlay */}
              <div
                className="absolute inset-0 pointer-events-none transition-smooth"
                style={{
                  background: isDay
                    ? 'linear-gradient(135deg, rgba(251, 191, 36, 0.06) 0%, rgba(251, 146, 60, 0.04) 100%)'
                    : 'linear-gradient(135deg, rgba(99, 102, 241, 0.06) 0%, rgba(79, 70, 229, 0.04) 100%)',
                }}
              />

              {/* Remove button */}
              {!isLocal && (
                <button
                  onClick={() => handleRemoveCity(city.id)}
                  className="absolute top-3 right-3 p-1 rounded-md text-mute opacity-0 group-hover:opacity-100 hover:text-ink hover:bg-canvas-soft transition-smooth z-10"
                  aria-label={`Remove ${city.name}`}
                >
                  <CloseIcon className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Card content */}
              <div className="relative p-5 flex flex-col h-full justify-between">
                {/* Header: city name + day/night icon */}
                <div className="flex items-start justify-between w-full">
                  <div className="min-w-0 pr-8">
                    <div className="flex items-center gap-1.5">
                      {isLocal && (
                        <HomeIcon className="w-3.5 h-3.5 text-link shrink-0" />
                      )}
                      <h3
                        className="font-semibold text-ink truncate"
                        style={{ letterSpacing: '-0.02em' }}
                      >
                        {city.name}
                      </h3>
                    </div>
                    <p className="text-xs text-mute truncate mt-0.5">
                      {isLocal ? 'Your Location' : city.country}
                    </p>
                  </div>

                  <div
                    className="shrink-0 p-1.5 rounded-full"
                    style={{
                      color: isDay ? 'var(--color-amber)' : 'var(--color-cyan)',
                      background: isDay
                        ? 'rgba(249, 203, 40, 0.12)'
                        : 'rgba(80, 227, 194, 0.12)',
                    }}
                  >
                    {isDay ? (
                      <SunIcon className="w-4 h-4" />
                    ) : (
                      <MoonIcon className="w-4 h-4" />
                    )}
                  </div>
                </div>

                <div className="flex flex-col mt-auto">
                  {/* Time display */}
                  <div
                    className="font-mono text-3xl font-bold text-ink tabular-nums leading-none mb-3"
                    style={{ letterSpacing: '-0.02em' }}
                  >
                    {formatTime(city.timezone, is24Hour, now)}
                  </div>

                  {/* Footer: date + timezone info */}
                  <div className="flex items-center justify-between text-xs text-mute gap-2">
                    <span className="truncate">{formatDate(city.timezone, now)}</span>
                    <span className="font-mono shrink-0">
                      {getTimezoneAbbr(city.timezone, now)}{' '}
                      <span className="opacity-60">
                        {getUTCOffset(city.timezone, now)}
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Add City Card */}
        {showSearch ? (
          <div
            className="card-elevated p-4 flex flex-col"
            style={{
              animation: 'worldclock-fadein 0.3s ease-out both',
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <span
                className="text-sm font-semibold text-ink"
                style={{ letterSpacing: '-0.02em' }}
              >
                Add a city
              </span>
              <button
                onClick={() => setShowSearch(false)}
                className="p-1 rounded-md text-mute hover:text-ink hover:bg-canvas-soft transition-smooth"
                aria-label="Cancel adding city"
              >
                <CloseIcon className="w-3.5 h-3.5" />
              </button>
            </div>
            <SmartSearch
              onSelect={handleAddCity}
              placeholder="Search cities…"
              autoFocus
              variant="minimal"
            />
          </div>
        ) : (
          <button
            onClick={() => setShowSearch(true)}
            className="card-elevated flex items-center justify-center gap-2 h-44 text-mute hover:text-ink hover:border-link/30 transition-smooth cursor-pointer group/add"
          >
            <div className="flex flex-col items-center gap-2">
              <div className="p-2.5 rounded-full border border-hairline group-hover/add:border-link/30 group-hover/add:bg-canvas-soft transition-smooth">
                <PlusIcon className="w-5 h-5" />
              </div>
              <span className="text-sm font-medium">Add City</span>
            </div>
          </button>
        )}
      </div>

      {/* Keyframe animation (injected once) */}
      <style>{`
        @keyframes worldclock-fadein {
          from {
            opacity: 0;
            transform: translateY(8px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </div>
  );
}
