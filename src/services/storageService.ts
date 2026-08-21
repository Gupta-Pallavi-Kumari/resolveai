import { TransactionException, PolicySettings } from '../types';
import { INITIAL_TRANSACTIONS, INITIAL_POLICY_SETTINGS } from '../data/mockTransactions';

const TX_STORAGE_KEY = 'resolveai_transactions_v1';
const SETTINGS_STORAGE_KEY = 'resolveai_policy_settings_v1';

export function loadTransactions(): TransactionException[] {
  try {
    const raw = localStorage.getItem(TX_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(TX_STORAGE_KEY, JSON.stringify(INITIAL_TRANSACTIONS));
      return INITIAL_TRANSACTIONS;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load transactions from localStorage', e);
    return INITIAL_TRANSACTIONS;
  }
}

export function saveTransactions(transactions: TransactionException[]): void {
  try {
    localStorage.setItem(TX_STORAGE_KEY, JSON.stringify(transactions));
  } catch (e) {
    console.error('Failed to save transactions to localStorage', e);
  }
}

export function loadSettings(): PolicySettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(INITIAL_POLICY_SETTINGS));
      return INITIAL_POLICY_SETTINGS;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load settings from localStorage', e);
    return INITIAL_POLICY_SETTINGS;
  }
}

export function saveSettings(settings: PolicySettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings to localStorage', e);
  }
}

export function resetToDemoDefaults(): { transactions: TransactionException[]; settings: PolicySettings } {
  localStorage.removeItem(TX_STORAGE_KEY);
  localStorage.removeItem(SETTINGS_STORAGE_KEY);
  localStorage.removeItem('resolveai_audit_logs');
  
  saveTransactions(INITIAL_TRANSACTIONS);
  saveSettings(INITIAL_POLICY_SETTINGS);
  
  return {
    transactions: INITIAL_TRANSACTIONS,
    settings: INITIAL_POLICY_SETTINGS
  };
}
