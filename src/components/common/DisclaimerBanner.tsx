import React from 'react';
import { Info, AlertCircle } from 'lucide-react';

interface DisclaimerBannerProps {
  compact?: boolean;
  variant?: 'info' | 'warning' | 'purple';
  className?: string;
}

export const DisclaimerBanner: React.FC<DisclaimerBannerProps> = ({
  compact = false,
  variant = 'info',
  className = '',
}) => {
  const styles = {
    info: 'bg-emerald-50/70 border-emerald-200/80 text-emerald-950',
    warning: 'bg-amber-50/80 border-amber-200 text-amber-950',
    purple: 'bg-purple-50/80 border-purple-200 text-purple-950',
  };

  const iconColors = {
    info: 'text-emerald-700',
    warning: 'text-amber-700',
    purple: 'text-purple-700',
  };

  return (
    <div
      id="medical-disclaimer-banner"
      className={`rounded-xl border p-3.5 sm:p-4 text-xs sm:text-sm flex items-start gap-3 shadow-xs ${styles[variant]} ${className}`}
    >
      <AlertCircle size={18} className={`shrink-0 mt-0.5 ${iconColors[variant]}`} />
      <div className="space-y-0.5 leading-relaxed">
        <span className="font-semibold block">Medical Safety & Educational Notice</span>
        <p className="text-slate-700">
          OvaShield provides deterministic screening estimates, cycle tracking, and educational insights. It does
          <strong className="font-semibold text-slate-900"> not replace professional medical advice, clinical diagnosis, or prescriptions</strong>.
          Always consult a qualified healthcare provider for personal medical decisions.
        </p>
      </div>
    </div>
  );
};
