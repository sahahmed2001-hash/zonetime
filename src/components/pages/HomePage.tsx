import { useState, useEffect, useCallback } from 'react';
import type { CityData } from '../../data/cities';
import { cities, formatTime, getUTCOffset, getTimezoneAbbr, formatDate, isDaytime, getDefaultCities } from '../../data/cities';
import InteractiveGlobe from '../globe/InteractiveGlobe';
import LiveTime from '../clock/LiveTime';

interface HomePageProps {
  is24Hour: boolean;
  onToggleFormat: (is24Hour: boolean) => void;
}

export default function HomePage({ is24Hour, onToggleFormat }: HomePageProps) {
  const [selectedCity, setSelectedCity] = useState<CityData | null>(null);
  const [userTimezone, setUserTimezone] = useState<string>('UTC');
  const [userCity, setUserCity] = useState<CityData | null>(null);
  const [showPopup, setShowPopup] = useState(false);
  const [quickCities, setQuickCities] = useState<CityData[]>([]);

  // Auto-detect user timezone
  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    setUserTimezone(tz);
    const found = cities.find(c => c.timezone === tz);
    if (found) setUserCity(found);

    // Pick 6 popular cities for quick access
    const defaults = getDefaultCities().slice(0, 6);
    setQuickCities(defaults);
  }, []);

  // Removed global interval to prevent unnecessary re-renders of the entire page


  const handleCityClick = useCallback((city: CityData) => {
    setSelectedCity(city);
    setShowPopup(true);
  }, []);

  const handleClosePopup = useCallback(() => {
    setShowPopup(false);
    setTimeout(() => setSelectedCity(null), 300);
  }, []);

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative w-full flex flex-col justify-center min-h-[50vh] pt-32 pb-12 overflow-hidden text-center">
        <div className="container-page relative z-10 flex flex-col items-center">
          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-canvas-soft-2/60 backdrop-blur-md border border-hairline mb-8 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan animate-pulse" />
            <span className="text-xs font-mono text-mute tracking-wide">
              GLOBAL TIME. SYNCHRONIZED.
            </span>
          </div>

          {/* Main headline */}
          <h1
            className="text-4xl sm:text-5xl md:text-7xl font-semibold text-ink mb-6 max-w-[54rem] mx-auto"
            style={{ letterSpacing: '-0.04em', lineHeight: '1.1' }}
          >
            Coordinate effortlessly across borders with{' '}
            <span className="text-gradient inline">real-time precision.</span>
          </h1>

          {/* Subheading */}
          <p className="text-lg sm:text-xl text-body max-w-[42rem] mx-auto mb-10 drop-shadow-sm">
            Visualize exact times instantly, convert across zones effortlessly, 
            and manage global operations with absolute clarity using our interactive Earth.
          </p>

          {/* User's detected time */}
          <div className="inline-flex items-center gap-4 px-5 py-3 rounded-xl bg-canvas/60 backdrop-blur-xl border border-hairline shadow-lg">
            <div className="flex items-center gap-2">
              <div className={`w-2.5 h-2.5 rounded-full ${isDaytime(userTimezone) ? 'bg-amber' : 'bg-link'}`} />
              <span className="text-sm text-body">Your time</span>
            </div>
            <div className="h-4 w-px bg-hairline" />
            <LiveTime 
              timezone={userTimezone} 
              is24Hour={is24Hour} 
              className="text-lg font-semibold text-ink font-mono tabular-nums" 
            />
            <span className="text-xs text-mute font-mono">
              {getTimezoneAbbr(userTimezone)} · {getUTCOffset(userTimezone)}
            </span>
          </div>
        </div>
      </section>

      {/* Globe Section */}
      <section className="relative w-full h-[75vh] min-h-[600px] flex flex-col items-center justify-start overflow-hidden mx-auto max-w-[1400px]">
        {/* Globe Section Heading */}
        <div className="text-center z-10 mb-4 pt-8 pointer-events-none">
          <h2 className="text-2xl md:text-3xl font-semibold text-ink mb-2" style={{ letterSpacing: '-0.03em' }}>
            Explore the World in Real Time
          </h2>
          <p className="text-body text-sm md:text-base max-w-[28rem] mx-auto">
            Drag to rotate and click any major city to view local time data instantly.
          </p>
        </div>

        {/* Globe Container */}
        <div className="absolute inset-0 z-0 pt-24 pb-8 px-4 flex items-center justify-center">
          <InteractiveGlobe
            onCityClick={handleCityClick}
            is24Hour={is24Hour}
            selectedCity={selectedCity}
          />
        </div>

      {/* City popup overlay */}
      {selectedCity && showPopup && (
        <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
          <div
            className="pointer-events-auto max-w-[24rem] w-full mx-4 animate-[fade-in_0.3s_ease-out] bg-canvas/90 backdrop-blur-xl border border-hairline shadow-2xl"
            style={{
              borderRadius: '16px',
              padding: '24px',
            }}
          >
              {/* Close button */}
              <button
                onClick={handleClosePopup}
                className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-mute hover:text-ink hover:bg-canvas-soft-2 transition-colors"
                aria-label="Close"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 1l12 12M13 1L1 13" />
                </svg>
              </button>

              {/* City info */}
              <div className="flex items-start gap-4">
                {/* Day/Night indicator */}
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{
                    background: isDaytime(selectedCity.timezone)
                      ? 'linear-gradient(135deg, #f9cb28, #ff4d4d)'
                      : 'linear-gradient(135deg, #0070f3, #50e3c2)',
                  }}
                >
                  {isDaytime(selectedCity.timezone) ? (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                      <circle cx="12" cy="12" r="5" />
                      <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                    </svg>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-ink text-lg font-semibold" style={{ letterSpacing: '-0.02em' }}>
                    {selectedCity.name}
                  </h3>
                  <p className="text-mute text-sm">{selectedCity.country}</p>
                </div>
              </div>

              {/* Time display */}
              <div className="mt-5 p-4 rounded-xl bg-canvas-soft-2/50 backdrop-blur-sm border border-hairline">
                <LiveTime 
                  timezone={selectedCity.timezone} 
                  is24Hour={is24Hour} 
                  className="text-3xl font-semibold text-ink font-mono tabular-nums tracking-tight block" 
                />
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2">
                  <span className="text-body text-sm truncate">{formatDate(selectedCity.timezone)}</span>
                  <span className="text-mute">·</span>
                  <span className="text-cyan text-sm font-mono">{getTimezoneAbbr(selectedCity.timezone)}</span>
                  <span className="text-mute">·</span>
                  <span className="text-body text-sm font-mono">{getUTCOffset(selectedCity.timezone)}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-4 flex gap-2">
                <a
                  href={`/converter?city=${selectedCity.id}`}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-ink text-canvas text-sm font-medium hover:opacity-90 transition-opacity"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="17 1 21 5 17 9" />
                    <path d="M3 11V9a4 4 0 014-4h14" />
                    <polyline points="7 23 3 19 7 15" />
                    <path d="M21 13v2a4 4 0 01-4 4H3" />
                  </svg>
                  Convert
                </a>
                <button
                  onClick={handleClosePopup}
                  className="px-4 py-2.5 rounded-xl text-body text-sm border border-hairline hover:bg-canvas-soft-2 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Popular Cities */}
      <section className="container-page py-16 md:py-24">
        <div className="flex items-center gap-4 mb-8">
          <span className="text-sm font-semibold text-ink tracking-wide">Popular Cities</span>
          <div className="flex-1 h-px bg-hairline" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {quickCities.map((city, idx) => (
            <button
              key={city.id}
              onClick={() => handleCityClick(city)}
              className="group flex flex-col p-4 rounded-xl bg-canvas border border-hairline shadow-sm hover:shadow-md transition-all duration-300 hover:scale-[1.02] hover:-translate-y-0.5 hover:border-link/30 text-left min-w-0"
              style={{ animation: `fade-in 0.4s ease-out forwards ${idx * 0.05}s`, opacity: 0 }}
            >
              <div className="flex items-center justify-between mb-2 w-full">
                <span className="text-ink text-sm font-semibold truncate min-w-0 group-hover:text-link transition-colors">
                  {city.name}
                </span>
                <div className={`flex-shrink-0 w-1.5 h-1.5 rounded-full shadow-sm ${isDaytime(city.timezone) ? 'bg-amber' : 'bg-link'}`} />
              </div>
              <span className="text-mute text-xs truncate w-full mb-3">{city.country}</span>
              <div className="mt-auto flex items-end justify-between w-full">
                <LiveTime 
                  timezone={city.timezone} 
                  is24Hour={is24Hour} 
                  stripSeconds 
                  className="text-ink font-mono font-medium tabular-nums tracking-tight"
                />
                <span className="text-[10px] text-mute font-mono">
                  {getUTCOffset(city.timezone)}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Feature Cards */}
      <section className="container-page py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-semibold text-ink mb-3" style={{ letterSpacing: '-0.03em' }}>
            Built for speed and precision.
          </h2>
          <p className="text-body text-lg max-w-[36rem] mx-auto">
            No clutter, no ads. Just the fastest way to work across time zones.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
                  <path d="M2 12h20" />
                </svg>
              ),
              title: 'Interactive 3D Globe',
              desc: 'Click any city on our WebGL globe to instantly see its local time, date, and UTC offset.',
              gradient: 'linear-gradient(135deg, #007cf0, #00dfd8)',
            },
            {
              icon: (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <polyline points="17 1 21 5 17 9" />
                  <path d="M3 11V9a4 4 0 014-4h14" />
                  <polyline points="7 23 3 19 7 15" />
                  <path d="M21 13v2a4 4 0 01-4 4H3" />
                </svg>
              ),
              title: 'Synchronized Converter',
              desc: 'Drag the timeline to convert times across multiple cities simultaneously. See overlap at a glance.',
              gradient: 'linear-gradient(135deg, #7928ca, #ff0080)',
            },
            {
              icon: (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              ),
              title: 'Live World Clock',
              desc: 'Monitor multiple cities in real-time with beautiful day/night indicators and auto-detection.',
              gradient: 'linear-gradient(135deg, #ff4d4d, #f9cb28)',
            },
          ].map((feature, i) => (
            <div
              key={i}
              className="card-elevated p-6 group hover:shadow-lg transition-all duration-300"
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center text-white mb-4"
                style={{ background: feature.gradient }}
              >
                {feature.icon}
              </div>
              <h3 className="text-ink text-lg font-semibold mb-2" style={{ letterSpacing: '-0.02em' }}>
                {feature.title}
              </h3>
              <p className="text-body text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
