"use client";

import { useState } from "react";
import { X, Crown, CheckCircle, Loader2 } from "lucide-react";

const PRO_FEATURES = [
  "Unlimited interviews",
  "Real questions from Glassdoor, Blind & Reddit",
  "Follow-up questions after every answer",
  "Filler word detection (um, uh, like...)",
  "Pace and tone analysis",
  "Full interview history",
  "Priority support",
];

interface ProModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ProModal({ isOpen, onClose }: ProModalProps) {
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  async function handleUpgrade() {
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const { url } = await res.json();
      window.location.href = url;
    } catch {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Upgrade to Pro"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-xl max-w-md w-full p-8 fade-in">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-gray-600 transition-colors rounded-lg hover:bg-gray-50"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-[#1a56db] rounded-xl flex items-center justify-center">
            <Crown className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Upgrade to Pro</h2>
            <p className="text-sm text-gray-500">Unlock everything. Get the job.</p>
          </div>
        </div>

        <div className="bg-gray-50 rounded-xl p-5 mb-6">
          <div className="flex items-baseline gap-1 mb-4">
            <span className="text-4xl font-bold text-gray-900">$19</span>
            <span className="text-sm text-gray-500">/month</span>
          </div>
          <ul className="space-y-2.5">
            {PRO_FEATURES.map((feature) => (
              <li key={feature} className="flex items-center gap-2.5 text-sm text-gray-700">
                <CheckCircle className="w-4 h-4 text-[#1a56db] flex-shrink-0" aria-hidden="true" />
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <button
          onClick={handleUpgrade}
          disabled={loading}
          className="btn-primary w-full flex items-center justify-center gap-2 text-base py-3.5"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              Redirecting to checkout...
            </>
          ) : (
            <>
              <Crown className="w-5 h-5" aria-hidden="true" />
              Upgrade to Pro — $19/month
            </>
          )}
        </button>

        <p className="text-xs text-center text-gray-400 mt-3">
          Cancel anytime. No hidden fees.
        </p>
      </div>
    </div>
  );
}
