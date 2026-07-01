import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  type CityData,
  cities,
  formatTimeShort,
  getUTCOffset,
  getHour,
  getUTCOffsetHours,
  isDaytime,
} from "../../data/cities";
import SmartSearch from "../search/SmartSearch";

interface TimeConverterProps {
  is24Hour: boolean;
}

/** Find the city matching the user's detected timezone, fallback to New York */
function detectUserCity(): CityData {
  if (typeof window === "undefined") {
    return cities.find((c) => c.id === "new-york")!;
  }
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const match = cities.find((c) => c.timezone === tz);
    if (match) return match;
  } catch {
    // ignore
  }
  return cities.find((c) => c.id === "new-york")!;
}

/** Get the hour (0-23) for a city at a given reference date */
function getCityHour(city: CityData, refDate: Date): number {
  return parseInt(
    refDate.toLocaleTimeString("en-US", {
      timeZone: city.timezone,
      hour: "numeric",
      hour12: false,
    })
  );
}

/** Get a formatted time string for a city at a given date */
function getCityTime(
  city: CityData,
  refDate: Date,
  is24Hour: boolean
): string {
  return refDate.toLocaleTimeString("en-US", {
    timeZone: city.timezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: !is24Hour,
  });
}

/** Classify hour into time period */
function getTimePeriod(
  hour: number
): "business" | "extended" | "sleep" {
  if (hour >= 9 && hour < 17) return "business";
  if ((hour >= 6 && hour < 9) || (hour >= 17 && hour < 22)) return "extended";
  return "sleep";
}

/** Background color for time period */
function getPeriodBg(period: "business" | "extended" | "sleep"): string {
  switch (period) {
    case "business":
      return "rgba(16, 185, 129, 0.08)";
    case "extended":
      return "rgba(245, 166, 35, 0.08)";
    case "sleep":
      return "rgba(0, 0, 0, 0.03)";
  }
}

/** Period label */
function getPeriodLabel(period: "business" | "extended" | "sleep"): string {
  switch (period) {
    case "business":
      return "Business hours";
    case "extended":
      return "Extended hours";
    case "sleep":
      return "Sleep hours";
  }
}

/** Period dot color */
function getPeriodDot(period: "business" | "extended" | "sleep"): string {
  switch (period) {
    case "business":
      return "#10b981";
    case "extended":
      return "#f5a623";
    case "sleep":
      return "#888888";
  }
}

/**
 * Best Meeting Time panel — shows a 24-hour heat-map of how many cities
 * are in business hours (9-17) for each hour of the day.
 */
