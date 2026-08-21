import { AuditLog } from '../types';

const AUDIT_STORAGE_KEY = 'resolveai_audit_logs';

export function getAuditLogs(exceptionId?: string): AuditLog[] {
  try {
    const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
    if (!raw) return getDefaultSeedAuditLogs();
    const logs: AuditLog[] = JSON.parse(raw);
    if (exceptionId) {
      return logs.filter(l => l.exceptionId === exceptionId);
    }
    return logs;
  } catch (e) {
    console.error('Error loading audit logs:', e);
    return getDefaultSeedAuditLogs();
  }
}

export function addAuditLog(
  exceptionId: string,
  action: string,
  actor: string,
  details: string
): AuditLog {
  const newLog: AuditLog = {
    id: `aud-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    exceptionId,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    action,
    actor,
    details,
  };

  const logs = getAuditLogs();
  const updated = [newLog, ...logs];
  try {
    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Error writing audit log:', e);
  }
  return newLog;
}

export function getDefaultSeedAuditLogs(): AuditLog[] {
  return [
    {
      id: 'aud-1042-1',
      exceptionId: 'EX-1042',
      timestamp: '10:42:15 AM',
      action: 'Exception Detected',
      actor: 'Transaction Pipeline',
      details: 'Flagged amount mismatch ₹84,500 vs ₹78,500 (7.64% variance).'
    },
    {
      id: 'aud-1042-2',
      exceptionId: 'EX-1042',
      timestamp: '10:43:00 AM',
      action: 'AI Analyzed Transaction',
      actor: 'ResolveAI Engine',
      details: 'Calculated 94% confidence score; variance exceeds 5% threshold.'
    },
    {
      id: 'aud-1042-3',
      exceptionId: 'EX-1042',
      timestamp: '10:44:10 AM',
      action: 'Recommendation Generated',
      actor: 'ResolveAI Assistant',
      details: 'Recommended: Request vendor clarification before approval.'
    },
    {
      id: 'aud-1047-1',
      exceptionId: 'EX-1047',
      timestamp: '09:15:30 AM',
      action: 'Exception Detected',
      actor: 'Transaction Pipeline',
      details: 'Duplicate invoice hash match identified.'
    },
    {
      id: 'aud-1047-2',
      exceptionId: 'EX-1047',
      timestamp: '09:15:32 AM',
      action: 'AI Auto-Resolved',
      actor: 'Policy Engine',
      details: 'Automatically resolved based on 91% confidence duplicate signature.'
    }
  ];
}
