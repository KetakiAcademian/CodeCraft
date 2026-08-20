import React from 'react';

/**
 * Reusable Skeleton Loader Component
 */
export function Skeleton({ className = '', variant = 'text', count = 1 }) {
  const baseClasses = 'animate-pulse bg-slate-800/60 border border-slate-800/40 rounded-lg';

  const variants = {
    text: 'h-4 w-full',
    title: 'h-6 w-3/4',
    avatar: 'h-9 w-9 rounded-full',
    card: 'h-32 w-full rounded-2xl',
    button: 'h-9 w-24 rounded-lg',
    tableRow: 'h-12 w-full rounded-lg',
  };

  const skeletonClass = `${baseClasses} ${variants[variant] || ''} ${className}`;

  if (count > 1) {
    return (
      <div className="space-y-2.5 w-full">
        {Array.from({ length: count }).map((_, index) => (
          <div key={index} className={skeletonClass} />
        ))}
      </div>
    );
  }

  return <div className={skeletonClass} />;
}
