import React, { useState } from 'react';
import { TransactionException } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { ConfidenceBadge } from '../components/ConfidenceBadge';
import { formatINR } from '../services/aiExplanationEngine';
import { History as HistoryIcon, Search, Filter, CheckCircle2, User, Zap, ShieldAlert } from 'lucide-react';

interface HistoryProps {
  transactions: TransactionException[];
  onSelectException: (id: string) => void;
}

export const History: React.FC<HistoryProps> = ({ transactions, onSelectException }) => {
  const [methodFilter, setMethodFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Filter only resolved / completed transactions
  const historyItems = transactions.filter((t) => {
    const isCompleted =
      t.status === 'Resolved' ||
      t.status === 'Auto-Resolved' ||
      t.status === 'Escalated' ||
      t.status === 'Rejected';

    if (!isCompleted) return false;

    const matchesSearch =
      !searchQuery ||
      t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.transactionId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.vendor.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesMethod =
      methodFilter === 'All' ||
      (methodFilter === 'Auto-Resolved' && t.status === 'Auto-Resolved') ||
      (methodFilter === 'Human Approved' && t.resolutionMethod === 'Human Approved') ||
      (methodFilter === 'Escalated' && t.status === 'Escalated');

    return matchesSearch && matchesMethod;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Control Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <HistoryIcon className="w-5 h-5 text-indigo-600" />
          <div>
            <h2 className="text-sm font-bold text-slate-900">Resolution History & Settlement Logs</h2>
            <p className="text-xs text-slate-500">Historical archive of settled transaction exceptions</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Method Filter */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-medium">
            <button
              onClick={() => setMethodFilter('All')}
              className={`px-3 py-1 rounded-md transition-colors ${
                methodFilter === 'All' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({transactions.filter(t => t.status !== 'Needs Review').length})
            </button>
            <button
              onClick={() => setMethodFilter('Auto-Resolved')}
              className={`px-3 py-1 rounded-md transition-colors ${
                methodFilter === 'Auto-Resolved' ? 'bg-white text-emerald-800 shadow-2xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              AI Auto-resolved
            </button>
            <button
              onClick={() => setMethodFilter('Human Approved')}
              className={`px-3 py-1 rounded-md transition-colors ${
                methodFilter === 'Human Approved' ? 'bg-white text-indigo-800 shadow-2xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Human Approved
            </button>
            <button
              onClick={() => setMethodFilter('Escalated')}
              className={`px-3 py-1 rounded-md transition-colors ${
                methodFilter === 'Escalated' ? 'bg-white text-purple-800 shadow-2xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Escalated
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-48">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search history..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
            />
          </div>
        </div>
      </div>

      {/* History Data Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {historyItems.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4">Transaction</th>
                  <th className="py-3 px-4">Exception ID</th>
                  <th className="py-3 px-4">Vendor & Amount</th>
                  <th className="py-3 px-4">Resolution Method</th>
                  <th className="py-3 px-4">Resolved By</th>
                  <th className="py-3 px-4">Confidence</th>
                  <th className="py-3 px-4">Resolved At</th>
                  <th className="py-3 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {historyItems.map((t) => (
                  <tr
                    key={t.id}
                    onClick={() => onSelectException(t.id)}
                    className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono font-semibold text-slate-700">{t.transactionId}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-indigo-600">{t.id}</td>
                    <td className="py-3.5 px-4">
                      <div>
                        <div className="font-semibold text-slate-900">{t.vendor}</div>
                        <div className="text-[11px] text-slate-500">{formatINR(t.submittedAmount)}</div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                        {t.status === 'Auto-Resolved' ? (
                          <Zap className="w-3.5 h-3.5 text-indigo-600" />
                        ) : (
                          <User className="w-3.5 h-3.5 text-slate-400" />
                        )}
                        <span>{t.resolvedBy || 'System AI'}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <ConfidenceBadge score={t.confidence} showBar={false} />
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px]">
                      {t.resolvedAt || t.detectedAt}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectException(t.id);
                        }}
                        className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded transition-colors"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-slate-500 text-xs">
            No completed resolution history items match your search.
          </div>
        )}
      </div>
    </div>
  );
};
