import React from 'react';
import { Search, RotateCcw, Sparkles, AlertCircle } from 'lucide-react';
import { NavTab } from './Sidebar';

interface HeaderProps {
  activeTab: NavTab;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onResetDemo: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  searchQuery,
  setSearchQuery,
  onResetDemo,
}) => {
  const getTabTitle = () => {
    switch (activeTab) {
      case 'overview':
        return 'Exception Resolution Overview';
      case 'queue':
        return 'Operational Exception Queue';
      case 'analytics':
        return 'Resolution Analytics & AI Performance';
      case 'history':
        return 'Audit & Resolution History';
      case 'settings':
        return 'Policy Governance & Threshold Settings';
      default:
        return 'Workbench';
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-20 shadow-xs flex items-center justify-between gap-4">
      {/* Title & Subtitle */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">{getTabTitle()}</h1>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Turn business exceptions into confident actions with human-in-the-loop AI decisions.
        </p>
      </div>

      {/* Actions & Demo Mode Badge */}
      <div className="flex items-center gap-3">
        {/* Global Search Input */}
        <div className="relative w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search EX-ID, vendor, amount..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
          />
        </div>

        {/* Demo Mode Badge */}
        <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-200/80 px-2.5 py-1 rounded-full text-xs text-indigo-800 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          <span>Demo Mode</span>
        </div>

        {/* Reset Demo Data Button */}
        <button
          onClick={onResetDemo}
          title="Reset to factory demo data"
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md border border-slate-200 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Demo</span>
        </button>
      </div>
    </header>
  );
};
