import React from 'react';

interface ConfidenceBadgeProps {
  score: number; // 0 - 100
  showBar?: boolean;
}

export const ConfidenceBadge: React.FC<ConfidenceBadgeProps> = ({ score, showBar = true }) => {
  let colorClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  let barColor = 'bg-emerald-500';

  if (score < 70) {
    colorClass = 'bg-purple-50 text-purple-700 border-purple-200';
    barColor = 'bg-purple-500';
  } else if (score < 90) {
    colorClass = 'bg-amber-50 text-amber-700 border-amber-200';
    barColor = 'bg-amber-500';
  }

  return (
    <div className="inline-flex items-center gap-2">
      <div className={`px-2 py-0.5 text-xs font-semibold rounded-md border ${colorClass} flex items-center gap-1.5`}>
        {score}%
      </div>
      {showBar && (
        <div className="w-12 bg-slate-100 rounded-full h-1.5 overflow-hidden border border-slate-200">
          <div
            className={`h-full rounded-full ${barColor} transition-all duration-300`}
            style={{ width: `${score}%` }}
          />
        </div>
      )}
    </div>
  );
};
