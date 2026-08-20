import React from 'react';

const containerWidths = {
  narrow: 'max-w-4xl',
  default: 'max-w-6xl',
  wide: 'max-w-7xl',
  full: 'max-w-full',
};

export function PageContainer({
  children,
  size = 'default',
  className = '',
}) {
  return (
    <div className={`mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 md:py-8 ${containerWidths[size] || containerWidths.default} ${className}`}>
      {children}
    </div>
  );
}
