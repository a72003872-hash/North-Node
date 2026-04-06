import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Moon, Sun } from 'lucide-react';
import type { NorthNodeResult } from '@workspace/api-client-react';
import { cn } from '@/lib/utils';

interface CosmicResultCardProps {
  result: NorthNodeResult;
}

interface CosmicResultCardPropsExtended extends CosmicResultCardProps {
  onCalculateAgain: () => void;
}

export function CosmicResultCard({ result, onCalculateAgain }: CosmicResultCardPropsExtended) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.6, type: "spring", bounce: 0.4 }}
      className="w-full"
    >
      <div className="glass-panel rounded-3xl overflow-hidden relative group">
        {/* Glow effect */}
        <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-indigo-600 opacity-20 blur-xl group-hover:opacity-30 transition-opacity duration-700" />
        
        <div className="relative p-6 sm:p-8 md:p-10 z-10 flex flex-col items-center">
          
          <div className="inline-flex items-center justify-center p-2 bg-purple-500/10 rounded-full mb-6 text-purple-300 ring-1 ring-purple-500/20">
            <Sparkles size={20} className="mr-2" />
            <span className="text-sm font-medium tracking-widest uppercase font-display">
              Destiny Unveiled
            </span>
          </div>

          <h2 className="text-3xl md:text-4xl font-display font-bold text-center text-white mb-2">
            {result.name}'s Nodes
          </h2>
          
          <p className="text-purple-200/60 text-sm mb-10 tracking-widest uppercase">
            {result.nodeType === 'mean' ? 'Mean Node' : 'True Node'} Calculation
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full mb-8">
            {/* North Node Card */}
            <motion.div 
              whileHover={{ y: -5 }}
              className="bg-black/30 border border-purple-500/20 rounded-2xl p-6 flex flex-col items-center relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4 opacity-5">
                <Sun size={120} />
              </div>
              <h3 className="font-display text-lg text-purple-200 mb-2 z-10">North Node</h3>
              <p className="text-xs text-purple-300/50 uppercase tracking-widest mb-4 z-10">Karmic Destiny</p>
              
              <div className="text-6xl mb-4 text-purple-400 drop-shadow-[0_0_15px_rgba(168,85,247,0.5)] z-10">
                {result.northNodeSign}
              </div>
              
              <div className="text-2xl font-semibold text-white mb-1 z-10 font-display text-center">
                {result.northNodeFormatted}
              </div>
              <div className="text-sm text-purple-200/50 z-10">
                Long: {result.northNodeLongitude.toFixed(4)}°
              </div>
            </motion.div>

            {/* South Node Card */}
            <motion.div 
              whileHover={{ y: -5 }}
              className="bg-black/30 border border-indigo-500/20 rounded-2xl p-6 flex flex-col items-center relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4 opacity-5">
                <Moon size={120} />
              </div>
              <h3 className="font-display text-lg text-indigo-200 mb-2 z-10">South Node</h3>
              <p className="text-xs text-indigo-300/50 uppercase tracking-widest mb-4 z-10">Past Life Karma</p>
              
              <div className="text-6xl mb-4 text-indigo-400 drop-shadow-[0_0_15px_rgba(99,102,241,0.5)] z-10">
                {result.southNodeSign}
              </div>
              
              <div className="text-2xl font-semibold text-white mb-1 z-10 font-display text-center">
                {result.southNodeFormatted}
              </div>
              <div className="text-sm text-indigo-200/50 z-10">
                Long: {result.southNodeLongitude.toFixed(4)}°
              </div>
            </motion.div>
          </div>

          <motion.button
            onClick={onCalculateAgain}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.5 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="mt-2 w-full relative group rounded-xl p-[1px] cursor-pointer select-none"
          >
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-500 to-fuchsia-600 rounded-xl opacity-60 group-hover:opacity-100 transition-opacity duration-300 blur-sm group-hover:blur-md" />
            <div className="relative bg-black/60 backdrop-blur-md px-6 py-3.5 rounded-xl border border-white/10 flex items-center justify-center gap-2 transition-all duration-300 group-hover:bg-black/30 group-hover:shadow-[0_0_20px_rgba(139,92,246,0.3)]">
              <span className="text-white font-semibold tracking-widest uppercase text-sm transition-colors duration-200 group-hover:text-purple-200">Calculate Again</span>
            </div>
          </motion.button>

        </div>
      </div>
    </motion.div>
  );
}
