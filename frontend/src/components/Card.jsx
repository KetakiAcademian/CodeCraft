import React from 'react';

export function Card({
  children,
  className = '',
  variant = 'default',
  onClick,
  ...props
}) {
  const isInteractive = variant === 'interactive' || Boolean(onClick);

  return (
    <div
      onClick={onClick}
      className={`
        bg-slate-900/60 border border-slate-800/80 rounded-xl backdrop-blur-sm shadow-sm
        ${isInteractive ? 'hover:border-slate-700 hover:bg-slate-900/90 hover:shadow-md cursor-pointer transition-all duration-150' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }) {
  return (
    <div className={`px-6 py-4 border-b border-slate-800/60 flex items-center justify-between ${className}`}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className = '', as: Component = 'h3' }) {
  return (
    <Component className={`text-base font-semibold text-slate-100 ${className}`}>
      {children}
    </Component>
  );
}

export function CardDescription({ children, className = '' }) {
  return (
    <p className={`text-xs text-slate-400 mt-0.5 ${className}`}>
      {children}
    </p>
  );
}

export function CardBody({ children, className = '' }) {
  return (
    <div className={`p-6 ${className}`}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = '' }) {
  return (
    <div className={`px-6 py-3.5 bg-slate-950/40 border-t border-slate-800/60 rounded-b-xl flex items-center justify-between ${className}`}>
      {children}
    </div>
  );
}
