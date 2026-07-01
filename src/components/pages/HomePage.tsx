import { useState, useEffect, useCallback } from 'react';
import type { CityData } from '../../data/cities';
import { cities, formatTime, getUTCOffset, getTimezoneAbbr, formatDate, isDaytime, getDefaultCities } from '../../data/cities';
import InteractiveGlobe from '../globe/InteractiveGlobe';

interface HomePageProps {
  is24Hour: boolean;
  onToggleFormat: (is24Hour: boolean) => void;
}

export default function HomePage({ is24Hour, onToggleFormat }: HomePageProps) {
  const [selectedCity, setSelectedCity] = useState<CityData | null>(null);
  const [userTimezone, setUserTimezone] = useState<string>('UTC');
  const [userCity, setUserCity] = useState<CityData | null>(null);
  const [currentTime, setCurrentTime] = useState<string>('');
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

  // Update current time every second
  useEffect(() => {
    const update = () => {
      const time = formatTime(userTimezone, is24Hour);
      setCurrentTime(time);
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [userTimezone, is24Hour]);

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
      <section className="relative overflow-hidden">
        {/* Mesh gradient backdrop — faint, atmospheric */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at 20% 30%, #007cf0 0%, transparent 50%), ' +
              'radial-gradient(ellipse at 80% 20%, #00dfd8 0%, transparent 50%), ' +
              'radial-gradient(ellipse at 60% 80%, #7928ca 0%, transparent 40%), ' +
              'radial-gradient(ellipse at 30% 70%, #ff0080 0%, transparent 40%)',
          }}
        />

        <div className="container-page relative z-10 pt-12 pb-4 text-center">
          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-canvas-soft-2 border border-hairline mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan animate-pulse" />
            <span className="text-xs font-mono text-mute tracking-wide">
              LIVE TIME ZONES
            </span>
          </div>

          {/* Main headline */}
          <h1
            className="text-4xl sm:text-5xl md:text-6xl font-semibold text-ink mb-4 max-w-3xl mx-auto"
            style={{ letterSpacing: '-0.04em', lineHeight: '1.1' }}
          >
            Every timezone,{' '}
            <span className="text-gradient">one globe.</span>
          </h1>

          {/* Subheading */}
          <p className="text-lg text-body max-w-xl mx-auto mb-6">
            Click any city on the interactive globe to see its current time.
            Convert across zones with our synchronized timeline.
          </p>

          {/* User's detected time */}
          <div className="inline-flex items-center gap-4 px-5 py-3 rounded-xl bg-canvas border border-hairline shadow-md">
            <div className="flex items-center gap-2">
              <div className={`w-2.5 h-2.5 rounded-full ${isDaytime(userTimezone) ? 'bg-amber' : 'bg-link'}`} />
              <span className="text-sm text-body">Your time</span>
            </div>
            <div className="h-4 w-px bg-hairline" />
            <span className="text-lg font-semibold text-ink font-mono tabular-nums">
              {currentTime}
            </span>
            <span className="text-xs text-mute font-mono">
              {getTimezoneAbbr(userTimezone)} · {getUTCOffset(userTimezone)}
            </span>
          </div>
        </div>
      </section>

      {/* Globe Section */}
      <section className="relative flex-1" style={{ minHeight: '550px' }}>
        {/* Dark background for globe */}
        <div className="absolute inset-0 bg-[#030712] rounded-t-3xl overflow-hidden mx-4 lg:mx-8">
          {/* Subtle border glow at top */}
          <div
            className="absolute top-0 left-0 right-0 h-px"
            style={{
              background: 'linear-gradient(90deg, transparent, rgba(0,112,243,0.4), rgba(80,227,194,0.4), transparent)',
            }}
          />
        </div>

        <div className="relative z-10 w-full" style={{ height: '550px' }}>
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
              className="pointer-events-auto max-w-sm w-full mx-4 animate-[fade-in_0.3s_ease-out]"
              style={{
                background: 'rgba(10, 14, 39, 0.9)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '16px',
                padding: '24px',
              }}
            >
              {/* Close button */}
              <button
                onClick={handleClosePopup}
                className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors"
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
                  <h3 className="text-white text-lg font-semibold" style={{ letterSpacing: '-0.02em' }}>
                    {selectedCity.name}
                  </h3>
                  <p className="text-white/60 text-sm">{selectedCity.country}</p>
                </div>
              </div>

              {/* Time display */}
              <div className="mt-5 p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.05)' }}>
                <div className="text-3xl font-semibold text-white font-mono tabular-nums" style={{ letterSpacing: '-0.02em' }}>
                  {formatTime(selectedCity.timezone, is24Hour)}
                </div>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-white/50 text-sm">{formatDate(selectedCity.timezone)}</span>
                  <span className="text-white/30">·</span>
                  <span className="text-cyan text-sm font-mono">{getTimezoneAbbr(selectedCity.timezone)}</span>
                  <span className="text-white/30">·</span>
                  <span className="text-white/50 text-sm font-mono">{getUTCOffset(selectedCity.timezone)}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-4 flex gap-2">
                <a
                  href={`/converter?city=${selectedCity.id}`}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-ink text-sm font-medium hover:bg-white/90 transition-colors"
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
                  className="px-4 py-2.5 rounded-xl text-white/60 text-sm border border-white/10 hover:bg-white/5 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Quick Cities Strip */}
      <section className="bg-[#030712] pb-8 mx-4 lg:mx-8 rounded-b-3xl">
        <div className="container-page">
          <div className="flex items-center gap-3 mb-4 px-2">
            <span className="text-xs font-mono text-white/30 tracking-wide uppercase">Popular Cities</span>
            <div className="flex-1 h-px bg-white/5" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {quickCities.map((city) => (
              <button
                key={city.id}
                onClick={() => handleCityClick(city)}
                className="group flex flex-col p-3 rounded-xl transition-all duration-200 hover:bg-white/5 text-left"
                style={{ border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-white text-sm font-medium truncate">{city.name}</span>
                  <div className={`w-1.5 h-1.5 rounded-full ${isDaytime(city.timezone) ? 'bg-amber' : 'bg-link'}`} />
                </div>
                <span className="text-white/40 text-xs">{city.country}</span>
                <span className="text-cyan text-sm font-mono mt-1 tabular-nums">
                  {formatTime(city.timezone, is24Hour).replace(/:\d{2}\s/, ' ')}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="container-page py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-semibold text-ink mb-3" style={{ letterSpacing: '-0.03em' }}>
            Built for speed and precision.
          </h2>
          <p className="text-body text-lg max-w-xl mx-auto">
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
