import React from 'react';
import { TransactionException, PolicySettings, AuditLog } from '../types';
import { EvidenceCard } from '../components/EvidenceCard';
import { AIChat } from '../components/AIChat';
import { ResolutionCard } from '../components/ResolutionCard';
import { AuditTimeline } from '../components/AuditTimeline';
import { StatusBadge } from '../components/StatusBadge';
import { RiskBadge } from '../components/RiskBadge';
import { ConfidenceBadge } from '../components/ConfidenceBadge';
import { formatINR } from '../services/aiExplanationEngine';
import { X, ArrowLeft, Building2, Tag, Percent, AlertTriangle, ShieldCheck } from 'lucide-react';

interface ExceptionDetailProps {
  exception: TransactionException;
  settings: PolicySettings;
  auditLogs: AuditLog[];
  onClose: () => void;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
  onEscalate: (id: string) => void;
}

export const ExceptionDetail: React.FC<ExceptionDetailProps> = ({
  exception,
  settings,
  auditLogs,
  onClose,
  onAccept,
  onReject,
  onEscalate,
}) => {
  const exceptionLogs = auditLogs.filter((l) => l.exceptionId === exception.id);

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex justify-end animate-fadeIn">
      <div className="w-full max-w-5xl bg-slate-50 h-full shadow-2xl flex flex-col overflow-hidden border-l border-slate-200">
        {/* Top Sticky Drawer Header */}
        <div className="bg-white border-b border-slate-200 p-5 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 font-mono">
                  Exception {exception.id}
                </h2>
                <span className="text-xs text-slate-400 font-mono">({exception.transactionId})</span>
                <StatusBadge status={exception.status} />
              </div>
              <p className="text-xs text-slate-500">
                Department: {exception.department || 'Operations'} • Detected: {exception.detectedAt}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          {/* Top Key Metrics Banner */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Vendor</span>
              <span className="text-sm font-bold text-slate-900 truncate block" title={exception.vendor}>
                {exception.vendor}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Submitted Amount</span>
              <span className="text-sm font-bold text-slate-900">{formatINR(exception.submittedAmount)}</span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Approved Amount</span>
              <span className="text-sm font-bold text-slate-900">{formatINR(exception.approvedAmount)}</span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Variance</span>
              <span className="text-sm font-bold text-amber-600">
                {formatINR(exception.variance)} ({exception.variancePercentage.toFixed(2)}%)
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Risk Level</span>
              <div className="mt-0.5"><RiskBadge level={exception.riskLevel} /></div>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">AI Confidence</span>
              <div className="mt-0.5"><ConfidenceBadge score={exception.confidence} /></div>
            </div>
          </div>

          {/* Grid Layout: Left Column (Evidence & AI Assistant) | Right Column (Recommendation & Audit) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-6">
              {/* Evidence Section */}
              <EvidenceCard exception={exception} />

              {/* AI Chat Assistant Panel */}
              <AIChat exception={exception} settings={settings} />
            </div>

            <div className="space-y-6">
              {/* Recommendation Card */}
              <ResolutionCard
                exception={exception}
                onAccept={() => onAccept(exception.id)}
                onReject={() => onReject(exception.id)}
                onEscalate={() => onEscalate(exception.id)}
              />

              {/* Audit Trail Timeline */}
              <AuditTimeline logs={exceptionLogs} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
