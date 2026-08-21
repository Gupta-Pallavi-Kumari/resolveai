import React from 'react';
import { 
  LayoutDashboard, 
  ListFilter, 
  BarChart3, 
  History, 
  Settings, 
  ShieldCheck, 
  Activity,
  Sparkles
} from 'lucide-react';

export type NavTab = 'overview' | 'queue' | 'analytics' | 'history' | 'settings';

interface SidebarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  openCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, openCount }) => {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'queue', label: 'Exception Queue', icon: ListFilter, badge: openCount },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'history', label: 'Resolution History', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col h-screen sticky top-0 border-r border-slate-800 select-none z-30 shrink-0">
      {/* Brand Logo */}
      <div className="p-5 border-b border-slate-800/80 flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/30">
          <Sparkles className="w-5 h-5 text-indigo-100" />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-100 text-lg tracking-tight">ResolveAI</span>
            <span className="text-[10px] uppercase font-semibold bg-indigo-950 text-indigo-400 border border-indigo-800 px-1.5 py-0.5 rounded">v1.2</span>
          </div>
          <p className="text-xs text-slate-400 truncate max-w-[150px]">Exception Workbench</p>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <div className="px-3 py-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
          Operations
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as NavTab)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-sm font-medium transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm font-semibold'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && item.badge > 0 && (
                <span className={`px-2 py-0.5 text-xs rounded-full font-semibold ${
                  isActive ? 'bg-indigo-900/80 text-indigo-200' : 'bg-slate-800 text-amber-400 border border-amber-500/30'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer System Status */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/50">
        <div className="bg-slate-900/90 rounded-lg p-3 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
              AI Engine
            </span>
            <span className="text-[10px] text-slate-400 uppercase font-medium">Operational</span>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs text-emerald-400 font-medium flex items-center gap-1">
              System healthy
            </span>
          </div>
          <div className="text-[10px] text-slate-500 pt-0.5 border-t border-slate-800 flex items-center justify-between">
            <span>Model: Grounded Rules</span>
            <span className="text-emerald-500">99.9% uptime</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
