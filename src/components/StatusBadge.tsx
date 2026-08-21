import React from 'react';
import { ExceptionStatus } from '../types';

interface StatusBadgeProps {
  status: ExceptionStatus;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  let styleClass = 'bg-slate-100 text-slate-700 border-slate-200';
  let indicator = '●';

  switch (status) {
    case 'Needs Review':
      styleClass = 'bg-amber-50 text-amber-800 border-amber-300 font-medium';
      indicator = '●';
      break;
    case 'Auto-Resolved':
      styleClass = 'bg-emerald-50 text-emerald-800 border-emerald-300 font-medium';
      indicator = '✓';
      break;
    case 'Resolved':
      styleClass = 'bg-blue-50 text-blue-800 border-blue-300 font-medium';
      indicator = '✓';
      break;
    case 'Escalated':
      styleClass = 'bg-purple-50 text-purple-800 border-purple-300 font-medium';
      indicator = '▲';
      break;
    case 'Rejected':
      styleClass = 'bg-red-50 text-red-800 border-red-300 font-medium';
      indicator = '✕';
      break;
  }

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs border ${styleClass}`}>
      <span className="text-[10px]">{indicator}</span>
      {status}
    </span>
  );
};
