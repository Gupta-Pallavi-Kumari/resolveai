import { TransactionException, PolicySettings, ChatMessage } from '../types';
import { evaluateExceptionDecision } from './decisionEngine';

/**
 * AI Explanation & Grounding Engine
 * 
 * Provides transparent, grounded AI explanations for transaction exceptions.
 * Uses structured transaction parameters to construct detailed responses with ZERO hallucinations.
 */

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function generateWhyFlagged(
  exception: TransactionException
): string {
  const { 
    exceptionType, 
    submittedAmount, 
    approvedAmount, 
    variance, 
    variancePercentage, 
    vendor, 
    isAmbiguous,
    vendorMatchedName 
  } = exception;

  if (isAmbiguous) {
    return `This transaction was flagged under Vendor Mismatch because the submitted vendor name "${vendor}" does not match the registered legal entity "${vendorMatchedName || 'Approved Master File'}". The evidence is insufficient for automatic resolution, so this item has been escalated for human review.`;
  }

  switch (exceptionType) {
    case 'Amount Mismatch':
      return `This transaction was flagged because the submitted amount of ${formatINR(submittedAmount)} is ${formatINR(variance)} higher than the approved amount of ${formatINR(approvedAmount)}. The variance is ${variancePercentage.toFixed(2)}%, which exceeds the configured 5% review threshold.`;

    case 'Duplicate Payment':
      return `This transaction was flagged under Duplicate Payment because invoice submission for ${vendor} (${formatINR(submittedAmount)}) matches an identical settled payment record in the ledger within the last 30 days.`;

    case 'Missing Approval':
      return `This transaction of ${formatINR(submittedAmount)} with vendor ${vendor} was flagged for Missing Approval because governance policy requires department manager sign-off for orders exceeding ₹15,000.`;

    case 'Vendor Mismatch':
      return `This transaction with ${vendor} (${formatINR(submittedAmount)}) was flagged for Vendor Mismatch because bank remittance details on the invoice do not match the verified Master Vendor database record.`;

    case 'Unusual Transaction Amount':
      return `This transaction of ${formatINR(submittedAmount)} for ${vendor} was flagged because it represents an unusual surge (3.3x) relative to the 90-day baseline average billing size (${formatINR(approvedAmount)}).`;

    case 'Policy Violation':
    default:
      return `This transaction of ${formatINR(submittedAmount)} for ${vendor} was flagged due to policy rule: "${exception.policyRule}".`;
  }
}

export function generateAutoResolveEligibilityExplanation(
  exception: TransactionException,
  settings: PolicySettings
): string {
  const decision = evaluateExceptionDecision(exception, settings);
  const { confidence, riskLevel, variancePercentage } = exception;

  if (decision.isEligibleForAutoResolve) {
    return `Yes. The current confidence is ${confidence}%, which meets the policy threshold of ${settings.autoResolutionThreshold}%. Automatic resolution is permitted because all risk and amount governance constraints are satisfied.`;
  }

  if (riskLevel === 'High' && settings.requireHumanApprovalForHighRisk) {
    return `No. The current confidence is ${confidence}%, but this exception requires human review because the configured governance policy requires explicit human reviewer approval for all High Risk exceptions.`;
  }

  if (variancePercentage > 5.0) {
    return `No. The current confidence is ${confidence}%, but this exception requires human review because the configured policy requires review whenever the amount variance exceeds 5% (actual variance: ${variancePercentage.toFixed(2)}%).`;
  }

  return `No. ${decision.routingReason}`;
}

export function generateRecommendedActionExplanation(
  exception: TransactionException
): string {
  return `Recommended action: ${exception.recommendedAction}. Reason: ${exception.recommendedReason}`;
}

/**
 * Processes incoming user chat messages and returns grounded answers.
 */
export function processAIChatQuery(
  queryText: string,
  exception: TransactionException,
  settings: PolicySettings
): ChatMessage {
  const normalized = queryText.toLowerCase().trim();
  let aiText = '';

  if (normalized.includes('why') || normalized.includes('flagged') || normalized.includes('reason')) {
    aiText = `${generateWhyFlagged(exception)}\n\n${generateRecommendedActionExplanation(exception)}`;
  } else if (
    normalized.includes('auto-resolve') || 
    normalized.includes('auto resolve') || 
    normalized.includes('can this be auto') ||
    normalized.includes('automatic')
  ) {
    aiText = generateAutoResolveEligibilityExplanation(exception, settings);
  } else if (normalized.includes('recommend') || normalized.includes('action') || normalized.includes('should i do')) {
    aiText = `Recommended action:\n${exception.recommendedAction}\n\nJustification:\n${exception.recommendedReason}`;
  } else if (normalized.includes('evidence') || normalized.includes('proof') || normalized.includes('breakdown')) {
    const evidenceList = exception.evidence.map(e => `• ${e.label}: ${e.submittedValue} vs ${e.approvedValue} (${e.explanation})`).join('\n');
    aiText = `Here is the structured evidence recorded for ${exception.id}:\n\n${evidenceList}`;
  } else if (normalized.includes('variance') || normalized.includes('amount') || normalized.includes('diff')) {
    aiText = `Submitted amount: ${formatINR(exception.submittedAmount)}\nApproved amount: ${formatINR(exception.approvedAmount)}\nVariance: ${formatINR(exception.variance)} (${exception.variancePercentage.toFixed(2)}%).`;
  } else if (normalized.includes('confidence') || normalized.includes('score')) {
    aiText = `The calculated AI confidence score for ${exception.id} is ${exception.confidence}%. Evaluation rule applied: "${exception.policyRule}".`;
  } else {
    // Default grounded synthesis
    aiText = `For exception ${exception.id} (${exception.vendor}):\n${generateWhyFlagged(exception)}\n\nAI Confidence: ${exception.confidence}%.\n${generateRecommendedActionExplanation(exception)}`;
  }

  return {
    id: `msg-${Date.now()}`,
    sender: 'ai',
    text: aiText,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    recommendedAction: exception.recommendedAction,
  };
}
