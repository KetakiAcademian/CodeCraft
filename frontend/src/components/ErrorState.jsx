import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export function ErrorState({
  icon: Icon = AlertCircle,
  title = 'Something went wrong',
  message = 'An unexpected error occurred while loading data.',
  onRetry,
  retryText = 'Try Again',
  className = '',
}) {
  return (
    <div className={`p-6 rounded-xl border border-rose-500/20 bg-rose-950/10 text-slate-200 flex flex-col sm:flex-row items-center sm:items-start gap-4 ${className}`}>
      <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 text-rose-400 rounded-lg shrink-0">
        <Icon className="w-6 h-6" />
      </div>

      <div className="flex-1 text-center sm:text-left space-y-1">
        <h4 className="text-sm font-semibold text-rose-200">{title}</h4>
        <p className="text-xs text-rose-300/80">{message}</p>
      </div>

      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          icon={RefreshCw}
          onClick={onRetry}
          className="border-rose-500/40 text-rose-300 hover:bg-rose-950/40 hover:text-rose-200 shrink-0"
        >
          {retryText}
        </Button>
      )}
    </div>
  );
}
