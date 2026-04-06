import React from 'react';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: LucideIcon;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, icon: Icon, error, ...props }, ref) => {
    return (
      <div className="w-full">
        <label className="block text-sm font-medium text-purple-200/70 mb-1.5 uppercase tracking-wider text-xs">
          {label}
        </label>
        <div className="relative group">
          {Icon && (
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-purple-400 group-focus-within:text-purple-300 transition-colors">
              <Icon size={18} />
            </div>
          )}
          <input
            ref={ref}
            className={cn(
              "w-full bg-black/30 border border-white/10 rounded-xl py-3.5 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all shadow-inner",
              Icon ? "pl-11 pr-4" : "px-4",
              error && "border-red-500/50 focus:ring-red-500/50 focus:border-red-500/50",
              className
            )}
            {...props}
          />
        </div>
        {error && <p className="mt-1.5 text-xs text-red-400 font-medium">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
