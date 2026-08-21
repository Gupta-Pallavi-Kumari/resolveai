# ResolveAI — Intelligent Exception Resolution Workbench

> **Turn business exceptions into confident actions.**
> 
> *A human-in-the-loop enterprise operations workbench for explainable transaction exception detection, confidence-based automation, and transparent governance.*

---

> [!IMPORTANT]
> **Static Application & GitHub Pages Note**
> ResolveAI uses a deterministic, data-grounded explanation engine in the demo version so that the application can be deployed securely as a static application on GitHub Pages without exposing private API credentials.

---

## 1. Problem Statement
Modern enterprises process tens of thousands of business transactions daily across procurement, accounts payable, logistics, and vendor management. A non-trivial percentage of transactions are flagged as **exceptions** due to:

- **Amount Mismatches** (Submitted invoice amount exceeds approved purchase order line items)
- **Duplicate Payments** (Identical invoice submission hash or billing signature)
- **Missing Approvals** (Transaction exceeds department self-approval tiers)
- **Vendor Discrepancies** (Legal name fuzzy mismatch or unverified bank routing)
- **Unusual Billing Surges** (Outlier amounts relative to 90-day baselines)
- **Policy Violations** (Compliance or governance policy breaches)

Traditional operations software forces human reviewers to manually sift through raw ledger entries, compare values across multiple databases, and make unassisted decisions—leading to high resolution latency, audit blindspots, and operational fatigue. Generic chatbots, on the other hand, risk hallucinating values or making non-deterministic business calls.

---

## 2. Solution: ResolveAI Workbench
ResolveAI combines **deterministic governance rules** with an **AI explanation engine** to deliver:
1. **Explainable Exception Detection**: Shows exact side-by-side evidence of why an exception was flagged (e.g. `Submitted ₹84,500 vs Approved ₹78,500 | Variance 7.64% > 5.0% threshold`).
2. **Confidence-Based Automation**: High-confidence, low-risk exceptions are automatically settled based on configurable governance policies.
3. **Human-in-the-Loop Workflow**: Reviewers inspect empirical evidence, interact with a grounded AI Investigation Assistant, and accept, reject, or escalate recommendations with one click.
4. **100% Traceability & Auditability**: Every system evaluation and reviewer action produces an immutable time-stamped audit log.

---

## 3. Architecture

```mermaid
graph TD
    User[Human Operations Reviewer] --> UI[React Enterprise Workbench]
    UI --> Queue[Exception Queue & Multi-Filters]
    UI --> Detail[Exception Investigation Drawer]
    UI --> Analytics[Analytics & Recharts Dashboard]
    UI --> Settings[Policy Governance Settings]

    Detail --> Engine[Deterministic Policy Decision Engine]
    Detail --> AI[Grounded AI Explanation Engine]

    Engine --> |Evaluate Variance & Risk| Policy{Confidence & Threshold Policy}
    Policy -->|Confidence >= 90% & Policy Allowed| Auto[Auto-Resolved Status]
    Policy -->|Confidence 70% - 89%| Review[Needs Review Status]
    Policy -->|Confidence < 70%| Escalate[Escalated Status]

    Detail --> Audit[Audit Trail Engine]
    Auto --> Audit
    Review --> Audit
    Escalate --> Audit

    Audit --> Store[(Local Storage & State Manager)]
```

---

## 4. Tech Stack
- **Frontend Core**: React 19, Vite 8, TypeScript
- **Styling**: Tailwind CSS v4, Custom CSS tokens
- **Data Visualization**: Recharts
- **Icons**: Lucide React
- **Persistence**: Browser LocalStorage with factory seed & reset capabilities
- **Deployment**: Static Bundle compatible with GitHub Pages via GitHub Actions

---

## 5. Decision Engine Architecture

The business decision logic is **strictly deterministic** and separate from the AI explanation layer. The decision engine evaluates structured rules:

```typescript
if (confidence >= autoResolutionThreshold && allowAutomaticResolution && !isHighRiskBlocked && !isAmountOverCap) {
  return 'Auto-Resolved';
} else if (confidence >= humanReviewThreshold) {
  return 'Needs Review';
} else {
  return 'Escalated';
}
```

### Governance Rules Evaluated:
- **Auto-Resolution Threshold**: Default 90%
- **Human Review Threshold**: Default 70%
- **High-Risk Guardrail**: Mandatory human approval for High-Risk items (ON by default)
- **Auto-Resolve Cap**: Maximum amount limit for auto-resolution (Default ₹50,000)

---

## 6. AI Grounding & Zero Hallucination Guarantee

The AI Investigation Assistant generates answers **dynamically from structured transaction objects**.

### Example Grounded Conversation:
- **Reviewer**: *"Why was this transaction flagged?"*
- **AI Assistant**: *"This transaction was flagged because the submitted amount of ₹84,500 is ₹6,000 higher than the approved amount of ₹78,500. The variance is 7.64%, which exceeds the configured 5% review threshold."*

- **Reviewer**: *"Can this be auto-resolved?"*
- **AI Assistant**: *"No. The current confidence is 94%, but this exception requires human review because the configured policy requires review whenever the amount variance exceeds 5%."*

---

## 7. Key Features & Highlights

- **Overview Dashboard**: Live KPI metric cards (Total Transactions 47, Open Exceptions 8, Resolved Today 23, Auto-Resolved 17, Avg Resolution Time 4m 32s), weekly exception area chart, and category volume breakdown.
- **Advanced Exception Queue**: Search by ID/vendor, filter by Status, Risk Level, Category, and Confidence score, with column sorting.
- **Ambiguous Vendor Edge Case**: Handles fuzzy entity mismatches (e.g. *"Acme Logistics Pvt Ltd"* vs *"Acme Logistics Solutions Inc"*) with nuanced escalation text instead of false certainty.
- **Investigation Workbench Drawer**: Side-by-side empirical evidence comparison, explicit execution trace, AI chat assistant, recommendation cards, and audit timeline.
- **Policy Governance Settings**: Business-user readable controls for automation guardrails.
- **Resolution History & Analytics**: Recharts visualizations for category distribution, resolution outcomes, and confidence ranges.

---

## 8. How to Run Locally

### Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)

### Local Setup Instructions

1. **Clone the repository**:
   ```bash
   git clone https://github.com/<your-username>/resolveai.git
   cd resolveai
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start local development server**:
   ```bash
   npm run dev
   ```
   Open your browser at `http://localhost:5173` to interact with the app.

4. **Build production static bundle**:
   ```bash
   npm run build
   ```
   The production build will be output to `./dist`.

---

## 9. GitHub Pages Deployment Guide

This project includes a ready-to-use GitHub Actions workflow at `.github/workflows/deploy.yml`.

### Deployment Steps:
1. Push your code to a public GitHub repository.
2. In your repository on GitHub, navigate to **Settings > Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Push a commit to `main` or `master` branch. The GitHub Action will automatically build and publish your site to `https://<your-username>.github.io/resolveai/`.

---

## 10. Future Improvements
- Multi-currency conversion & forex rate anomaly detection
- Integration with SAP / NetSuite ERP Webhooks
- Vector search retrieval across vendor contracts & PDF invoices
- Multi-reviewer approval hierarchies for CapEx transactions > ₹10,00,000

---

*Designed & Built for Forward Deployed Engineering Technical Screening Assessment.*
