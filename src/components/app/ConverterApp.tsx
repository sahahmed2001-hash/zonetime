import { useState, useEffect } from 'react';
import TimeFormatToggle from '../ui/TimeFormatToggle';
import TimeConverter from '../converter/TimeConverter';

export default function ConverterApp() {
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
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--color-violet)" strokeWidth="2">
                <polyline points="17 1 21 5 17 9" />
                <path d="M3 11V9a4 4 0 014-4h14" />
                <polyline points="7 23 3 19 7 15" />
                <path d="M21 13v2a4 4 0 01-4 4H3" />
              </svg>
              <span className="text-xs font-mono text-mute tracking-wide uppercase">Time Converter</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold text-ink mb-2" style={{ letterSpacing: '-0.03em' }}>
              Synchronized time conversion.
            </h1>
            <p className="text-body text-lg max-w-[36rem]">
              Drag the timeline to compare times across multiple cities. Add your cities and find the perfect meeting time.
            </p>
          </div>
          <TimeFormatToggle is24Hour={is24Hour} onChange={handleToggleFormat} />
        </div>
      </section>

      {/* Converter */}
      <section className="container-page pb-20">
        <TimeConverter is24Hour={is24Hour} />
      </section>
    </main>
  );
}
