import React from 'react';

const badgeVariants = {
  // Difficulty levels
  easy: 'bg-emerald-950/60 text-emerald-300 border-emerald-500/30',
  medium: 'bg-amber-950/60 text-amber-300 border-amber-500/30',
  hard: 'bg-rose-950/60 text-rose-300 border-rose-500/30',

  // Programming languages
  java: 'bg-orange-950/50 text-orange-300 border-orange-500/30',
  python: 'bg-sky-950/50 text-sky-300 border-sky-500/30',
  javascript: 'bg-yellow-950/50 text-yellow-300 border-yellow-500/30',

  // Status & Notifications
  neutral: 'bg-slate-800/80 text-slate-300 border-slate-700/80',
  info: 'bg-indigo-950/60 text-indigo-300 border-indigo-500/30',
  success: 'bg-emerald-950/60 text-emerald-300 border-emerald-500/30',
  passed: 'bg-emerald-950/60 text-emerald-300 border-emerald-500/30',
  accepted: 'bg-emerald-950/60 text-emerald-300 border-emerald-500/30',
  warning: 'bg-amber-950/60 text-amber-300 border-amber-500/30',
  danger: 'bg-rose-950/60 text-rose-300 border-rose-500/30',
  error: 'bg-rose-950/60 text-rose-300 border-rose-500/30',
  failed: 'bg-rose-950/60 text-rose-300 border-rose-500/30',
  runtime_error: 'bg-rose-950/60 text-rose-300 border-rose-500/30',
  compilation_error: 'bg-rose-950/60 text-rose-300 border-rose-500/30',
  timeout: 'bg-rose-950/60 text-rose-300 border-rose-500/30',
  wrong_answer: 'bg-rose-950/60 text-rose-300 border-rose-500/30',
  server_error: 'bg-rose-950/60 text-rose-300 border-rose-500/30',
};

const badgeSizes = {
  sm: 'px-2 py-0.5 text-[11px] gap-1 rounded-md font-medium',
  md: 'px-2.5 py-1 text-xs gap-1.5 rounded-lg font-semibold',
};

export function Badge({
  children,
  variant = 'neutral',
  size = 'sm',
  icon: Icon,
  className = '',
  ...props
}) {
  const normalizedVariant = (variant || 'neutral').toString().toLowerCase().trim();

  return (
    <span
      className={`
        inline-flex items-center border tracking-wide select-none
        ${badgeVariants[normalizedVariant] || badgeVariants.neutral}
        ${badgeSizes[size] || badgeSizes.sm}
        ${className}
      `}
      {...props}
    >
      {Icon && <Icon className="w-3 h-3 shrink-0" />}
      <span>{children}</span>
    </span>
  );
}
