import { useState, useEffect } from 'react';
import TimeFormatToggle from '../ui/TimeFormatToggle';
import WorldClock from '../clock/WorldClock';

export default function WorldClockApp() {
  const [is24Hour, setIs24Hour] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('tz-24hour');
      if (saved !== null) {
        setIs24Hour(saved === 'true');
      }
    }
  }, []);

  const handleToggleFormat = (value: boolean) => {
    setIs24Hour(value);
    if (typeof window !== 'undefined') {
      localStorage.setItem('tz-24hour', String(value));
    }
  };

  return (
    <main className="flex-1">
      {/* Header */}
      <section className="container-page pt-12 pb-8">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-canvas-soft-2 border border-hairline mb-4">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--color-grad-ship-start)" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span className="text-xs font-mono text-mute tracking-wide uppercase">World Clock</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold text-ink mb-2" style={{ letterSpacing: '-0.03em' }}>
              Time around the world.
            </h1>
            <p className="text-body text-lg max-w-[36rem]">
              Monitor live time across your favorite cities. Add, remove, and track times that matter to you.
            </p>
          </div>
          <TimeFormatToggle is24Hour={is24Hour} onChange={handleToggleFormat} />
        </div>
      </section>

      {/* World Clock Grid */}
      <section className="container-page pb-20">
        <WorldClock is24Hour={is24Hour} />
      </section>
    </main>
  );
}