function BestMeetingTime({
  cities: selectedCities,
  is24Hour,
  onSelectHour,
}: {
  cities: CityData[];
  is24Hour: boolean;
  onSelectHour: (h: number) => void;
}) {
  if (selectedCities.length < 2) return null;

  // For each hour 0-23, count how many cities are in business hours
  const scores = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 24 }, (_, h) => {
      const ref = new Date(now);
      ref.setHours(h, 0, 0, 0);
      let business = 0;
      let extended = 0;
      for (const city of selectedCities) {
        const cityH = parseInt(
          ref.toLocaleTimeString("en-US", {
            timeZone: city.timezone,
            hour: "numeric",
            hour12: false,
          })
        );
        if (cityH >= 9 && cityH < 17) business++;
        else if ((cityH >= 6 && cityH < 9) || (cityH >= 17 && cityH < 22)) extended++;
      }
      return { h, business, extended, total: selectedCities.length };
    });
  }, [selectedCities]);

  const maxBusiness = Math.max(...scores.map((s) => s.business));
  const bestHours = scores.filter((s) => s.business === maxBusiness && maxBusiness > 0);

  const fmt = (h: number) => {
    if (is24Hour) return `${String(h).padStart(2, "0")}:00`;
    const suffix = h >= 12 ? "PM" : "AM";
    const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return `${h12}${suffix}`;
  };

  return (
    <div
      className="mt-8 card-elevated p-5"
      style={{ animation: "fade-in 0.4s ease-out forwards" }}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-medium text-ink" style={{ letterSpacing: "-0.01em" }}>
            Best Meeting Times
          </h3>
          <p className="text-xs text-mute mt-0.5">
            Hours when the most cities are in business hours (9 AM – 5 PM)
          </p>
        </div>
        {bestHours.length > 0 && maxBusiness === selectedCities.length && (
          <span
            className="text-xs font-mono px-2 py-1 rounded-full"
            style={{
              background: "rgba(16, 185, 129, 0.1)",
              color: "#10b981",
              border: "1px solid rgba(16, 185, 129, 0.2)",
            }}
          >
            {bestHours.length} perfect slot{bestHours.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* 24-hour heat-map */}
      <div className="flex gap-0.5 w-full" role="group" aria-label="24-hour overlap heat-map">
        {scores.map(({ h, business, extended }) => {
          const isPerfect = business === selectedCities.length;
          const isGood = business > 0 && business === maxBusiness;
          const hasExtended = extended > 0 && business === 0;

          let bg = "var(--color-canvas-soft-2)";
          let opacity = 0.5;
          if (isPerfect) { bg = "#10b981"; opacity = 0.9; }
          else if (isGood) { bg = "#10b981"; opacity = 0.5 + (business / selectedCities.length) * 0.4; }
          else if (business > 0) { bg = "#10b981"; opacity = 0.15 + (business / selectedCities.length) * 0.4; }
          else if (hasExtended) { bg = "var(--color-warning)"; opacity = 0.25; }

          return (
            <button
              key={h}
              type="button"
              title={`${fmt(h)} — ${business}/${selectedCities.length} cities in business hours`}
              aria-label={`${fmt(h)}: ${business} of ${selectedCities.length} cities in business hours`}
              onClick={() => onSelectHour(h)}
              className="flex-1 cursor-pointer transition-all duration-150 hover:scale-y-125 rounded-sm"
              style={{
                height: "32px",
                background: bg,
                opacity,
                minWidth: 0,
              }}
            />
          );
        })}
      </div>

      {/* Hour labels */}
      <div className="flex justify-between mt-1.5 px-0">
        {[0, 6, 12, 18, 23].map((h) => (
          <span key={h} className="text-[10px] font-mono text-mute">
            {fmt(h)}
          </span>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-3">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm" style={{ background: "#10b981", opacity: 0.9 }} />
          <span className="text-xs text-mute">All cities</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm" style={{ background: "#10b981", opacity: 0.45 }} />
          <span className="text-xs text-mute">Partial overlap</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm" style={{ background: "var(--color-warning)", opacity: 0.3 }} />
          <span className="text-xs text-mute">Extended hours</span>
        </div>
      </div>

      {/* Best slots */}
      {bestHours.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {bestHours.slice(0, 6).map(({ h }) => (
            <button
              key={h}
              type="button"
              onClick={() => onSelectHour(h)}
              className="px-3 py-1 rounded-full text-xs font-mono font-medium cursor-pointer transition-smooth hover:scale-105"
              style={{
                background: maxBusiness === selectedCities.length
                  ? "rgba(16, 185, 129, 0.12)"
                  : "var(--color-canvas-soft-2)",
                color: maxBusiness === selectedCities.length ? "#10b981" : "var(--color-ink)",
                border: `1px solid ${
                  maxBusiness === selectedCities.length
                    ? "rgba(16, 185, 129, 0.3)"
                    : "var(--color-hairline)"
                }`,
              }}
            >
              {fmt(h)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}


/** Build the day/night gradient bar segments */
function DayNightBar({ currentHour }: { currentHour: number }) {
  const segments = Array.from({ length: 24 }, (_, i) => {
    let color: string;
    if (i >= 6 && i < 8) color = "#fbbf24"; // dawn
    else if (i >= 8 && i < 18) color = "#fcd34d"; // day
    else if (i >= 18 && i < 20) color = "#f59e0b"; // dusk
    else color = "#334155"; // night

    return (
      <div
        key={i}
        className="relative"
        style={{
          flex: 1,
          height: "6px",
          backgroundColor: color,
          opacity: i === currentHour ? 1 : 0.5,
          borderRadius:
            i === 0
              ? "3px 0 0 3px"
              : i === 23
                ? "0 3px 3px 0"
                : "0",
        }}
      >
        {i === currentHour && (
          <div
            style={{
              position: "absolute",
              top: "-3px",
              left: "50%",
              transform: "translateX(-50%)",
              width: "4px",
              height: "12px",
              backgroundColor: "var(--color-ink)",
              borderRadius: "2px",
            }}
          />
        )}
      </div>
    );
  });

  return (
    <div className="flex w-full mt-1.5" style={{ gap: "1px" }}>
      {segments}
    </div>
  );
}

export default function TimeConverter({ is24Hour }: TimeConverterProps) {
  const [selectedCities, setSelectedCities] = useState<CityData[]>([]);
  const [sliderHour, setSliderHour] = useState(12);
  const [showSearch, setShowSearch] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const sliderRef = useRef<HTMLDivElement>(null);

  // Initialize on mount (SSR-safe)
  useEffect(() => {
    const now = new Date();
    const currentHour = now.getHours();
    setSliderHour(currentHour);

    const homeCity = detectUserCity();
    const ny = cities.find((c) => c.id === "new-york")!;
    const london = cities.find((c) => c.id === "london")!;

    const initial: CityData[] = [homeCity];
    if (homeCity.id !== ny.id) initial.push(ny);
    if (homeCity.id !== london.id && ny.id !== london.id) initial.push(london);
    // Ensure we don't have duplicates
    const unique = initial.filter(
      (c, i, arr) => arr.findIndex((x) => x.id === c.id) === i
    );
    setSelectedCities(unique);
  }, []);

  // Compute the reference date from sliderHour
  const referenceDate = useMemo(() => {
    const d = new Date();
    d.setHours(Math.floor(sliderHour), Math.round((sliderHour % 1) * 60), 0, 0);
    return d;
  }, [sliderHour]);

  // Slider interaction handlers
  const updateSliderFromPosition = useCallback(
    (clientX: number) => {
      if (!sliderRef.current) return;
      const rect = sliderRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
      const hour = (x / rect.width) * 24;
      setSliderHour(Math.round(hour * 2) / 2); // snap to half-hours
    },
    []
  );

  const handleSliderMouseDown = useCallback(
    (e: React.MouseEvent) => {
      setIsDragging(true);
      updateSliderFromPosition(e.clientX);
    },
    [updateSliderFromPosition]
  );

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      updateSliderFromPosition(e.clientX);
    };
    const handleMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, updateSliderFromPosition]);

  // Touch support
  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      setIsDragging(true);
      updateSliderFromPosition(e.touches[0].clientX);
    },
    [updateSliderFromPosition]
  );

  useEffect(() => {
    if (!isDragging) return;
    const handleTouchMove = (e: TouchEvent) => {
      updateSliderFromPosition(e.touches[0].clientX);
    };
    const handleTouchEnd = () => setIsDragging(false);

    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", handleTouchEnd);
    return () => {
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [isDragging, updateSliderFromPosition]);

  const handleAddCity = useCallback(
    (city: CityData) => {
      if (!selectedCities.find((c) => c.id === city.id)) {
        setSelectedCities((prev) => [...prev, city]);
      }
      setShowSearch(false);
    },
    [selectedCities]
  );

  const handleRemoveCity = useCallback((cityId: string) => {
    setSelectedCities((prev) => prev.filter((c) => c.id !== cityId));
  }, []);

  // Format slider display time
  const sliderDisplayTime = useMemo(() => {
    const h = Math.floor(sliderHour);
    const m = Math.round((sliderHour % 1) * 60);
    if (is24Hour) {
      return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
    }
    const suffix = h >= 12 ? "PM" : "AM";
    const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return `${h12}:${m.toString().padStart(2, "0")} ${suffix}`;
  }, [sliderHour, is24Hour]);

  const sliderPercent = (sliderHour / 24) * 100;

  return (
    <div className="w-full">
      {/* Timeline Scrubber */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <h3
            className="text-sm font-medium text-body uppercase tracking-widest font-mono"
          >
            Reference Time
          </h3>
          <span className="text-sm font-mono text-ink font-semibold bg-canvas-soft border border-hairline rounded-full px-3 py-1">
            {sliderDisplayTime}
          </span>
        </div>

        {/* Slider Track */}
        <div className="relative pt-6 pb-2">
          {/* Tooltip above thumb */}
          <div
            className="absolute -top-0 pointer-events-none transition-all duration-100"
            style={{
              left: `${sliderPercent}%`,
              transform: "translateX(-50%)",
            }}
          >
            <div
              className="bg-ink text-on-primary text-xs font-mono font-medium px-2 py-1 rounded-md whitespace-nowrap"
              style={{
                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              }}
            >
              {sliderDisplayTime}
            </div>
            <div
              className="mx-auto"
              style={{
                width: 0,
                height: 0,
                borderLeft: "5px solid transparent",
                borderRight: "5px solid transparent",
                borderTop: "5px solid var(--color-ink)",
              }}
            />
          </div>

          {/* Track */}
          <div
            ref={sliderRef}
            className="relative h-2 rounded-full cursor-pointer select-none"
            style={{
              background: `linear-gradient(90deg, var(--color-grad-develop-start), var(--color-grad-develop-end))`,
            }}
            onMouseDown={handleSliderMouseDown}
            onTouchStart={handleTouchStart}
            role="slider"
            aria-label="Reference time slider"
            aria-valuemin={0}
            aria-valuemax={24}
            aria-valuenow={sliderHour}
            aria-valuetext={sliderDisplayTime}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowUp") {
                e.preventDefault();
                setSliderHour((h) => Math.min(24, h + 0.5));
              } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
                e.preventDefault();
                setSliderHour((h) => Math.max(0, h - 0.5));
              }
            }}
          >
            {/* Progress fill */}
            <div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{
                width: `${sliderPercent}%`,
                background: `linear-gradient(90deg, var(--color-grad-develop-start), var(--color-grad-develop-end))`,
                opacity: 0.3,
              }}
            />

            {/* Thumb */}
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-transform duration-100"
              style={{
                left: `${sliderPercent}%`,
                width: "20px",
                height: "20px",
                borderRadius: "50%",
                background: "white",
                boxShadow:
                  "0 0 0 3px var(--color-grad-develop-start), 0 2px 8px rgba(0,0,0,0.15)",
                transform: `translate(-50%, -50%) scale(${isDragging ? 1.2 : 1})`,
              }}
            />
          </div>

          {/* Hour Labels */}
          <div className="flex justify-between mt-2 px-0">
            {[0, 6, 12, 18, 24].map((h) => (
              <button
                key={h}
                type="button"
                className="text-xs font-mono text-mute hover:text-ink transition-colors cursor-pointer"
                onClick={() => setSliderHour(h)}
                aria-label={`Set to ${h}:00`}
              >
                {h.toString().padStart(2, "0")}:00
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* City Rows */}
      <div className="space-y-3">
        {selectedCities.map((city, index) => {
          const cityHour = getCityHour(city, referenceDate);
          const period = getTimePeriod(cityHour);
          const periodBg = getPeriodBg(period);
          const periodLabel = getPeriodLabel(period);
          const periodDot = getPeriodDot(period);
          const cityTime = getCityTime(city, referenceDate, is24Hour);
          const utcOffset = getUTCOffset(city.timezone, referenceDate);
          const isDay = cityHour >= 6 && cityHour < 20;

          return (
            <div
              key={city.id}
              className="card-elevated overflow-hidden transition-smooth"
              style={{
                backgroundColor: periodBg,
                animation: "fade-in 0.3s ease-out forwards",
                animationDelay: `${index * 50}ms`,
              }}
            >
              <div className="px-4 py-3 sm:px-5 sm:py-4">
                <div className="flex items-center justify-between gap-4">
                  {/* City Info */}
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Day/Night indicator */}
                    <div
                      className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm"
                      style={{
                        background: isDay
                          ? "linear-gradient(135deg, #fef3c7, #fde68a)"
                          : "linear-gradient(135deg, #1e1b4b, #312e81)",
                      }}
                      aria-label={isDay ? "Daytime" : "Nighttime"}
                    >
                      {isDay ? "☀️" : "🌙"}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-ink truncate">
                          {city.name}
                        </span>
                        {index === 0 && (
                          <span className="text-[10px] font-mono uppercase tracking-wider text-mute bg-canvas-soft border border-hairline rounded-full px-1.5 py-0.5 flex-shrink-0">
                            Home
                          </span>
                        )}
                      </div>
                      <span className="text-sm text-mute truncate block">
                        {city.country}
                      </span>
                    </div>
                  </div>

                  {/* Time & Status */}
                  <div className="flex items-center gap-4 flex-shrink-0">
                    <div className="text-right">
                      <div className="text-xl font-mono font-semibold text-ink tracking-tight">
                        {cityTime}
                      </div>
                      <div className="flex items-center gap-2 justify-end mt-0.5">
                        <span
                          className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: periodDot }}
                        />
                        <span className="text-xs text-mute font-mono">
                          {utcOffset}
                        </span>
                        <span className="text-xs text-mute">
                          · {periodLabel}
                        </span>
                      </div>
                    </div>

                    {/* Remove button (not on home city) */}
                    {index > 0 && (
                      <button
                        type="button"
                        className="w-7 h-7 rounded-full flex items-center justify-center text-mute hover:text-ink hover:bg-canvas-soft-2 transition-colors cursor-pointer"
                        onClick={() => handleRemoveCity(city.id)}
                        aria-label={`Remove ${city.name}`}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 14 14"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        >
                          <path d="M3.5 3.5l7 7M10.5 3.5l-7 7" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>

                {/* Day/Night Bar */}
                <DayNightBar currentHour={cityHour} />
              </div>
            </div>
          );
        })}

        {/* Add City Row */}
        <div className="relative">
          {showSearch ? (
            <div
              className="card-elevated p-4"
              style={{ animation: "fade-in 0.2s ease-out forwards" }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-body">
                  Add a city
                </span>
                <button
                  type="button"
                  className="w-6 h-6 rounded-full flex items-center justify-center text-mute hover:text-ink hover:bg-canvas-soft-2 transition-colors cursor-pointer"
                  onClick={() => setShowSearch(false)}
                  aria-label="Close search"
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 12 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  >
                    <path d="M2 2l8 8M10 2l-8 8" />
                  </svg>
                </button>
              </div>
              <SmartSearch
                onSelect={handleAddCity}
                placeholder="Search cities to add..."
                autoFocus
              />
            </div>
          ) : (
            <button
              type="button"
              className="w-full py-4 rounded-md border-2 border-dashed border-hairline hover:border-hairline-strong text-mute hover:text-body transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer group"
              onClick={() => setShowSearch(true)}
              aria-label="Add a city"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="group-hover:scale-110 transition-transform"
              >
                <path d="M8 2v12M2 8h12" />
              </svg>
              <span className="text-sm font-medium">Add City</span>
            </button>
          )}
        </div>
      </div>

      {/* Best Meeting Time panel */}
      <BestMeetingTime
        cities={selectedCities}
        is24Hour={is24Hour}
        onSelectHour={(h) => setSliderHour(h)}
      />
    </div>
  );
}
