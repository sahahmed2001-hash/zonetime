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
  const isServer = typeof window === "undefined";
  if (isServer) {
    return cities.find((c) => c.id === "new-york-us")!;
  }
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const match = cities.find((c) => c.timezone === tz);
    if (match) return match;
  } catch {
    // ignore
  }
  return cities.find((c) => c.id === "new-york-us")!;
}

export function detectDefaultCity(excludeId: string): CityData {
  const isServer = typeof window === "undefined";
  if (isServer) {
    return cities.find((c) => c.id === "new-york-us")!;
  }
  const match = cities.find((c) => c.id !== excludeId) || cities[0];
  return match;
}

/** Parses a time string (e.g. "12:30 PM", "15:45", "9am", "1230", "930") into a fractional hour float */
function parseTimeStringToHour(input: string): number | null {
  const sanitized = input.trim().toLowerCase().replace(/\s+/g, '');
  
  // Match hours, minutes, and optional am/pm. Examples: "12:30pm", "9am", "1545", "930"
  const regex = /^(\d{1,2})(?:[:.]?(\d{2}))?(am|pm)?$/;
  const match = sanitized.match(regex);
  if (!match) return null;

  let [_, hStr, mStr, meridiem] = match;
  let hour = parseInt(hStr, 10);
  let minute = mStr ? parseInt(mStr, 10) : 0;

  if (isNaN(hour) || isNaN(minute)) return null;
  if (minute < 0 || minute > 59) return null;
  
  if (meridiem) {
    if (hour < 0 || hour > 12) return null;
  } else {
    if (hour < 0 || hour > 23) return null;
  }

  if (meridiem === 'pm' && hour < 12) hour += 12;
  if (meridiem === 'am' && hour === 12) hour = 0;

  return hour + (minute / 60);
}

