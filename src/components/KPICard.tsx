import React from 'react';
import { LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: string;
  trendType?: 'up' | 'down' | 'neutral';
  icon: LucideIcon;
  accentColor?: 'indigo' | 'amber' | 'emerald' | 'purple' | 'slate';
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  subtitle,
  trend,
  trendType = 'neutral',
  icon: Icon,
  accentColor = 'indigo',
}) => {
  const getAccentStyles = () => {
    switch (accentColor) {
      case 'emerald':
        return {
          iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-200',
          badge: 'text-emerald-700 bg-emerald-50',
        };
      case 'amber':
        return {
          iconBg: 'bg-amber-50 text-amber-600 border-amber-200',
          badge: 'text-amber-700 bg-amber-50',
        };
      case 'purple':
        return {
          iconBg: 'bg-purple-50 text-purple-600 border-purple-200',
          badge: 'text-purple-700 bg-purple-50',
        };
      case 'slate':
        return {
          iconBg: 'bg-slate-100 text-slate-600 border-slate-200',
          badge: 'text-slate-700 bg-slate-100',
        };
      case 'indigo':
      default:
        return {
          iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-200',
          badge: 'text-indigo-700 bg-indigo-50',
        };
    }
  };

  const style = getAccentStyles();

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</span>
        <div className={`p-2 rounded-lg border ${style.iconBg}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        <span className="text-2xl font-bold text-slate-900 tracking-tight">{value}</span>
        {trend && (
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${style.badge}`}>
            {trend}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="text-xs text-slate-500 mt-1 font-normal">{subtitle}</p>
      )}
    </div>
  );
};
