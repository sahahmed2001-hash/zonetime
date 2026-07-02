import { useState, useEffect, useCallback } from 'react';
import type { CityData } from '../data/cities';
import { getDefaultCities } from '../data/cities';

const STORAGE_KEY = 'timezone_quick_cities';

export function useQuickCities(maxLimit: number = 12) {
  const [cities, setCities] = useState<CityData[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Initialize with defaults
  useEffect(() => {
    setCities(getDefaultCities().slice(0, 6));
    setIsLoaded(true);
  }, []);

  const addCity = useCallback((city: CityData) => {
    setCities(prev => {
      if (prev.length >= maxLimit) return prev;
      if (prev.some(c => c.id === city.id)) return prev;
      return [...prev, city];
    });
  }, [maxLimit]);

  const removeCity = useCallback((cityId: string) => {
    setCities(prev => prev.filter(c => c.id !== cityId));
  }, []);

  const reorderCities = useCallback((startIndex: number, endIndex: number) => {
    setCities(prev => {
      const result = Array.from(prev);
      const [removed] = result.splice(startIndex, 1);
      result.splice(endIndex, 0, removed);
      return result;
    });
  }, []);

  const resetCities = useCallback(() => {
    setCities(getDefaultCities().slice(0, 6));
  }, []);

  return {
    cities,
    addCity,
    removeCity,
    reorderCities,
    resetCities,
    isLoaded
  };
}
