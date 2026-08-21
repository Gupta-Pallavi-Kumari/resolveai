import React from 'react';
import { RiskLevel } from '../types';

interface RiskBadgeProps {
  level: RiskLevel;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ level }) => {
  let styleClass = 'bg-slate-100 text-slate-700 border-slate-200';
  let dotColor = 'bg-slate-400';

  if (level === 'High') {
    styleClass = 'bg-red-50 text-red-700 border-red-200 font-semibold';
    dotColor = 'bg-red-500';
  } else if (level === 'Medium') {
    styleClass = 'bg-amber-50 text-amber-700 border-amber-200';
    dotColor = 'bg-amber-500';
  } else if (level === 'Low') {
    styleClass = 'bg-slate-50 text-slate-600 border-slate-200';
    dotColor = 'bg-slate-400';
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs border ${styleClass}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
      {level}
    </span>
  );
};
