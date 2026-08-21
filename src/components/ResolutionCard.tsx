import React from 'react';
import { TransactionException } from '../types';
import { ConfidenceBadge } from './ConfidenceBadge';
import { Sparkles, CheckCircle, XCircle, ArrowUpRight } from 'lucide-react';

interface ResolutionCardProps {
  exception: TransactionException;
  onAccept: () => void;
  onReject: () => void;
  onEscalate: () => void;
}

export const ResolutionCard: React.FC<ResolutionCardProps> = ({
  exception,
  onAccept,
  onReject,
  onEscalate,
}) => {
  const isResolved = exception.status === 'Resolved' || exception.status === 'Auto-Resolved' || exception.status === 'Rejected';

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
      {/* Title Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">AI Recommended Resolution</h3>
        </div>
        <ConfidenceBadge score={exception.confidence} />
      </div>

      {/* Recommendation Details */}
      <div className="bg-indigo-50/70 border border-indigo-100 p-4 rounded-lg space-y-2">
        <span className="text-[11px] font-bold text-indigo-900 uppercase tracking-wider block">
          Action Proposal
        </span>
        <p className="text-sm font-bold text-indigo-950">
          {exception.recommendedAction}
        </p>
        <p className="text-xs text-indigo-800/90 leading-relaxed">
          <strong className="font-semibold">Reason:</strong> {exception.recommendedReason}
        </p>
      </div>

      {/* Action Buttons */}
      {!isResolved ? (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            onClick={onAccept}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-2xs flex items-center justify-center gap-1.5 transition-colors"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Accept Recommendation</span>
          </button>

          <button
            onClick={onReject}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1"
          >
            <XCircle className="w-4 h-4 text-red-500" />
            <span>Reject</span>
          </button>

          <button
            onClick={onEscalate}
            className="px-3.5 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1"
          >
            <ArrowUpRight className="w-4 h-4 text-purple-600" />
            <span>Escalate</span>
          </button>
        </div>
      ) : (
        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-600 flex items-center justify-between font-medium">
          <span>Status: <strong className="text-slate-900">{exception.status}</strong></span>
          <span>Method: {exception.resolutionMethod || 'Manual Action'}</span>
        </div>
      )}
    </div>
  );
};
