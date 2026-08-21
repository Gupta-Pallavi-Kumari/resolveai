import React, { useState, useEffect } from 'react';
import { Sidebar, NavTab } from './components/Sidebar';
import { Header } from './components/Header';
import { Toast } from './components/Toast';
import { Overview } from './pages/Overview';
import { Queue } from './pages/Queue';
import { Analytics } from './pages/Analytics';
import { History } from './pages/History';
import { Settings } from './pages/Settings';
import { ExceptionDetail } from './pages/ExceptionDetail';

import { 
  TransactionException, 
  PolicySettings, 
  AuditLog, 
  ToastNotification 
} from './types';

import { 
  loadTransactions, 
  saveTransactions, 
  loadSettings, 
  saveSettings, 
  resetToDemoDefaults 
} from './services/storageService';

import { getAuditLogs, addAuditLog } from './services/auditService';
import { evaluateExceptionDecision } from './services/decisionEngine';

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [transactions, setTransactions] = useState<TransactionException[]>([]);
  const [settings, setSettings] = useState<PolicySettings>(loadSettings());
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [selectedExceptionId, setSelectedExceptionId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastNotification | null>(null);

  // Initialize Data
  useEffect(() => {
    const loadedTx = loadTransactions();
    const loadedSt = loadSettings();
    const loadedLogs = getAuditLogs();

    setTransactions(loadedTx);
    setSettings(loadedSt);
    setAuditLogs(loadedLogs);
  }, []);

  const triggerToast = (type: 'success' | 'warning' | 'info' | 'error', message: string) => {
    setToast({
      id: `toast-${Date.now()}`,
      type,
      message,
    });
  };

  // Action: Accept Recommendation -> Resolve Exception
  const handleAcceptRecommendation = (id: string) => {
    const updated = transactions.map((t) => {
      if (t.id === id) {
        return {
          ...t,
          status: 'Resolved' as const,
          resolvedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
          resolvedBy: 'Human Reviewer (Accepted AI Rec)',
          resolutionMethod: 'Human Approved' as const,
        };
      }
      return t;
    });

    setTransactions(updated);
    saveTransactions(updated);

    const log = addAuditLog(
      id,
      'Reviewer Accepted Recommendation',
      'Human Reviewer',
      'Recommendation accepted; exception status updated to Resolved.'
    );
    setAuditLogs((prev) => [log, ...prev]);

    triggerToast('success', `Exception ${id} has been resolved successfully and moved to Resolution History.`);
  };

  // Action: Reject Exception
  const handleReject = (id: string) => {
    const updated = transactions.map((t) => {
      if (t.id === id) {
        return {
          ...t,
          status: 'Rejected' as const,
          resolvedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
          resolvedBy: 'Human Reviewer',
          resolutionMethod: 'Human Rejected' as const,
        };
      }
      return t;
    });

    setTransactions(updated);
    saveTransactions(updated);

    const log = addAuditLog(
      id,
      'Reviewer Rejected Recommendation',
      'Human Reviewer',
      'Transaction exception rejected by human reviewer.'
    );
    setAuditLogs((prev) => [log, ...prev]);

    triggerToast('warning', `Exception ${id} recommendation rejected.`);
  };

  // Action: Escalate Exception
  const handleEscalate = (id: string) => {
    const updated = transactions.map((t) => {
      if (t.id === id) {
        return {
          ...t,
          status: 'Escalated' as const,
          resolvedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
          resolvedBy: 'Human Reviewer',
          resolutionMethod: 'Escalated to Compliance' as const,
        };
      }
      return t;
    });

    setTransactions(updated);
    saveTransactions(updated);

    const log = addAuditLog(
      id,
      'Escalated to Compliance',
      'Human Reviewer',
      'Exception manually escalated for compliance & legal verification.'
    );
    setAuditLogs((prev) => [log, ...prev]);

    triggerToast('warning', `Exception ${id} escalated for human compliance review.`);
  };

  // Save Settings & Re-evaluate Queue Decisions
  const handleSaveSettings = (newSettings: PolicySettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);

    // Re-evaluate pending exceptions with new settings
    const updated = transactions.map((t) => {
      if (t.status === 'Needs Review' || t.status === 'Auto-Resolved') {
        const evalResult = evaluateExceptionDecision(t, newSettings);
        return {
          ...t,
          status: evalResult.status,
        };
      }
      return t;
    });

    setTransactions(updated);
    saveTransactions(updated);

    triggerToast('info', 'Policy governance settings updated successfully. Queue re-evaluated.');
  };

  // Factory Reset Demo
  const handleResetDemo = () => {
    const { transactions: resetTx, settings: resetSt } = resetToDemoDefaults();
    setTransactions(resetTx);
    setSettings(resetSt);
    setAuditLogs(getAuditLogs());
    setSelectedExceptionId(null);

    triggerToast('info', 'Demo workspace restored to factory default synthetic data.');
  };

  const selectedException = transactions.find((t) => t.id === selectedExceptionId);
  const openCount = transactions.filter((t) => t.status === 'Needs Review').length;

  return (
    <div className="flex h-screen bg-slate-100 font-sans text-slate-900 overflow-hidden w-full">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        openCount={openCount}
      />

      {/* Main Workspace Body */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          activeTab={activeTab}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onResetDemo={handleResetDemo}
        />

        <main className="flex-1 overflow-y-auto p-6">
          {activeTab === 'overview' && (
            <Overview
              transactions={transactions}
              onSelectException={(id) => setSelectedExceptionId(id)}
              onNavigateToQueue={() => setActiveTab('queue')}
            />
          )}

          {activeTab === 'queue' && (
            <Queue
              transactions={transactions}
              onSelectException={(id) => setSelectedExceptionId(id)}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
            />
          )}

          {activeTab === 'analytics' && <Analytics transactions={transactions} />}

          {activeTab === 'history' && (
            <History
              transactions={transactions}
              onSelectException={(id) => setSelectedExceptionId(id)}
            />
          )}

          {activeTab === 'settings' && (
            <Settings
              settings={settings}
              onSaveSettings={handleSaveSettings}
              onResetDefaults={handleResetDemo}
            />
          )}
        </main>
      </div>

      {/* Exception Investigation Workbench Drawer / Panel */}
      {selectedException && (
        <ExceptionDetail
          exception={selectedException}
          settings={settings}
          auditLogs={auditLogs}
          onClose={() => setSelectedExceptionId(null)}
          onAccept={handleAcceptRecommendation}
          onReject={handleReject}
          onEscalate={handleEscalate}
        />
      )}

      {/* Toast Alert */}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default App;
