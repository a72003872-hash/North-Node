import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface City {
  display_name: string;
  lat: string;
  lon: string;
}

interface CityAutocompleteProps {
  onSelect: (city: { name: string; lat: number; lng: number } | null) => void;
  error?: string;
}

export function CityAutocomplete({ onSelect, error }: CityAutocompleteProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<City[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Debounce and fetch
  useEffect(() => {
    const fetchCities = async () => {
      if (!query || query.length < 3 || selectedCity === query) {
        setResults([]);
        setIsOpen(false);
        return;
      }

      setIsLoading(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            query
          )}&featuretype=city&limit=5`,
          {
            headers: {
              'Accept-Language': 'en-US,en;q=0.9',
            },
          }
        );
        const data = await res.json();
        setResults(data);
        setIsOpen(data.length > 0);
      } catch (err) {
        console.error('Failed to fetch cities', err);
      } finally {
        setIsLoading(false);
      }
    };

    const timer = setTimeout(fetchCities, 300);
    return () => clearTimeout(timer);
  }, [query, selectedCity]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (city: City) => {
    const nameParts = city.display_name.split(',');
    // Extract a cleaner name (usually city + country or state)
    const cleanName = nameParts.length > 2 
      ? `${nameParts[0].trim()}, ${nameParts[nameParts.length - 1].trim()}`
      : city.display_name;
      
    setSelectedCity(cleanName);
    setQuery(cleanName);
    setIsOpen(false);
    onSelect({
      name: cleanName,
      lat: parseFloat(city.lat),
      lng: parseFloat(city.lon),
    });
  };

  const handleClear = () => {
    setQuery('');
    setSelectedCity(null);
    setResults([]);
    onSelect(null);
  };

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <label className="block text-sm font-medium text-purple-200/70 mb-1.5 uppercase tracking-wider text-xs">
        Birth City
      </label>
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-purple-400 group-focus-within:text-purple-300 transition-colors">
          <MapPin size={18} />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (selectedCity) {
              setSelectedCity(null);
              onSelect(null);
            }
          }}
          onFocus={() => {
            if (results.length > 0) setIsOpen(true);
          }}
          placeholder="e.g. Paris, France"
          className={cn(
            "w-full bg-black/30 border border-white/10 rounded-xl py-3.5 pl-11 pr-10 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all shadow-inner",
            error && "border-red-500/50 focus:ring-red-500/50 focus:border-red-500/50"
          )}
        />
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
          {isLoading ? (
            <Loader2 size={16} className="text-purple-400 animate-spin" />
          ) : query ? (
            <button 
              onClick={handleClear}
              className="text-white/40 hover:text-white/80 transition-colors p-1 rounded-full hover:bg-white/5"
            >
              <X size={16} />
            </button>
          ) : null}
        </div>
      </div>
      
      {error && <p className="mt-1.5 text-xs text-red-400 font-medium">{error}</p>}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="absolute z-50 w-full mt-2 bg-[#0c0c1e]/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl overflow-hidden max-h-60 overflow-y-auto"
          >
            {results.length > 0 ? (
              <ul className="py-1">
                {results.map((city, idx) => (
                  <li
                    key={`${city.lat}-${city.lon}-${idx}`}
                    onClick={() => handleSelect(city)}
                    className="px-4 py-3 hover:bg-purple-500/10 cursor-pointer flex items-start gap-3 transition-colors border-b border-white/5 last:border-0"
                  >
                    <Search size={16} className="text-purple-400/50 mt-0.5 shrink-0" />
                    <span className="text-sm text-white/90 leading-tight">
                      {city.display_name}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-4 py-3 text-sm text-white/50 text-center">
                No cosmic coordinates found...
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
