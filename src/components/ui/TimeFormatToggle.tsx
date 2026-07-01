import { useState, useEffect } from 'react';

interface TimeFormatToggleProps {
  is24Hour: boolean;
  onChange: (is24Hour: boolean) => void;
}

export default function TimeFormatToggle({ is24Hour, onChange }: TimeFormatToggleProps) {
  return (
    <div
      className="relative flex items-center rounded-full p-0.5 cursor-pointer select-none"
      style={{
        background: 'var(--color-canvas-soft-2)',
        border: '1px solid var(--color-hairline)',
        height: '32px',
      }}
      role="radiogroup"
      aria-label="Time format"
    >
      {/* Sliding indicator */}
      <div
        className="absolute top-0.5 bottom-0.5 rounded-full bg-canvas shadow-sm transition-all duration-200 ease-out"
        style={{
          width: 'calc(50% - 2px)',
          left: is24Hour ? 'calc(50% + 1px)' : '2px',
          boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)',
        }}
      />

      {/* 12H option */}
      <button
        role="radio"
        aria-checked={!is24Hour}
        onClick={() => onChange(false)}
        className="relative z-10 flex items-center justify-center text-xs font-medium transition-colors duration-200"
        style={{
          width: '42px',
          height: '100%',
          color: !is24Hour ? 'var(--color-ink)' : 'var(--color-mute)',
          fontFamily: 'var(--font-mono)',
        }}
      >
        12H
      </button>

      {/* 24H option */}
      <button
        role="radio"
        aria-checked={is24Hour}
        onClick={() => onChange(true)}
        className="relative z-10 flex items-center justify-center text-xs font-medium transition-colors duration-200"
        style={{
          width: '42px',
          height: '100%',
          color: is24Hour ? 'var(--color-ink)' : 'var(--color-mute)',
          fontFamily: 'var(--font-mono)',
        }}
      >
        24H
      </button>
    </div>
  );
}
