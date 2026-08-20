import React from 'react';
import { FolderOpen } from 'lucide-react';

export function EmptyState({
  icon: Icon = FolderOpen,
  title = 'No items found',
  description = 'There are no items to display right now.',
  action,
  className = '',
}) {
  return (
    <div className={`p-8 md:p-12 text-center rounded-xl border border-dashed border-slate-800 bg-slate-900/30 flex flex-col items-center justify-center ${className}`}>
      <div className="p-3 bg-slate-800/60 border border-slate-700/60 rounded-xl text-slate-400 mb-3 shadow-inner">
        <Icon className="w-6 h-6" />
      </div>

      <h3 className="text-base font-semibold text-slate-200">{title}</h3>
      {description && <p className="text-xs text-slate-400 max-w-sm mt-1 mb-5">{description}</p>}

      {action && <div>{action}</div>}
    </div>
  );
}
