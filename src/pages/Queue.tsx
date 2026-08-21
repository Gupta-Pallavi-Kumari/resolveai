import React, { useState, useMemo } from 'react';
import { TransactionException, ExceptionStatus, RiskLevel, ExceptionCategory } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { RiskBadge } from '../components/RiskBadge';
import { ConfidenceBadge } from '../components/ConfidenceBadge';
import { formatINR } from '../services/aiExplanationEngine';
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  ChevronDown, 
  Sparkles, 
  RotateCcw,
  ShieldAlert,
  ArrowRight,
  SlidersHorizontal,
  FileQuestion
} from 'lucide-react';

interface QueueProps {
  transactions: TransactionException[];
  onSelectException: (id: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

type SortField = 'id' | 'submittedAmount' | 'confidence' | 'riskLevel' | 'detectedAt';
type SortOrder = 'asc' | 'desc';

export const Queue: React.FC<QueueProps> = ({
  transactions,
  onSelectException,
  searchQuery,
  setSearchQuery,
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [riskFilter, setRiskFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [minConfidence, setMinConfidence] = useState<number>(0);
  const [sortField, setSortField] = useState<SortField>('detectedAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      // 1. Text search
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        t.id.toLowerCase().includes(query) ||
        t.transactionId.toLowerCase().includes(query) ||
        t.vendor.toLowerCase().includes(query) ||
        t.exceptionType.toLowerCase().includes(query);

      // 2. Status filter
      const matchesStatus = statusFilter === 'All' || t.status === statusFilter;

      // 3. Risk filter
      const matchesRisk = riskFilter === 'All' || t.riskLevel === riskFilter;

      // 4. Category filter
      const matchesCategory = categoryFilter === 'All' || t.exceptionType === categoryFilter;

      // 5. Confidence threshold filter
      const matchesConfidence = t.confidence >= minConfidence;

      return matchesSearch && matchesStatus && matchesRisk && matchesCategory && matchesConfidence;
    }).sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];

      if (sortField === 'riskLevel') {
        const riskScore = { High: 3, Medium: 2, Low: 1 };
        valA = riskScore[a.riskLevel];
        valB = riskScore[b.riskLevel];
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [transactions, searchQuery, statusFilter, riskFilter, categoryFilter, minConfidence, sortField, sortOrder]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const resetFilters = () => {
    setStatusFilter('All');
    setRiskFilter('All');
    setCategoryFilter('All');
    setMinConfidence(0);
    setSearchQuery('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Filter Control Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Queue Filters & Controls</h2>
            <span className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full font-semibold border border-indigo-100">
              Showing {filteredTransactions.length} of {transactions.length} Exceptions
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={resetFilters}
              className="text-xs text-slate-600 hover:text-slate-900 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors flex items-center gap-1 font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-2">
          {/* Status Filter */}
          <div>
            <label className="text-[11px] font-semibold text-slate-500 block mb-1 uppercase tracking-wider">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
            >
              <option value="All">All Statuses</option>
              <option value="Needs Review">Needs Review</option>
              <option value="Auto-Resolved">Auto-Resolved</option>
              <option value="Escalated">Escalated</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          {/* Risk Filter */}
          <div>
            <label className="text-[11px] font-semibold text-slate-500 block mb-1 uppercase tracking-wider">
              Risk Level
            </label>
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
            >
              <option value="All">All Risk Levels</option>
              <option value="High">High Risk</option>
              <option value="Medium">Medium Risk</option>
              <option value="Low">Low Risk</option>
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <label className="text-[11px] font-semibold text-slate-500 block mb-1 uppercase tracking-wider">
              Exception Type
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
            >
              <option value="All">All Types</option>
              <option value="Amount Mismatch">Amount Mismatch</option>
              <option value="Duplicate Payment">Duplicate Payment</option>
              <option value="Missing Approval">Missing Approval</option>
              <option value="Vendor Mismatch">Vendor Mismatch</option>
              <option value="Unusual Transaction Amount">Unusual Transaction Amount</option>
              <option value="Policy Violation">Policy Violation</option>
            </select>
          </div>

          {/* Min Confidence Slider */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Min Confidence
              </label>
              <span className="text-xs font-mono font-bold text-indigo-600">{minConfidence}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={minConfidence}
              onChange={(e) => setMinConfidence(Number(e.target.value))}
              className="w-full accent-indigo-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer mt-2"
            />
          </div>
        </div>
      </div>

      {/* Main Exception Queue Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {filteredTransactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4 cursor-pointer hover:bg-slate-100" onClick={() => toggleSort('id')}>
                    <div className="flex items-center gap-1">
                      <span>Exception</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="py-3 px-4">Transaction</th>
                  <th className="py-3 px-4">Vendor</th>
                  <th className="py-3 px-4 cursor-pointer hover:bg-slate-100" onClick={() => toggleSort('submittedAmount')}>
                    <div className="flex items-center gap-1">
                      <span>Amount</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="py-3 px-4 cursor-pointer hover:bg-slate-100" onClick={() => toggleSort('riskLevel')}>
                    <div className="flex items-center gap-1">
                      <span>Risk</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="py-3 px-4 cursor-pointer hover:bg-slate-100" onClick={() => toggleSort('confidence')}>
                    <div className="flex items-center gap-1">
                      <span>Confidence</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 cursor-pointer hover:bg-slate-100" onClick={() => toggleSort('detectedAt')}>
                    <div className="flex items-center gap-1">
                      <span>Detected</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTransactions.map((t) => (
                  <tr
                    key={t.id}
                    onClick={() => onSelectException(t.id)}
                    className="hover:bg-indigo-50/40 cursor-pointer transition-colors group"
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-indigo-600">
                      <div className="flex items-center gap-1.5">
                        <span>{t.id}</span>
                        {t.isAmbiguous && (
                          <span className="w-2 h-2 rounded-full bg-purple-500" title="Ambiguous Vendor Edge Case" />
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">{t.transactionId}</td>
                    <td className="py-3.5 px-4">
                      <div>
                        <div className="font-semibold text-slate-900">{t.vendor}</div>
                        <div className="text-[10px] text-slate-500">{t.exceptionType}</div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">{formatINR(t.submittedAmount)}</td>
                    <td className="py-3.5 px-4">
                      <RiskBadge level={t.riskLevel} />
                    </td>
                    <td className="py-3.5 px-4">
                      <ConfidenceBadge score={t.confidence} />
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px]">
                      {t.detectedAt}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectException(t.id);
                        }}
                        className="px-3.5 py-1.5 bg-indigo-600 group-hover:bg-indigo-700 text-white text-xs font-semibold rounded-md shadow-2xs transition-colors inline-flex items-center gap-1"
                      >
                        <span>Investigate</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* Empty Search & Filter State */
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
              <FileQuestion className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">No Exceptions Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No transactions match your current search query or active filter criteria.
            </p>
            <button
              onClick={resetFilters}
              className="mt-2 px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
