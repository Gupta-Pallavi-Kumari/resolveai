import React from 'react';
import { TransactionException } from '../types';
import { formatINR } from '../services/aiExplanationEngine';
import { AlertCircle, CheckCircle2, ShieldAlert } from 'lucide-react';

interface EvidenceCardProps {
  exception: TransactionException;
}

export const EvidenceCard: React.FC<EvidenceCardProps> = ({ exception }) => {
  const {
    submittedAmount,
    approvedAmount,
    variance,
    variancePercentage,
    exceptionType,
    evidence,
    policyRule,
  } = exception;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
      {/* Title Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-indigo-600" />
          Why was this flagged?
        </h3>
        <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full font-medium border border-slate-200">
          Rule: {exceptionType}
        </span>
      </div>

      {/* Grid of Key Empirical Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/60">
          <span className="text-xs text-slate-500 block">Submitted Amount</span>
          <span className="text-sm font-bold text-slate-900">{formatINR(submittedAmount)}</span>
        </div>
        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/60">
          <span className="text-xs text-slate-500 block">Approved Amount</span>
          <span className="text-sm font-bold text-slate-900">{formatINR(approvedAmount)}</span>
        </div>
        <div className="p-3 bg-amber-50 rounded-lg border border-amber-200/60">
          <span className="text-xs text-amber-700 font-medium block">Variance Amount</span>
          <span className="text-sm font-bold text-amber-900">
            {variance > 0 ? formatINR(variance) : '₹0'}
          </span>
        </div>

        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/60">
          <span className="text-xs text-slate-500 block">Configured Threshold</span>
          <span className="text-sm font-bold text-slate-900">5.0%</span>
        </div>
        <div className="p-3 bg-red-50 rounded-lg border border-red-200/60 col-span-2">
          <span className="text-xs text-red-700 font-medium block">Actual Variance</span>
          <span className="text-sm font-bold text-red-900">
            {variancePercentage > 0 ? `${variancePercentage.toFixed(2)}%` : '0.0%'}
          </span>
        </div>
      </div>

      {/* Evidence Items Breakdown */}
      {evidence && evidence.length > 0 && (
        <div className="space-y-2 pt-2">
          <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider block">
            Supporting Empirical Evidence
          </span>
          <div className="space-y-2">
            {evidence.map((item) => (
              <div key={item.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-1">
                <div className="flex items-center justify-between font-semibold text-slate-800">
                  <span>{item.label}</span>
                  <span className="text-slate-500 font-mono text-[11px]">{item.ruleViolated}</span>
                </div>
                <p className="text-slate-600 leading-relaxed">{item.explanation}</p>
                <div className="flex items-center gap-4 text-slate-500 pt-1 border-t border-slate-200/60 font-mono text-[11px]">
                  <span>Submitted: <strong className="text-slate-800">{String(item.submittedValue)}</strong></span>
                  <span>Approved: <strong className="text-slate-800">{String(item.approvedValue)}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Explicit Decision Logic Box */}
      <div className="bg-slate-900 text-slate-200 p-4 rounded-lg space-y-2 font-mono text-xs shadow-inner">
        <div className="flex items-center justify-between text-indigo-400 font-semibold uppercase text-[10px] tracking-wider">
          <span>Decision Engine Execution Trace</span>
          <span className="text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Evaluated
          </span>
        </div>
        <div className="text-slate-300 space-y-1 pt-1 border-t border-slate-800">
          <div>
            <span className="text-slate-500">IF </span>
            <span className="text-amber-300">Variance ({variancePercentage.toFixed(2)}%)</span>
            <span className="text-slate-400"> &gt; </span>
            <span className="text-indigo-300">Configured Threshold (5.0%)</span>
          </div>
          <div>
            <span className="text-slate-500">AND </span>
            <span className="text-amber-300">Confidence ({exception.confidence}%)</span>
            <span className="text-slate-400"> vs </span>
            <span className="text-indigo-300">Policy ({policyRule})</span>
          </div>
          <div className="text-emerald-400 font-bold pt-1">
            &rArr; THEREFORE: {exception.status === 'Auto-Resolved' ? 'AUTOMATIC RESOLUTION ELIGIBLE' : 'HUMAN REVIEW REQUIRED'}
          </div>
        </div>
      </div>
    </div>
  );
};