/** Formats an abstract hour float (0-24) into a display string according to the 12/24h toggle */
function formatAbstractHour(hourFloat: number, is24Hour: boolean): string {
  const h = Math.floor(hourFloat);
  const m = Math.round((hourFloat % 1) * 60);
  
  if (is24Hour) {
    // Preserve 24:00 and standard 24h padding formatting
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
  }
  
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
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
  const [isEditingTime, setIsEditingTime] = useState(false);
  const [editTimeValue, setEditTimeValue] = useState("");
  const [isHovered, setIsHovered] = useState(false);
  const sliderRef = useRef<HTMLDivElement>(null);
  const timeInputRef = useRef<HTMLInputElement>(null);

  const isTooltipVisible = isHovered || isDragging || isEditingTime;

  // Initialize on mount (SSR-safe)
  useEffect(() => {
    const now = new Date();
    const currentHour = now.getHours();
    setSliderHour(currentHour);

    const homeCity = detectUserCity();
    const ny = cities.find((c) => c.id === "new-york-us")!;
    const london = cities.find((c) => c.id === "london-gb")!;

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

  const sliderDisplayTime = useMemo(() => {
    return formatAbstractHour(sliderHour, is24Hour);
  }, [sliderHour, is24Hour]);

  const sliderPercent = (sliderHour / 24) * 100;

  // Auto-focus logic for the time input
  useEffect(() => {
    if (isEditingTime && timeInputRef.current) {
      timeInputRef.current.focus();
      timeInputRef.current.select();
    }
  }, [isEditingTime]);

  const commitTimeEdit = useCallback(() => {
    if (!isEditingTime) return;
    const parsed = parseTimeStringToHour(editTimeValue);
    if (parsed !== null) {
      setSliderHour(parsed);
    }
    setIsEditingTime(false);
  }, [isEditingTime, editTimeValue]);

  const handleTimeInputKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      commitTimeEdit();
    } else if (e.key === 'Escape') {
      setIsEditingTime(false);
    }
  }, [commitTimeEdit]);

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
        <div 
          className="relative pt-12 pb-2"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Tooltip above thumb */}
          <div
            className={`absolute top-0 flex flex-col items-center ${isEditingTime ? 'z-30' : 'z-20'}`}
            style={{
              left: `${sliderPercent}%`,
              transform: "translateX(-50%)",
              pointerEvents: isDragging ? 'none' : 'auto',
              opacity: isTooltipVisible ? 1 : 0,
              visibility: isTooltipVisible ? 'visible' : 'hidden',
              transition: isTooltipVisible
                ? "opacity 0.2s ease-out" 
                : "opacity 0.2s ease-in 150ms, visibility 0s linear 350ms"
            }}
          >
            {isEditingTime ? (
              <input
                ref={timeInputRef}
                type="text"
                className="bg-ink text-on-primary text-xs font-mono font-medium px-2.5 py-1 rounded-md text-center outline-none border border-hairline/30 focus:border-link w-[85px]"
                style={{
                  boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                }}
                value={editTimeValue}
                onChange={(e) => {
                  const inputVal = e.target.value;
                  // Allow only numbers, colon, space, a, p, m
                  let val = inputVal.replace(/[^0-9:\sAPMapm]/g, "");

                  // Only auto-format if we are adding characters
                  if (val.length > editTimeValue.length) {
                    if (val.length === 3 && /^\d{3}$/.test(val)) {
                      const firstTwo = parseInt(val.slice(0, 2), 10);
                      if (firstTwo <= 23) {
                        val = val.slice(0, 2) + ":" + val.slice(2);
                      } else {
                        val = val.slice(0, 1) + ":" + val.slice(1, 3);
                      }
                    } else if (val.length === 4 && /^\d{4}$/.test(val)) {
                      val = val.slice(0, 2) + ":" + val.slice(2);
                    }
                  }

                  setEditTimeValue(val);
                }}
                onKeyDown={handleTimeInputKeyDown}
                onBlur={commitTimeEdit}
              />
            ) : (
              <div
                className="bg-ink text-on-primary text-xs font-mono font-medium px-2.5 py-1 rounded-md whitespace-nowrap cursor-text hover:opacity-90 transition-opacity border border-transparent"
                onClick={() => {
                  setIsEditingTime(true);
                  setEditTimeValue(sliderDisplayTime);
                }}
                style={{
                  boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                }}
              >
                {sliderDisplayTime}
              </div>
            )}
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
                aria-label={`Set to ${formatAbstractHour(h, is24Hour)}`}
              >
                {formatAbstractHour(h, is24Hour)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* City Rows */}
      <div className="space-y-3 relative z-20">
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
                <div className="flex items-center gap-3 sm:gap-4">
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

                  {/* Grid Layout for Text */}
                  <div className="flex-1 grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_auto_auto] gap-x-3 gap-y-0.5 sm:gap-4 items-center min-w-0">
                    {/* City (Col 1) */}
                    <div className="font-semibold text-ink truncate flex items-center gap-2">
                      <span className="truncate">{city.name}</span>
                      {index === 0 && (
                        <span className="text-[10px] font-mono uppercase tracking-wider text-mute bg-canvas-soft border border-hairline rounded-full px-1.5 py-0.5 flex-shrink-0">
                          Home
                        </span>
                      )}
                    </div>

                    {/* Country (Mobile: R2 C1 | Desktop: R1 C2) */}
                    <div className="text-sm text-mute truncate row-start-2 col-start-1 sm:row-start-1 sm:col-start-2">
                      {city.country}
                    </div>

                    {/* Time (Mobile: R1 C2 | Desktop: R1 C3) */}
                    <div className="text-right text-ink font-mono font-semibold tabular-nums whitespace-nowrap row-start-1 col-start-2 sm:row-start-1 sm:col-start-3 text-lg sm:text-xl tracking-tight">
                      {cityTime}
                    </div>

                    {/* UTC (Mobile: R2 C2 | Desktop: R1 C4) */}
                    <div className="text-right text-xs text-mute font-mono whitespace-nowrap row-start-2 col-start-2 sm:row-start-1 sm:col-start-4 flex items-center justify-end gap-1.5">
                      <span
                        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: periodDot }}
                      />
                      <span>{utcOffset}</span>
                      <span className="font-sans">· {periodLabel}</span>
                    </div>
                  </div>

                  {/* Remove button (not on home city) */}
                  {index > 0 ? (
                    <button
                      type="button"
                      className="w-7 h-7 flex-shrink-0 rounded-full flex items-center justify-center text-mute hover:text-ink hover:bg-canvas-soft-2 transition-colors cursor-pointer ml-1"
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
                        <path d="M1 1L13 13M1 13L13 1" />
                      </svg>
                    </button>
                  ) : (
                    <div className="w-7 h-7 flex-shrink-0 ml-1" />
                  )}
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
