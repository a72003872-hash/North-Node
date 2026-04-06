import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Calendar as CalendarIcon, Clock, Compass, Star } from 'lucide-react';
import { Input } from '@/components/Input';
import { CityAutocomplete } from '@/components/CityAutocomplete';
import { CosmicResultCard } from '@/components/CosmicResultCard';
import { useCalculateNorthNode } from '@workspace/api-client-react';
import type { NorthNodeRequest, NorthNodeResult } from '@workspace/api-client-react';
import { cn } from '@/lib/utils';

export function Home() {
  const [formData, setFormData] = useState({
    name: '',
    birthDate: '',
    birthTime: '',
    timezone: '',
    nodeType: 'mean' as 'mean' | 'true',
  });
  
  const [location, setLocation] = useState<{ name: string; lat: number; lng: number } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [activeResult, setActiveResult] = useState<NorthNodeResult | null>(null);
  const [cityKey, setCityKey] = useState(0);

  // Simple local cache
  const [cache, setCache] = useState<Record<string, NorthNodeResult>>({});

  const formRef = useRef<HTMLDivElement>(null);
  const calculateMutation = useCalculateNorthNode();

  // Detect timezone on mount
  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    setFormData(prev => ({ ...prev, timezone: tz }));
  }, []);

  const handleCalculateAgain = () => {
    setFormData(prev => ({ ...prev, name: '', birthDate: '', birthTime: '', nodeType: 'mean' }));
    setLocation(null);
    setErrors({});
    setActiveResult(null);
    setCityKey(k => k + 1);
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.birthDate) newErrors.birthDate = 'Birth date is required';
    if (!formData.birthTime) newErrors.birthTime = 'Birth time is required';
    if (!location) newErrors.location = 'Birth city is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm() || !location) return;

    const payload: NorthNodeRequest = {
      name: formData.name,
      birthDate: formData.birthDate,
      birthTime: formData.birthTime,
      timezone: formData.timezone,
      nodeType: formData.nodeType,
      latitude: location.lat,
      longitude: location.lng,
    };

    // Cache key based on input
    const cacheKey = JSON.stringify(payload);
    
    if (cache[cacheKey]) {
      setActiveResult(null); // Force re-render animation
      setTimeout(() => setActiveResult(cache[cacheKey]), 50);
      return;
    }

    try {
      const result = await calculateMutation.mutateAsync({ data: payload });
      setCache(prev => ({ ...prev, [cacheKey]: result }));
      setActiveResult(null);
      setTimeout(() => setActiveResult(result), 50);
    } catch (err) {
      console.error("Calculation failed", err);
      // Let the mutation error state handle UI feedback if needed, 
      // or we can set a specific error here.
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) {
      setErrors(prev => ({ ...prev, [e.target.name]: '' }));
    }
  };

  return (
    <div className="relative min-h-screen pb-20">
      {/* Dynamic Background Image */}
      <div 
        className="fixed inset-0 z-[-2] bg-cover bg-center bg-no-repeat opacity-50 mix-blend-screen"
        style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/cosmic-bg.png)` }}
      />
      <div className="fixed inset-0 z-[-1] bg-gradient-to-b from-transparent via-[#050511]/80 to-[#050511] pointer-events-none" />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 md:pt-12">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Form Section */}
          <motion.div
            ref={formRef}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className={cn(
              "lg:col-span-5 transition-all duration-700",
              activeResult ? "lg:col-span-4" : "lg:col-span-8 lg:col-start-3"
            )}
          >
            <div className="glass-panel rounded-3xl p-6 md:p-8 relative overflow-hidden">
              {/* Decorative top border glow */}
              <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-50" />
              
              <form onSubmit={handleCalculate} className="space-y-6">
                
                <Input
                  label="Name"
                  name="name"
                  icon={User}
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  error={errors.name}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <Input
                    label="Birth Date"
                    name="birthDate"
                    type="date"
                    icon={CalendarIcon}
                    value={formData.birthDate}
                    onChange={handleChange}
                    error={errors.birthDate}
                    className="[&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert"
                  />
                  <Input
                    label="Birth Time"
                    name="birthTime"
                    type="time"
                    icon={Clock}
                    value={formData.birthTime}
                    onChange={handleChange}
                    error={errors.birthTime}
                    className="[&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert"
                  />
                </div>

                <div className="space-y-6">
                  <CityAutocomplete
                    key={cityKey}
                    onSelect={setLocation} 
                    error={errors.location}
                  />

                  <Input
                    label="Timezone (Auto-detected)"
                    name="timezone"
                    icon={Compass}
                    value={formData.timezone}
                    readOnly
                    className="bg-black/10 text-white/50 cursor-not-allowed border-white/5"
                  />
                </div>

                <div className="space-y-3 pt-2">
                  <label className="block text-sm font-medium text-purple-200/70 uppercase tracking-wider text-xs">
                    Node Calculation Type
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    {(['mean', 'true'] as const).map((type) => (
                      <label 
                        key={type}
                        className={cn(
                          "relative flex items-center justify-center px-4 py-3 rounded-xl border cursor-pointer transition-all duration-300",
                          formData.nodeType === type 
                            ? "bg-purple-600/20 border-purple-500/50 text-white shadow-[0_0_15px_rgba(168,85,247,0.2)]" 
                            : "bg-black/30 border-white/10 text-white/50 hover:bg-white/5 hover:text-white/80"
                        )}
                      >
                        <input
                          type="radio"
                          name="nodeType"
                          value={type}
                          checked={formData.nodeType === type}
                          onChange={handleChange}
                          className="sr-only"
                        />
                        <span className="font-medium capitalize text-sm flex items-center gap-2">
                          {type === 'true' && <Star size={14} className={formData.nodeType === type ? "text-purple-300" : ""} />}
                          {type} Node
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={calculateMutation.isPending}
                  className="w-full mt-8 relative group rounded-xl p-[1px] cursor-pointer disabled:cursor-not-allowed select-none active:scale-[0.98] transition-transform duration-100"
                >
                  <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-purple-600 via-fuchsia-500 to-indigo-600 rounded-xl opacity-70 group-hover:opacity-100 transition-opacity duration-300 blur-sm group-hover:blur-md" />
                  <div className="relative bg-black/50 backdrop-blur-md px-6 py-4 rounded-xl border border-white/10 flex items-center justify-center gap-2 transition-all duration-300 group-hover:bg-black/30 group-hover:shadow-[0_0_20px_rgba(139,92,246,0.3)]">
                    {calculateMutation.isPending ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span className="text-white font-semibold tracking-wide">Consulting the Stars...</span>
                      </>
                    ) : (
                      <>
                        <Star className="text-purple-300" size={18} />
                        <span className="text-white font-bold tracking-widest uppercase text-sm">Calculate Chart</span>
                      </>
                    )}
                  </div>
                </button>
                
                {calculateMutation.isError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm text-center">
                    The cosmos are clouded. Please try again.
                  </div>
                )}
                
              </form>
            </div>
          </motion.div>

          {/* Results Section */}
          <AnimatePresence mode="wait">
            {activeResult && (
              <motion.div 
                key="result"
                className="lg:col-span-8 flex items-center h-full"
              >
                <CosmicResultCard result={activeResult} onCalculateAgain={handleCalculateAgain} />
              </motion.div>
            )}
          </AnimatePresence>
          
        </div>
      </main>
    </div>
  );
}
