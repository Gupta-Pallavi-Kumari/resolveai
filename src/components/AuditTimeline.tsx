import React from 'react';
import { AuditLog } from '../types';
import { Clock, ShieldCheck, UserCheck, AlertCircle } from 'lucide-react';

interface AuditTimelineProps {
  logs: AuditLog[];
}

export const AuditTimeline: React.FC<AuditTimelineProps> = ({ logs }) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Clock className="w-4 h-4 text-indigo-600" />
          Audit Trail & Traceability
        </h3>
        <span className="text-xs text-slate-500 font-mono">{logs.length} Events</span>
      </div>

      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
        {logs.map((log) => {
          let iconBg = 'bg-slate-100 text-slate-600 border-slate-300';
          if (log.action.includes('Detected')) iconBg = 'bg-amber-100 text-amber-700 border-amber-300';
          if (log.action.includes('AI') || log.action.includes('Analyzed')) iconBg = 'bg-indigo-100 text-indigo-700 border-indigo-300';
          if (log.action.includes('Resolved') || log.action.includes('Accepted')) iconBg = 'bg-emerald-100 text-emerald-700 border-emerald-300';
          if (log.action.includes('Escalated')) iconBg = 'bg-purple-100 text-purple-700 border-purple-300';

          return (
            <div key={log.id} className="relative group">
              {/* Timeline Bullet */}
              <div
                className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full border flex items-center justify-center text-[10px] ${iconBg}`}
              >
                ✓
              </div>

              {/* Event Content */}
              <div className="bg-slate-50/70 p-3 rounded-lg border border-slate-200/70 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">{log.action}</span>
                  <span className="text-[10px] text-slate-400 font-mono">{log.timestamp}</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Actor: <strong className="text-slate-700 font-semibold">{log.actor}</strong></span>
                </div>
                <p className="text-xs text-slate-600 pt-1 border-t border-slate-200/40">
                  {log.details}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
