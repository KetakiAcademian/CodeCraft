import React from 'react';
import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'bg-indigo-600 hover:bg-indigo-500 text-white border-transparent shadow-sm shadow-indigo-950/50 focus:ring-indigo-500/50',
  secondary: 'bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-700/80 focus:ring-slate-500/50',
  outline: 'bg-transparent hover:bg-slate-800/60 text-slate-300 hover:text-slate-100 border-slate-700 focus:ring-slate-500/50',
  ghost: 'bg-transparent hover:bg-slate-800/50 text-slate-400 hover:text-slate-200 border-transparent focus:ring-slate-500/50',
  danger: 'bg-rose-600 hover:bg-rose-500 text-white border-transparent shadow-sm focus:ring-rose-500/50',
  success: 'bg-emerald-600 hover:bg-emerald-500 text-white border-transparent shadow-sm focus:ring-emerald-500/50',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs gap-1.5 rounded-lg',
  md: 'px-4 py-2 text-sm gap-2 rounded-lg',
  lg: 'px-5 py-2.5 text-base gap-2.5 rounded-xl',
};

export const Button = React.forwardRef(({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  isLoading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}, ref) => {
  const isButtonDisabled = disabled || isLoading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isButtonDisabled}
      className={`
        inline-flex items-center justify-center font-medium border
        transition-all duration-150 select-none
        focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-offset-slate-950
        disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none
        active:scale-[0.98]
        ${variants[variant] || variants.primary}
        ${sizes[size] || sizes.md}
        ${className}
      `}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0 text-current" />
      ) : (
        Icon && iconPosition === 'left' && <Icon className="w-4 h-4 shrink-0" />
      )}
      
      {children && <span>{children}</span>}

      {!isLoading && Icon && iconPosition === 'right' && (
        <Icon className="w-4 h-4 shrink-0" />
      )}
    </button>
  );
});

Button.displayName = 'Button';
