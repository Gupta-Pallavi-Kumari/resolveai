import React, { useState } from 'react';
import { PolicySettings } from '../types';
import { formatINR } from '../services/aiExplanationEngine';
import { Settings as SettingsIcon, Sliders, ShieldCheck, Save, Info, RotateCcw } from 'lucide-react';

interface SettingsProps {
  settings: PolicySettings;
  onSaveSettings: (newSettings: PolicySettings) => void;
  onResetDefaults: () => void;
}

export const Settings: React.FC<SettingsProps> = ({
  settings,
  onSaveSettings,
  onResetDefaults,
}) => {
  const [formData, setFormData] = useState<PolicySettings>(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(formData);
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Governance & Resolution Policy Settings</h2>
            <p className="text-xs text-slate-500">Configure confidence thresholds and human-in-the-loop automation guardrails.</p>
          </div>
        </div>

        <button
          onClick={onResetDefaults}
          className="text-xs text-slate-600 hover:text-slate-900 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors flex items-center gap-1 font-medium"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Policy Defaults</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
          <h3 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100 uppercase tracking-wider text-[11px] text-indigo-600">
            Confidence & Threshold Policy
          </h3>

          {/* 1. Auto-Resolution Threshold */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-900">
                Auto-resolution Threshold
              </label>
              <span className="text-sm font-mono font-bold text-indigo-600">{formData.autoResolutionThreshold}%</span>
            </div>
            <input
              type="range"
              min="75"
              max="99"
              value={formData.autoResolutionThreshold}
              onChange={(e) => setFormData({ ...formData, autoResolutionThreshold: Number(e.target.value) })}
              className="w-full accent-indigo-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
            />
            <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-md border border-slate-200/80 flex items-start gap-2">
              <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
              <span>
                <strong>Business Rule:</strong> Exceptions with an AI confidence score equal to or higher than <strong>{formData.autoResolutionThreshold}%</strong> will be automatically resolved without requiring human reviewer intervention, provided all risk and amount policies permit.
              </span>
            </p>
          </div>

          {/* 2. Human Review Threshold */}
          <div className="space-y-2 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-900">
                Human Review Threshold
              </label>
              <span className="text-sm font-mono font-bold text-amber-600">{formData.humanReviewThreshold}%</span>
            </div>
            <input
              type="range"
              min="50"
              max="85"
              value={formData.humanReviewThreshold}
              onChange={(e) => setFormData({ ...formData, humanReviewThreshold: Number(e.target.value) })}
              className="w-full accent-amber-500 h-2 bg-slate-200 rounded-lg cursor-pointer"
            />
            <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-md border border-slate-200/80 flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <span>
                <strong>Business Rule:</strong> Exceptions with confidence scores between <strong>{formData.humanReviewThreshold}%</strong> and <strong>{formData.autoResolutionThreshold - 1}%</strong> are routed to the Human Exception Queue. Anything below <strong>{formData.humanReviewThreshold}%</strong> is automatically escalated to Senior Risk & Compliance.
              </span>
            </p>
          </div>

          {/* 3. Max Amount Cap for Auto Resolve */}
          <div className="space-y-2 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-900">
                Maximum Amount Cap for Auto-Resolution
              </label>
              <span className="text-sm font-mono font-bold text-slate-900">
                {formatINR(formData.maxAmountForAutoResolve)}
              </span>
            </div>
            <input
              type="number"
              step="5000"
              value={formData.maxAmountForAutoResolve}
              onChange={(e) => setFormData({ ...formData, maxAmountForAutoResolve: Number(e.target.value) })}
              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold"
            />
            <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-md border border-slate-200/80 flex items-start gap-2">
              <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <span>
                <strong>Safety Cap:</strong> Any transaction exception exceeding <strong>{formatINR(formData.maxAmountForAutoResolve)}</strong> will always require explicit human review, even if AI confidence is 100%.
              </span>
            </p>
          </div>

          {/* 4. Policy Toggles */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider text-slate-500">
              Automation & Governance Guardrails
            </h4>

            {/* Toggle 1 */}
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
              <div>
                <span className="text-xs font-bold text-slate-900 block">Allow Automatic Resolution</span>
                <span className="text-[11px] text-slate-500">Enable AI engine to autonomously settle high-confidence exceptions.</span>
              </div>
              <input
                type="checkbox"
                checked={formData.allowAutomaticResolution}
                onChange={(e) => setFormData({ ...formData, allowAutomaticResolution: e.target.checked })}
                className="w-5 h-5 accent-indigo-600 rounded cursor-pointer"
              />
            </div>

            {/* Toggle 2 */}
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
              <div>
                <span className="text-xs font-bold text-slate-900 block">Require Human Approval for High-Risk Exceptions</span>
                <span className="text-[11px] text-slate-500">Force mandatory human sign-off on any exception tagged as High Risk regardless of confidence score.</span>
              </div>
              <input
                type="checkbox"
                checked={formData.requireHumanApprovalForHighRisk}
                onChange={(e) => setFormData({ ...formData, requireHumanApprovalForHighRisk: e.target.checked })}
                className="w-5 h-5 accent-indigo-600 rounded cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm flex items-center gap-2 transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>Save Governance Policy Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
};
