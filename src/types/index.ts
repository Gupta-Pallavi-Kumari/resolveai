export type RiskLevel = 'High' | 'Medium' | 'Low';

export type ExceptionStatus = 'Needs Review' | 'Auto-Resolved' | 'Escalated' | 'Resolved' | 'Rejected';

export type ExceptionCategory = 
  | 'Amount Mismatch'
  | 'Duplicate Payment'
  | 'Missing Approval'
  | 'Vendor Mismatch'
  | 'Unusual Transaction Amount'
  | 'Policy Violation';

export interface EvidenceItem {
  id: string;
  label: string;
  submittedValue: string | number;
  approvedValue: string | number;
  difference?: string | number;
  configuredThreshold?: string | number;
  actualVariance?: string | number;
  explanation: string;
  ruleViolated: string;
}

export interface TransactionException {
  id: string; // EX-1042
  transactionId: string; // TXN-1042
  vendor: string;
  vendorMatchedName?: string;
  submittedAmount: number; // in ₹ INR
  approvedAmount: number; // in ₹ INR
  variance: number; // amount diff
  variancePercentage: number; // e.g., 7.64
  exceptionType: ExceptionCategory;
  riskLevel: RiskLevel;
  confidence: number; // 0 to 100
  status: ExceptionStatus;
  detectedAt: string; // ISO date string or formatted
  resolvedAt?: string;
  resolvedBy?: string;
  resolutionMethod?: 'AI Auto-Resolved' | 'Human Approved' | 'Human Rejected' | 'Escalated to Compliance';
  isAmbiguous?: boolean; // For edge case vendor name slightly different
  evidence: EvidenceItem[];
  recommendedAction: string;
  recommendedReason: string;
  department?: string;
  policyRule: string;
}

export interface AuditLog {
  id: string;
  exceptionId: string;
  timestamp: string;
  action: string;
  actor: string; // e.g. 'System AI', 'John Doe (Reviewer)', 'Policy Engine'
  details: string;
}

export interface PolicySettings {
  autoResolutionThreshold: number; // default 90%
  humanReviewThreshold: number; // default 70%
  allowAutomaticResolution: boolean; // ON / OFF
  requireHumanApprovalForHighRisk: boolean; // ON / OFF
  maxAmountForAutoResolve: number; // e.g. ₹50,000 max auto resolve
}

export interface ChatMessage {
  id: string;
  sender: 'reviewer' | 'ai';
  text: string;
  timestamp: string;
  recommendedAction?: string;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'warning' | 'info' | 'error';
  message: string;
}
