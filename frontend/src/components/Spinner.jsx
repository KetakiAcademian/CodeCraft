import React from 'react';
import { Loader2 } from 'lucide-react';

const spinnerSizes = {
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-8 h-8',
  xl: 'w-12 h-12',
};

const spinnerColors = {
  indigo: 'text-indigo-400',
  blue: 'text-blue-400',
  cyan: 'text-cyan-400',
  emerald: 'text-emerald-400',
  white: 'text-white',
  slate: 'text-slate-400',
};

export function Spinner({
  size = 'md',
  color = 'blue',
  label,
  className = '',
}) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <Loader2 className={`animate-spin ${spinnerSizes[size] || spinnerSizes.md} ${spinnerColors[color] || spinnerColors.blue}`} />
      {label && <span className="text-xs font-medium text-slate-400">{label}</span>}
    </div>
  );
}

export default Spinner;
