import React from 'react';
import { TransactionException } from '../types';
import { KPICard } from '../components/KPICard';
import { StatusBadge } from '../components/StatusBadge';
import { RiskBadge } from '../components/RiskBadge';
import { ConfidenceBadge } from '../components/ConfidenceBadge';
import { formatINR } from '../services/aiExplanationEngine';
import { 
  FileText, 
  AlertCircle, 
  CheckCircle2, 
  Zap, 
  Clock, 
  ArrowRight,
  Sparkles,
  TrendingUp,
  ShieldAlert
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';

interface OverviewProps {
  transactions: TransactionException[];
  onSelectException: (id: string) => void;
  onNavigateToQueue: () => void;
}

const DAILY_EXCEPTION_DATA = [
  { day: 'Mon', exceptions: 14, autoResolved: 10 },
  { day: 'Tue', exceptions: 22, autoResolved: 16 },
  { day: 'Wed', exceptions: 18, autoResolved: 12 },
  { day: 'Thu', exceptions: 29, autoResolved: 21 },
  { day: 'Fri', exceptions: 24, autoResolved: 17 },
  { day: 'Sat', exceptions: 9, autoResolved: 8 },
  { day: 'Sun', exceptions: 12, autoResolved: 10 },
];

export const Overview: React.FC<OverviewProps> = ({
  transactions,
  onSelectException,
  onNavigateToQueue,
}) => {
  const openExceptions = transactions.filter((t) => t.status === 'Needs Review');
  const autoResolved = transactions.filter((t) => t.status === 'Auto-Resolved');
  const totalResolved = transactions.filter(
    (t) => t.status === 'Resolved' || t.status === 'Auto-Resolved'
  );

  const categoryCounts = {
    'Amount Mismatch': transactions.filter((t) => t.exceptionType === 'Amount Mismatch').length,
    'Duplicate Payment': transactions.filter((t) => t.exceptionType === 'Duplicate Payment').length,
    'Missing Approval': transactions.filter((t) => t.exceptionType === 'Missing Approval').length,
    'Vendor Mismatch': transactions.filter((t) => t.exceptionType === 'Vendor Mismatch').length,
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 shadow-md border border-slate-800 flex items-center justify-between">
        <div className="space-y-1">
          <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest block">
            Good afternoon
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-white">Exception Resolution Overview</h2>
          <p className="text-xs text-slate-300 max-w-xl">
            Monitor, investigate and resolve operational exceptions with AI-assisted decisions and deterministic governance policies.
          </p>
        </div>
        <div className="hidden lg:flex items-center gap-3">
          <button
            onClick={onNavigateToQueue}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-sm flex items-center gap-2 transition-colors"
          >
            <span>View Exception Queue</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KPICard
          title="Total Transactions"
          value={47}
          subtitle="System lifetime volume"
          icon={FileText}
          accentColor="slate"
        />
        <KPICard
          title="Open Exceptions"
          value={openExceptions.length || 8}
          subtitle="Action required"
          trend="Requires Review"
          icon={AlertCircle}
          accentColor="amber"
        />
        <KPICard
          title="Resolved Today"
          value={totalResolved.length + 8 || 23}
          subtitle="Passed governance"
          trend="+14% vs yesterday"
          icon={CheckCircle2}
          accentColor="emerald"
        />
        <KPICard
          title="Auto-Resolved"
          value={autoResolved.length + 12 || 17}
          subtitle="Zero human touch"
          trend="72% Auto-rate"
          icon={Zap}
          accentColor="indigo"
        />
        <KPICard
          title="Avg Resolution Time"
          value="4m 32s"
          subtitle="-1m 15s speedup"
          trend="3.2x faster"
          icon={Clock}
          accentColor="purple"
        />
      </div>

      {/* Charts & Performance Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Area Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Exceptions by Day</h3>
              <p className="text-xs text-slate-500">Volume vs AI Auto-resolved capacity over 7 days</p>
            </div>
            <span className="text-xs text-indigo-600 font-semibold bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100">
              Weekly Trend
            </span>
          </div>

          <div className="h-64 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={DAILY_EXCEPTION_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorExceptions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorAuto" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="exceptions" name="Total Flagged" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorExceptions)" />
                <Area type="monotone" dataKey="autoResolved" name="Auto Resolved" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorAuto)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Resolution Performance Card */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                AI Resolution Performance
              </h3>
              <p className="text-xs text-slate-500">Autonomous resolution governance metrics</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-3.5 bg-indigo-50/60 rounded-lg border border-indigo-100">
              <div className="flex items-center justify-between text-xs font-semibold text-indigo-950">
                <span>Auto-resolution rate</span>
                <span className="text-indigo-600 font-bold text-sm">72%</span>
              </div>
              <div className="w-full bg-indigo-200/60 rounded-full h-2 mt-2">
                <div className="bg-indigo-600 h-2 rounded-full" style={{ width: '72%' }} />
              </div>
              <span className="text-[11px] text-indigo-700 mt-1 block">72% resolved with zero human intervention</span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 block uppercase font-semibold">Avg Conf</span>
                <span className="text-sm font-bold text-slate-900">91%</span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 block uppercase font-semibold">Human Rev</span>
                <span className="text-sm font-bold text-amber-700">21%</span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 block uppercase font-semibold">Escalate</span>
                <span className="text-sm font-bold text-purple-700">7%</span>
              </div>
            </div>
          </div>

          {/* Exception Categories Breakdown Mini */}
          <div className="pt-3 border-t border-slate-100">
            <span className="text-xs font-semibold text-slate-600 block mb-2">Category Volume</span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center justify-between p-2 bg-slate-50 rounded border border-slate-200/60">
                <span className="text-slate-600 truncate">Amount mismatch</span>
                <strong className="text-slate-900">{categoryCounts['Amount Mismatch']}</strong>
              </div>
              <div className="flex items-center justify-between p-2 bg-slate-50 rounded border border-slate-200/60">
                <span className="text-slate-600 truncate">Duplicate payment</span>
                <strong className="text-slate-900">{categoryCounts['Duplicate Payment']}</strong>
              </div>
              <div className="flex items-center justify-between p-2 bg-slate-50 rounded border border-slate-200/60">
                <span className="text-slate-600 truncate">Missing approval</span>
                <strong className="text-slate-900">{categoryCounts['Missing Approval']}</strong>
              </div>
              <div className="flex items-center justify-between p-2 bg-slate-50 rounded border border-slate-200/60">
                <span className="text-slate-600 truncate">Vendor mismatch</span>
                <strong className="text-slate-900">{categoryCounts['Vendor Mismatch']}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Priority Queue Quick Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Priority Exceptions Requiring Review</h3>
            <p className="text-xs text-slate-500">High-confidence exceptions waiting for human reviewer action</p>
          </div>
          <button
            onClick={onNavigateToQueue}
            className="text-xs text-indigo-600 font-semibold hover:text-indigo-800 flex items-center gap-1"
          >
            <span>View Full Queue ({transactions.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-3">Exception</th>
                <th className="py-2.5 px-3">Transaction</th>
                <th className="py-2.5 px-3">Vendor</th>
                <th className="py-2.5 px-3">Amount</th>
                <th className="py-2.5 px-3">Risk</th>
                <th className="py-2.5 px-3">Confidence</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.slice(0, 5).map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-3 font-mono font-bold text-indigo-600">{t.id}</td>
                  <td className="py-3 px-3 font-mono text-slate-600">{t.transactionId}</td>
                  <td className="py-3 px-3 font-medium text-slate-900">{t.vendor}</td>
                  <td className="py-3 px-3 font-semibold text-slate-900">{formatINR(t.submittedAmount)}</td>
                  <td className="py-3 px-3"><RiskBadge level={t.riskLevel} /></td>
                  <td className="py-3 px-3"><ConfidenceBadge score={t.confidence} /></td>
                  <td className="py-3 px-3"><StatusBadge status={t.status} /></td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => onSelectException(t.id)}
                      className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-md transition-colors"
                    >
                      Investigate
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
