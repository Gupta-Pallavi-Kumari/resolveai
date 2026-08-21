import { TransactionException, PolicySettings, ExceptionStatus } from '../types';

export interface DecisionResult {
  status: ExceptionStatus;
  isEligibleForAutoResolve: boolean;
  routingReason: string;
  evaluatedRules: string[];
}

/**
 * Deterministic Decision Engine
 * 
 * Responsible for evaluating transaction exceptions against governance policy settings.
 * All routing decisions (Auto-Resolved, Needs Review, Escalated) are strictly deterministic
 * and explainable without delegating business decisions to non-deterministic LLMs.
 */
export function evaluateExceptionDecision(
  exception: TransactionException,
  settings: PolicySettings
): DecisionResult {
  const evaluatedRules: string[] = [];
  const { confidence, riskLevel, submittedAmount, isAmbiguous, variancePercentage } = exception;
  const {
    autoResolutionThreshold,
    humanReviewThreshold,
    allowAutomaticResolution,
    requireHumanApprovalForHighRisk,
    maxAmountForAutoResolve,
  } = settings;

  // 1. Check for Ambiguous / Fuzzy entity edge cases first
  if (isAmbiguous) {
    evaluatedRules.push(`Ambiguous entity match flag detected for ${exception.vendorMatchedName || exception.vendor}`);
    evaluatedRules.push(`Confidence score (${confidence}%) is below auto-resolution threshold for fuzzy entity matches`);
    return {
      status: 'Escalated',
      isEligibleForAutoResolve: false,
      routingReason: 'Possible vendor mismatch detected. The evidence is insufficient for automatic resolution, so this item has been escalated for human review.',
      evaluatedRules,
    };
  }

  // 2. High Risk Policy Check
  const isHighRiskBlocked = riskLevel === 'High' && requireHumanApprovalForHighRisk;
  if (isHighRiskBlocked) {
    evaluatedRules.push(`Risk Level is HIGH: Governance policy requires explicit human reviewer sign-off.`);
  }

  // 3. Amount Cap Check
  const isAmountOverCap = submittedAmount > maxAmountForAutoResolve;
  if (isAmountOverCap) {
    evaluatedRules.push(`Submitted amount ₹${submittedAmount.toLocaleString('en-IN')} exceeds maximum auto-resolve cap of ₹${maxAmountForAutoResolve.toLocaleString('en-IN')}.`);
  }

  // 4. Variance Check
  if (variancePercentage > 5.0) {
    evaluatedRules.push(`Variance (${variancePercentage.toFixed(2)}%) exceeds review threshold (5.0%).`);
  }

  // 5. Evaluate Confidence vs Policy Thresholds
  const meetsAutoConfidence = confidence >= autoResolutionThreshold;
  const meetsReviewConfidence = confidence >= humanReviewThreshold;

  const isEligibleForAutoResolve = 
    meetsAutoConfidence &&
    allowAutomaticResolution &&
    !isHighRiskBlocked &&
    !isAmountOverCap;

  if (isEligibleForAutoResolve) {
    evaluatedRules.push(`Confidence (${confidence}%) >= Configured Auto Threshold (${autoResolutionThreshold}%).`);
    evaluatedRules.push(`Automatic resolution enabled in policy settings.`);
    return {
      status: 'Auto-Resolved',
      isEligibleForAutoResolve: true,
      routingReason: `Exception confidence (${confidence}%) meets or exceeds the ${autoResolutionThreshold}% policy threshold and passes all risk governance checks.`,
      evaluatedRules,
    };
  }

  if (meetsReviewConfidence || (meetsAutoConfidence && (isHighRiskBlocked || isAmountOverCap))) {
    evaluatedRules.push(`Confidence (${confidence}%) is within Human Review range (${humanReviewThreshold}% - ${autoResolutionThreshold}%).`);
    return {
      status: 'Needs Review',
      isEligibleForAutoResolve: false,
      routingReason: isHighRiskBlocked
        ? `Confidence is high (${confidence}%), but human review is mandatory because High-Risk items require reviewer approval.`
        : isAmountOverCap
        ? `Confidence is high (${confidence}%), but human review is required because transaction amount (₹${submittedAmount.toLocaleString('en-IN')}) exceeds auto-resolve cap.`
        : `Confidence score (${confidence}%) requires human review per governance threshold (${humanReviewThreshold}%).`,
      evaluatedRules,
    };
  }

  // Confidence < Human Review Threshold -> Escalate
  evaluatedRules.push(`Confidence score (${confidence}%) is below human review threshold (${humanReviewThreshold}%).`);
  return {
    status: 'Escalated',
    isEligibleForAutoResolve: false,
    routingReason: `Low confidence score (${confidence}%) triggered automatic escalation to Senior Compliance / Risk team.`,
    evaluatedRules,
  };
}
