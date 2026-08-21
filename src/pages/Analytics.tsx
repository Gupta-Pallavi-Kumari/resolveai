import React from 'react';
import { TransactionException } from '../types';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area,
  CartesianGrid,
  Legend
} from 'recharts';
import { BarChart3, PieChart as PieIcon, TrendingUp, Zap, Users, ShieldAlert } from 'lucide-react';

interface AnalyticsProps {
  transactions: TransactionException[];
}

const COLOR_PALETTE = ['#4f46e5', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];

export const Analytics: React.FC<AnalyticsProps> = ({ transactions }) => {
  // Category Counts Data
  const typeCounts = transactions.reduce((acc: any, t) => {
    acc[t.exceptionType] = (acc[t.exceptionType] || 0) + 1;
    return acc;
  }, {});

  const categoryData = Object.keys(typeCounts).map((key) => ({
    name: key,
    count: typeCounts[key],
  }));

  // Outcome Distribution
  const outcomeCounts = transactions.reduce((acc: any, t) => {
    acc[t.status] = (acc[t.status] || 0) + 1;
    return acc;
  }, {});

  const outcomeData = Object.keys(outcomeCounts).map((key) => ({
    name: key,
    value: outcomeCounts[key],
  }));

  // Confidence Distribution
  const confidenceRanges = [
    { range: '90-100%', count: transactions.filter(t => t.confidence >= 90).length },
    { range: '80-89%', count: transactions.filter(t => t.confidence >= 80 && t.confidence < 90).length },
    { range: '70-79%', count: transactions.filter(t => t.confidence >= 70 && t.confidence < 80).length },
    { range: '< 70%', count: transactions.filter(t => t.confidence < 70).length },
  ];

  const totalCount = transactions.length || 1;
  const autoResolvedCount = transactions.filter(t => t.status === 'Auto-Resolved').length;
  const humanReviewCount = transactions.filter(t => t.status === 'Needs Review' || t.status === 'Resolved').length;
  const escalatedCount = transactions.filter(t => t.status === 'Escalated').length;

  const autoRate = Math.round((autoResolvedCount / totalCount) * 100);
  const humanRate = Math.round((humanReviewCount / totalCount) * 100);
  const escRate = Math.round((escalatedCount / totalCount) * 100);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Analytics Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Auto-resolution Rate
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-indigo-600">{autoRate}%</span>
            <Zap className="w-5 h-5 text-indigo-500" />
          </div>
          <p className="text-xs text-slate-500 mt-1">Target threshold: &gt; 70%</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Human Intervention
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-amber-600">{humanRate}%</span>
            <Users className="w-5 h-5 text-amber-500" />
          </div>
          <p className="text-xs text-slate-500 mt-1">Reviewers active: 4</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Escalation Rate
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-purple-600">{escRate}%</span>
            <ShieldAlert className="w-5 h-5 text-purple-500" />
          </div>
          <p className="text-xs text-slate-500 mt-1">Compliance review triggered</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Average AI Confidence
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-emerald-600">89.4%</span>
            <TrendingUp className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="text-xs text-slate-500 mt-1">+2.1% accuracy gain</p>
        </div>
      </div>

      {/* Grid of Recharts Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Exceptions by Type (Bar) */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-600" />
                Exceptions by Category
              </h3>
              <p className="text-xs text-slate-500">Breakdown of operational exception triggers</p>
            </div>
          </div>
          <div className="h-72 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} layout="vertical" margin={{ top: 10, right: 20, left: 40, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#334155' }} width={120} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                <Bar dataKey="count" name="Exception Count" fill="#4f46e5" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Resolution Outcome Distribution (Pie) */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <PieIcon className="w-4 h-4 text-indigo-600" />
                Resolution Outcome Breakdown
              </h3>
              <p className="text-xs text-slate-500">Distribution of resolution statuses</p>
            </div>
          </div>
          <div className="h-72 pt-4 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={outcomeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                >
                  {outcomeData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLOR_PALETTE[index % COLOR_PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: AI Confidence Distribution (Area) */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs lg:col-span-2">
          <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-600" />
                AI Confidence Score Range Distribution
              </h3>
              <p className="text-xs text-slate-500">Number of exceptions per confidence bucket</p>
            </div>
          </div>
          <div className="h-64 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={confidenceRanges} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorConf" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="range" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                <Area type="monotone" dataKey="count" name="Exception Volume" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorConf)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
