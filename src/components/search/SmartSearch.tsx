import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import type { CityData } from '../../data/cities';
import {
  searchCities,
  getDefaultCities,
  formatTimeShort,
  getUTCOffset,
} from '../../data/cities';

interface SmartSearchProps {
  onSelect: (city: CityData) => void;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
  variant?: 'default' | 'minimal';
}

export default function SmartSearch({
  onSelect,
  placeholder = 'Search cities…',
  className = '',
  autoFocus = false,
  variant = 'default',
}: SmartSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityData[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(-1);

  const inputRef = useRef<HTMLInputElement>(null);

  const updateDropdownPosition = useCallback(() => {
    if (containerRef.current && isOpen) {
      const rect = containerRef.current.getBoundingClientRect();
      setDropdownStyle((prev) => {
        const top = `${rect.bottom + 4}px`;
        const left = `${rect.left}px`;
        const width = `${rect.width}px`;
        
        if (
          prev.top === top &&
          prev.left === left &&
          prev.width === width
        ) {
          return prev;
        }
        
        return {
          position: 'fixed',
          top,
          left,
          width,
          zIndex: 9999,
        };
      });
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    
    updateDropdownPosition();
    window.addEventListener('scroll', updateDropdownPosition, true);
    window.addEventListener('resize', updateDropdownPosition);
    
    return () => {
      window.removeEventListener('scroll', updateDropdownPosition, true);
      window.removeEventListener('resize', updateDropdownPosition);
    };
  }, [isOpen, updateDropdownPosition]);

  // Close dropdown on click outside
  useEffect(() => {
    if (typeof window === 'undefined') return;

    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        // Also check if they clicked inside the portal
        const portal = document.getElementById('smart-search-listbox');
        if (portal && portal.contains(e.target as Node)) {
          return;
        }
        setIsOpen(false);
        setActiveIndex(-1);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Update results when query changes
  useEffect(() => {
    if (query.trim()) {
      setResults(searchCities(query));
    } else {
      setResults(getDefaultCities().slice(0, 8));
    }
    setActiveIndex(-1);
  }, [query]);

  const handleSelect = useCallback(
    (city: CityData) => {
      onSelect(city);
      setQuery('');
      setIsOpen(false);
      setActiveIndex(-1);
      inputRef.current?.blur();
    },
    [onSelect],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (!isOpen) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          setIsOpen(true);
          e.preventDefault();
        }
        return;
      }

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setActiveIndex((prev) =>
            prev < results.length - 1 ? prev + 1 : 0,
          );
          break;
        case 'ArrowUp':
          e.preventDefault();
          setActiveIndex((prev) =>
            prev > 0 ? prev - 1 : results.length - 1,
          );
          break;
        case 'Enter':
          e.preventDefault();
          if (activeIndex >= 0 && activeIndex < results.length) {
            handleSelect(results[activeIndex]);
          }
          break;
        case 'Escape':
          e.preventDefault();
          setIsOpen(false);
          setActiveIndex(-1);
          break;
      }
    },
    [isOpen, results, activeIndex, handleSelect],
  );

  // Scroll active item into view
  useEffect(() => {
    if (activeIndex < 0 || !isOpen) return;
    const listbox = document.getElementById('smart-search-listbox');
    const activeEl = listbox?.querySelector(`[data-index="${activeIndex}"]`);
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, isOpen]);

  const activeDescendant =
    activeIndex >= 0 ? `smart-search-option-${activeIndex}` : undefined;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Search icon */}
      <svg
        className="absolute left-3 top-1/2 -translate-y-1/2 text-mute w-4 h-4 pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>

      {/* Input */}
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls="smart-search-listbox"
        aria-activedescendant={activeDescendant}
        aria-autocomplete="list"
        autoFocus={autoFocus}
        placeholder={placeholder}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
        className="w-full bg-canvas border border-hairline rounded-md px-4 py-2.5 pl-10 text-ink placeholder:text-mute focus:outline-none focus:ring-2 focus:ring-link/30 focus:border-link transition-smooth"
      />

      {/* Dropdown via Portal */}
      {isOpen && results.length > 0 && typeof document !== 'undefined' && createPortal(
        <ul
          id="smart-search-listbox"
          role="listbox"
          className="bg-canvas border border-hairline rounded-md shadow-2xl max-h-72 overflow-y-auto"
          style={dropdownStyle}
        >
          {results.map((city, index) => {
            const isActive = index === activeIndex;
            const time = formatTimeShort(city.timezone, false);
            const offset = getUTCOffset(city.timezone);

            return (
              <li
                key={city.id}
                id={`smart-search-option-${index}`}
                role="option"
                aria-selected={isActive}
                data-index={index}
                className={`px-4 py-3 cursor-pointer transition-colors duration-150 ${
                  isActive ? 'bg-canvas-soft-2' : ''
                } ${
                  variant === 'minimal' 
                    ? 'flex flex-col gap-0.5' 
                    : 'grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(160px,2.5fr)_minmax(100px,1.5fr)_auto_auto] gap-x-4 gap-y-1 items-center'
                }`}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(e) => {
                  // Prevent input blur before selection fires
                  e.preventDefault();
                }}
                onClick={() => handleSelect(city)}
              >
                {/* City */}
                <span className={`font-semibold text-ink truncate ${variant === 'default' ? 'md:whitespace-nowrap md:overflow-hidden md:text-ellipsis' : 'text-base'}`}>
                  {city.name}
                </span>
                
                {/* Country */}
                <span className={`text-sm text-mute truncate ${variant === 'default' ? 'row-start-2 col-start-1 md:row-start-1 md:col-start-2' : ''}`}>
                  {city.country}
                </span>
                
                {variant === 'default' && (
                  <>
                    {/* Time */}
                    <span className="text-right text-sm font-mono text-ink font-medium tabular-nums whitespace-nowrap row-start-1 col-start-2 md:row-start-1 md:col-start-3 min-w-[80px]">
                      {time}
                    </span>
                    
                    {/* UTC */}
                    <span className="text-right text-xs font-mono text-mute whitespace-nowrap row-start-2 col-start-2 md:row-start-1 md:col-start-4 min-w-[70px]">
                      {offset}
                    </span>
                  </>
                )}
              </li>
            );
          })}
        </ul>,
        document.body
      )}
    </div>
  );
}
