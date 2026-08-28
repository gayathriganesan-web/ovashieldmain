import React from 'react';
import { RiskCategory } from '../../types';
import { ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';

interface RiskBadgeProps {
  category: RiskCategory | 'Pending' | string;
  score?: number;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({
  category,
  score,
  size = 'md',
  showIcon = true,
}) => {
  let badgeStyle = 'bg-slate-100 text-slate-700 border-slate-200';
  let Icon = ShieldCheck;

  if (category === 'High') {
    badgeStyle = 'bg-rose-50 text-rose-700 border-rose-200';
    Icon = ShieldAlert;
  } else if (category === 'Moderate') {
    badgeStyle = 'bg-amber-50 text-amber-700 border-amber-200';
    Icon = AlertTriangle;
  } else if (category === 'Low') {
    badgeStyle = 'bg-emerald-50 text-emerald-700 border-emerald-200';
    Icon = ShieldCheck;
  }

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs font-medium gap-1',
    md: 'px-3 py-1 text-xs font-semibold gap-1.5',
    lg: 'px-4 py-1.5 text-sm font-semibold gap-2',
  };

  const iconSizes = {
    sm: 12,
    md: 14,
    lg: 16,
  };

  return (
    <span
      id={`risk-badge-${category.toLowerCase()}`}
      className={`inline-flex items-center rounded-full border ${badgeStyle} ${sizeClasses[size]} whitespace-nowrap transition-colors`}
    >
      {showIcon && <Icon size={iconSizes[size]} className="shrink-0" />}
      <span>{category} {category !== 'Pending' ? 'Risk' : ''}</span>
      {score !== undefined && score !== null && (
        <span className="opacity-80 font-mono text-[11px] ml-0.5">({score}/100)</span>
      )}
    </span>
  );
};
