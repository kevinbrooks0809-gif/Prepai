"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RotateCcw, ArrowLeft, TrendingUp, TrendingDown, Lock, ChevronDown, ChevronUp, Plus } from "lucide-react";
import type { Interview, InterviewAnswer } from "@/types";
import ScoreBadge from "./ScoreBadge";

interface ResultsScreenProps {
  interview: Interview;
  answers: InterviewAnswer[];
  isPro: boolean;
}

export default function ResultsScreen({ interview, answers, isPro }: ResultsScreenProps) {
  const router = useRouter();

  const scoredAnswers = answers.filter((a) => a.feedback?.overall_score != null);
  const avgScore =
    scoredAnswers.length > 0
      ? Math.round(
          scoredAnswers.reduce((sum, a) => sum + (a.feedback?.overall_score || 0), 0) /
            scoredAnswers.length
        )
      : 0;

  const bestAnswer = scoredAnswers.reduce<InterviewAnswer | null>((best, a) => {
    if (!best) return a;
    return (a.feedback?.overall_score || 0) > (best.feedback?.overall_score || 0) ? a : best;
  }, null);

  const worstAnswer = scoredAnswers.reduce<InterviewAnswer | null>((worst, a) => {
    if (!worst) return a;
    return (a.feedback?.overall_score || 0) < (worst.feedback?.overall_score || 0) ? a : worst;
  }, null);

  const allImprovements = scoredAnswers
    .flatMap((a) => a.feedback?.what_to_improve || [])
    .slice(0, 3);

  function getAssessment(score: number): string {
    if (score >= 9) return "Outstanding performance — you're extremely well-prepared and ready to impress. Focus on consistency and keep practicing to stay sharp.";
    if (score >= 8) return "Excellent work — you demonstrated strong communication and answered with confidence. A few small refinements will make you truly interview-ready.";
    if (score >= 6) return "Good effort — your fundamentals are solid but there are clear areas to sharpen. Review the improvements below and practice those specific gaps before your interview.";
    if (score >= 4) return "Needs practice — you're getting there but your answers need more structure and specificity. Work on the STAR method and prepare more concrete examples.";
    return "Keep going — this was a tough session. The key is repetition. Practice daily with different question types and focus on giving specific, story-driven answers.";
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <div className="flex items-center gap-3 mb-8">
        <Link
          href="/history"
          className="text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Back to history"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Interview Complete</h1>
          <p className="text-sm text-gray-500">{interview.job_title}</p>
        </div>
      </div>

      {/* Overall score */}
      <div className="card text-center mb-6">
        <p className="text-sm font-medium text-gray-500 mb-2">Overall Score</p>
        <div
          className={`text-6xl font-bold mb-1 ${
            avgScore >= 8 ? "text-green-600" : avgScore >= 6 ? "text-amber-500" : "text-red-500"
          }`}
          aria-label={`Overall score: ${avgScore} out of 10`}
        >
          {avgScore}
        </div>
        <p className="text-gray-400 text-sm mb-4">out of 10</p>
        <p className="text-sm text-gray-600 leading-relaxed max-w-md mx-auto">
          {getAssessment(avgScore)}
        </p>
      </div>

      {/* Best / worst */}
      {scoredAnswers.length > 1 && (
        <div className="grid grid-cols-2 gap-4 mb-6">
          {bestAnswer && (
            <div className="card border-green-100">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="w-4 h-4 text-green-500" aria-hidden="true" />
                <span className="text-xs font-semibold text-green-600 uppercase tracking-wide">
                  Best answer
                </span>
              </div>
              <p className="text-sm text-gray-700 line-clamp-3">{bestAnswer.question_text}</p>
              <p className="text-2xl font-bold text-green-600 mt-3">
                {bestAnswer.feedback?.overall_score}/10
              </p>
            </div>
          )}
          {worstAnswer && worstAnswer.id !== bestAnswer?.id && (
            <div className="card border-red-100">
              <div className="flex items-center gap-2 mb-3">
                <TrendingDown className="w-4 h-4 text-red-500" aria-hidden="true" />
                <span className="text-xs font-semibold text-red-500 uppercase tracking-wide">
                  Needs work
                </span>
              </div>
              <p className="text-sm text-gray-700 line-clamp-3">{worstAnswer.question_text}</p>
              <p className="text-2xl font-bold text-red-500 mt-3">
                {worstAnswer.feedback?.overall_score}/10
              </p>
            </div>
          )}
        </div>
      )}

      {/* Top improvements */}
      {allImprovements.length > 0 && (
        <div className="card mb-6">
          <h2 className="font-semibold text-gray-900 mb-4">Top things to work on</h2>
          <ol className="space-y-3">
            {allImprovements.map((improvement, i) => (
              <li key={i} className="flex gap-3 text-sm text-gray-700">
                <span className="font-bold text-[#1a56db] flex-shrink-0">{i + 1}.</span>
                {improvement}
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Answer breakdown */}
      <div className="mb-8">
        <h2 className="font-semibold text-gray-900 mb-4">Answer breakdown</h2>
        <div className="space-y-4">
          {answers.map((answer, i) => (
            <AnswerCard key={answer.id} answer={answer} index={i} isPro={isPro} />
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={() => router.push("/home")}
          className="btn-secondary flex items-center justify-center gap-2"
          aria-label="Start a new interview"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          New Interview
        </button>
        <button
          onClick={() => router.push("/home")}
          className="btn-primary flex-1 flex items-center justify-center gap-2"
          aria-label="Practice the same role again"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Practice same role again
        </button>
      </div>
    </div>
  );
}

function AnswerCard({
  answer,
  index,
  isPro,
}: {
  answer: InterviewAnswer;
  index: number;
  isPro: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const feedback = answer.feedback;

  return (
    <div className="card">
      <button
        className="w-full text-left"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        aria-controls={`answer-detail-${answer.id}`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-400 mb-1">Question {index + 1}</p>
            <p className="text-sm font-medium text-gray-900">{answer.question_text}</p>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            {feedback && (
              <span
                className={`text-2xl font-bold ${
                  feedback.overall_score >= 7
                    ? "text-green-600"
                    : feedback.overall_score >= 5
                    ? "text-amber-600"
                    : "text-red-500"
                }`}
              >
                {feedback.overall_score}
                <span className="text-xs text-gray-400 font-normal">/10</span>
              </span>
            )}
            {expanded ? (
              <ChevronUp className="w-4 h-4 text-gray-400" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-400" aria-hidden="true" />
            )}
          </div>
        </div>
      </button>

      {expanded && (
        <div id={`answer-detail-${answer.id}`} className="mt-4 space-y-4">
          {answer.transcript && (
            <div className="bg-gray-50 rounded-lg px-3 py-2">
              <p className="text-xs font-medium text-gray-400 mb-1">Your answer</p>
              <p className="text-sm text-gray-600 leading-relaxed">{answer.transcript}</p>
            </div>
          )}

          {feedback && isPro ? (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <MiniScore label="Clarity" score={feedback.clarity_score} />
                <MiniScore label="Confidence" score={feedback.confidence_score} />
                <MiniScore label="Delivery" score={feedback.delivery_score} />
                <MiniScore label="Depth" score={feedback.depth_score} />
                <MiniScore label="Impact" score={feedback.impact_score} />
              </div>
              {feedback.what_went_well.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-green-600 uppercase tracking-wide mb-1">What went well</p>
                  <ul className="space-y-1">
                    {feedback.what_went_well.map((p, i) => (
                      <li key={i} className="text-xs text-gray-700">✓ {p}</li>
                    ))}
                  </ul>
                </div>
              )}
              {feedback.what_to_improve.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-red-500 uppercase tracking-wide mb-1">Improve</p>
                  <ul className="space-y-1">
                    {feedback.what_to_improve.map((p, i) => (
                      <li key={i} className="text-xs text-red-600">→ {p}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : !isPro && feedback ? (
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <Link href="/settings" className="text-[#1a56db] hover:underline">
                Upgrade to Pro
              </Link>{" "}
              for detailed breakdown
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

function MiniScore({ label, score }: { label: string; score: number }) {
  return (
    <div className="text-center bg-gray-50 rounded-lg px-2 py-1.5">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-sm font-semibold text-gray-900">{score ?? "—"}/10</p>
    </div>
  );
}
