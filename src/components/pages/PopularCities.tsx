import { useState, useRef, useCallback } from 'react';
import type { CityData } from '../../data/cities';
import { isDaytime, getUTCOffset } from '../../data/cities';
import LiveTime from '../clock/LiveTime';
import SmartSearch from '../search/SmartSearch';
import { useQuickCities } from '../../hooks/useQuickCities';

interface PopularCitiesProps {
  is24Hour: boolean;
  onCityClick: (city: CityData) => void;
}

export default function PopularCities({ is24Hour, onCityClick }: PopularCitiesProps) {
  const maxCities = 12;
  const { cities, addCity, removeCity, reorderCities, resetCities } = useQuickCities(maxCities);
  
  const [isAdding, setIsAdding] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Drag handlers
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    // Needed for Firefox
    e.dataTransfer.setData('text/plain', index.toString());
    e.dataTransfer.effectAllowed = 'move';
    
    // Create a custom drag image to avoid default translucent drag ghost
    // Wait for the next tick to add a dragging class for styling without affecting the drag image
    setTimeout(() => {
       // visual feedback can be applied here
    }, 0);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault(); // Necessary to allow dropping
    if (draggedIndex === null) return;
    
    e.dataTransfer.dropEffect = 'move';
    
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== index) {
      reorderCities(draggedIndex, index);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  return (
    <section className="container-page py-16 md:py-24" aria-label="Popular Cities">
      <div className="flex items-center gap-4 mb-8">
        <span className="text-sm font-semibold text-ink tracking-wide">Popular Cities</span>
        <div className="flex-1 h-px bg-hairline" />
        
        {/* Controls */}
        <div className="flex items-center gap-2">
          {cities.length === 0 && (
            <button
              onClick={resetCities}
              className="text-xs font-medium text-mute hover:text-ink transition-colors px-2 py-1 rounded hover:bg-canvas-soft-2"
              aria-label="Reset to default cities"
            >
              Reset
            </button>
          )}
          <button
            onClick={() => cities.length < maxCities && setIsAdding(!isAdding)}
            onMouseDown={(e) => e.preventDefault()}
            disabled={cities.length >= maxCities}
            className="flex items-center justify-center w-6 h-6 rounded-full border border-hairline text-mute hover:text-ink hover:border-link/30 hover:bg-canvas-soft transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Add city"
            aria-expanded={isAdding}
            title={cities.length >= maxCities ? "Maximum cities reached" : "Add city"}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {isAdding ? (
                <path d="M18 6L6 18M6 6l12 12" />
              ) : (
                <path d="M12 5v14M5 12h14" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Add City Inline Search */}
      {isAdding && (
        <div className="relative z-[100] mb-6 max-w-sm animate-[fade-in_0.2s_ease-out]">
          <SmartSearch 
            autoFocus
            placeholder="Search city to add..." 
            onSelect={(city) => {
              addCity(city);
              setIsAdding(false);
            }} 
          />
        </div>
      )}

      {cities.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 px-4 rounded-xl border border-dashed border-hairline-strong bg-canvas-soft-2/50 text-center">
          <p className="text-body mb-2">No popular cities added.</p>
          <button 
            onClick={resetCities}
            className="text-link text-sm font-medium hover:underline"
          >
            Restore defaults
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {cities.map((city, idx) => {
            const isDragged = draggedIndex === idx;
            const isDragOver = dragOverIndex === idx;
            
            // Calculate translation for smooth reordering animation
            let transform = 'translate3d(0, 0, 0)';
            if (draggedIndex !== null && dragOverIndex !== null && !isDragged) {
              if (draggedIndex < idx && dragOverIndex >= idx) {
                // Moving down, shift others left/up
                transform = 'translate3d(-10px, 0, 0)';
              } else if (draggedIndex > idx && dragOverIndex <= idx) {
                // Moving up, shift others right/down
                transform = 'translate3d(10px, 0, 0)';
              }
            }

            return (
              <div
                key={city.id}
                draggable
                onDragStart={(e) => handleDragStart(e, idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDrop={(e) => handleDrop(e, idx)}
                onDragEnd={handleDragEnd}
                className={`relative group flex flex-col rounded-xl bg-canvas border transition-all duration-300 min-w-0 cursor-grab active:cursor-grabbing ${
                  isDragged 
                    ? 'opacity-50 scale-95 border-link/50 shadow-sm' 
                    : 'border-hairline shadow-sm hover:shadow-md hover:scale-[1.02] hover:-translate-y-0.5 hover:border-link/30'
                }`}
                style={{ 
                  animation: `fade-in 0.4s ease-out forwards ${idx * 0.05}s`, 
                  transform: !isDragged ? transform : undefined,
                  transition: 'transform 0.2s cubic-bezier(0.2, 0, 0, 1), opacity 0.2s, box-shadow 0.2s, border-color 0.2s'
                }}
              >
                {/* Remove button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeCity(city.id);
                  }}
                  className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-canvas border border-hairline text-mute shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:text-error hover:border-error flex items-center justify-center z-10"
                  aria-label={`Remove ${city.name}`}
                  title="Remove"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>

                {/* Card Content - acts as a clickable surface for selection */}
                <div 
                  onClick={() => onCityClick(city)}
                  className="p-4 flex flex-col h-full w-full outline-none"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && onCityClick(city)}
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
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
