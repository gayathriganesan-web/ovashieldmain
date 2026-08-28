import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingState: React.FC<{ message?: string }> = ({ message = 'Loading health records...' }) => {
  return (
    <div id="loading-state-container" className="flex flex-col items-center justify-center p-12 space-y-3 min-h-[220px]">
      <Loader2 size={32} className="animate-spin text-emerald-600" />
      <p className="text-sm font-medium text-slate-600 animate-pulse">{message}</p>
    </div>
  );
};
