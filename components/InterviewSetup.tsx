"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles, Zap, ChevronDown, Lock, CheckCircle } from "lucide-react";
import ProModal from "./ProModal";

const FREE_LOADING_STEPS = [
  "Analyzing job description...",
  "Generating AI questions...",
  "Tailoring questions to your experience level...",
  "Building your personalized interview...",
  "Almost ready...",
];

const PRO_LOADING_STEPS = [
  "Searching Glassdoor & Blind for real questions...",
  "Analyzing job description...",
  "Tailoring questions to your experience level...",
  "Building your personalized interview...",
  "Almost ready...",
];

const LEVEL_LABELS: Record<string, string> = {
  junior: "Junior (0–2 years)",
  mid: "Mid-level (3–5 years)",
  senior: "Senior (6–9 years)",
  staff: "Staff / Principal (10+ years)",
};

export default function InterviewSetup({
  canInterview,
  isPro,
}: {
  canInterview: boolean;
  isPro: boolean;
}) {
  const router = useRouter();
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("mid");
  const [detectedLevel, setDetectedLevel] = useState<string | null>(null);
  const [detecting, setDetecting] = useState(false);
  const [showLevelOverride, setShowLevelOverride] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [statusIndex, setStatusIndex] = useState(0);
  const [showProModal, setShowProModal] = useState(false);
  const stepTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const detectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const LOADING_STEPS = isPro ? PRO_LOADING_STEPS : FREE_LOADING_STEPS;

  // Cycle loading messages
  useEffect(() => {
    if (loading) {
      setStatusIndex(0);
      stepTimerRef.current = setInterval(() => {
        setStatusIndex((i) => Math.min(i + 1, LOADING_STEPS.length - 1));
      }, 3500);
    } else {
      if (stepTimerRef.current) clearInterval(stepTimerRef.current);
    }
    return () => {
      if (stepTimerRef.current) clearInterval(stepTimerRef.current);
    };
  }, [loading, LOADING_STEPS.length]);

  // Auto-detect experience level from job description
  useEffect(() => {
    if (detectTimerRef.current) clearTimeout(detectTimerRef.current);

    if (jobDescription.trim().length < 100) {
      setDetectedLevel(null);
      return;
    }

    detectTimerRef.current = setTimeout(async () => {
      setDetecting(true);
      try {
        const res = await fetch("/api/ai/detect-level", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jobDescription }),
        });
        const data = await res.json();
        if (data.level) {
          setDetectedLevel(data.level);
          if (!showLevelOverride) {
            setExperienceLevel(data.level);
          }
        }
      } catch {}
      setDetecting(false);
    }, 1500);

    return () => {
      if (detectTimerRef.current) clearTimeout(detectTimerRef.current);
    };
  }, [jobDescription, showLevelOverride]);

  async function handleStart(e: React.FormEvent) {
    e.preventDefault();
    if (!canInterview) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/interviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobTitle,
          company,
          jobDescription: jobDescription.slice(0, 2500),
          experienceLevel,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to create interview");
      }

      const { interviewId } = await response.json();
      router.push(`/interview/${interviewId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={handleStart} className="space-y-5">
        {error && (
          <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg" role="alert">
            {error}
          </div>
        )}

        {/* Job title + Company */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="jobTitle" className="block text-sm font-medium text-gray-700 mb-1.5">
              Job title
            </label>
            <input
              id="jobTitle"
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className="input-field"
              placeholder="e.g. Software Engineer"
              required
              disabled={loading}
            />
          </div>
          <div>
            <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-1.5">
              Company <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              id="company"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="input-field"
              placeholder="e.g. Google"
              disabled={loading}
            />
          </div>
        </div>

        {/* Job description */}
        <div>
          <label htmlFor="jobDescription" className="block text-sm font-medium text-gray-700 mb-1.5">
            Job description{" "}
            <span className="text-gray-400 font-normal">(optional but recommended)</span>
          </label>
          <textarea
            id="jobDescription"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            className="input-field resize-none"
            placeholder="Paste the job description here for more relevant questions and auto-detected experience level..."
            rows={8}
            disabled={loading}
            maxLength={5000}
          />
          {jobDescription.length > 2000 && (
            <p className="text-xs text-amber-500 mt-1">
              {jobDescription.length}/5000 — only first 2500 characters are used
            </p>
          )}
        </div>

        {/* Experience level — auto-detected or manual override */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-sm font-medium text-gray-700">Experience level</label>
            {detectedLevel && !showLevelOverride && (
              <button
                type="button"
                onClick={() => setShowLevelOverride(true)}
                className="text-xs text-[#1a56db] hover:underline"
              >
                Change
              </button>
            )}
          </div>

          {detectedLevel && !showLevelOverride ? (
            <div className="flex items-center gap-2.5 bg-blue-50 border border-blue-100 rounded-lg px-4 py-3">
              {detecting ? (
                <Loader2 className="w-4 h-4 text-[#1a56db] animate-spin flex-shrink-0" />
              ) : (
                <Zap className="w-4 h-4 text-[#1a56db] flex-shrink-0" />
              )}
              <div>
                <p className="text-sm font-medium text-[#1a56db]">
                  Detected: {LEVEL_LABELS[detectedLevel] || detectedLevel}
                </p>
                <p className="text-xs text-blue-400">Auto-detected from job description</p>
              </div>
            </div>
          ) : detecting && !showLevelOverride ? (
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3">
              <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
              <p className="text-sm text-gray-500">Analyzing job description...</p>
            </div>
          ) : (
            <div className="relative">
              <select
                id="experienceLevel"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className="input-field appearance-none pr-8"
                disabled={loading}
              >
                <option value="junior">Junior (0–2 years)</option>
                <option value="mid">Mid-level (3–5 years)</option>
                <option value="senior">Senior (6–9 years)</option>
                <option value="staff">Staff / Principal (10+ years)</option>
              </select>
              <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              {showLevelOverride && detectedLevel && (
                <p className="text-xs text-gray-400 mt-1">
                  Auto-detected: {LEVEL_LABELS[detectedLevel]}
                  <button
                    type="button"
                    onClick={() => {
                      setShowLevelOverride(false);
                      setExperienceLevel(detectedLevel);
                    }}
                    className="ml-2 text-[#1a56db] hover:underline"
                  >
                    Use detected
                  </button>
                </p>
              )}
            </div>
          )}
        </div>

        {/* Pro feature gate: real question search */}
        {!isPro && (
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <Lock className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-700">
                  Real questions from Glassdoor, Blind &amp; Reddit
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Pro feature — AI questions used instead
                </p>
                <button
                  type="button"
                  onClick={() => setShowProModal(true)}
                  className="text-xs text-[#1a56db] font-medium hover:underline mt-1"
                >
                  Upgrade to unlock →
                </button>
              </div>
            </div>
          </div>
        )}

        {isPro && (
          <div className="flex items-center gap-2 text-sm text-green-600">
            <CheckCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            <span>
              Searching Glassdoor, Blind &amp; Reddit for real questions
            </span>
          </div>
        )}

        <button
          type="submit"
          disabled={!canInterview || loading || !jobTitle.trim()}
          className="btn-primary w-full flex items-center justify-center gap-2 text-base py-4"
          aria-busy={loading}
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin flex-shrink-0" aria-hidden="true" />
              <span>{LOADING_STEPS[statusIndex]}</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" aria-hidden="true" />
              Start Interview
            </>
          )}
        </button>

        <p className="text-xs text-gray-400 text-center">
          AI generates 7 questions tailored to your role
          {company ? ` at ${company}` : ""}.
        </p>
      </form>

      <ProModal isOpen={showProModal} onClose={() => setShowProModal(false)} />
    </>
  );
}
