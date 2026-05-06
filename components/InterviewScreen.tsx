"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Mic, MicOff, SkipForward, RotateCcw, Volume2, Loader2,
  CheckCircle, AlertCircle, SkipForward as SkipIcon, Lightbulb,
  Sparkles, Crown,
} from "lucide-react";
import type { Interview, Question, AnswerFeedback } from "@/types";
import ScoreBadge from "./ScoreBadge";
import ProModal from "./ProModal";

interface InterviewScreenProps {
  interview: Interview;
  isPro: boolean;
  initialIndex?: number;
}

type State =
  | "loading_audio"
  | "playing_question"
  | "ready_to_record"
  | "recording"
  | "processing"
  | "showing_feedback"
  | "submitting";

type FollowUpStatus = "hidden" | "ready" | "recording" | "processing" | "done" | "skipped";

export default function InterviewScreen({ interview, isPro, initialIndex = 0 }: InterviewScreenProps) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [state, setState] = useState<State>("loading_audio");
  const [transcript, setTranscript] = useState("");
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [micError, setMicError] = useState("");
  const [showProModal, setShowProModal] = useState(false);

  // Follow-up question state (Pro only)
  const [followUpStatus, setFollowUpStatus] = useState<FollowUpStatus>("hidden");
  const [followUpTranscript, setFollowUpTranscript] = useState("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const questions: Question[] = interview.questions || [];
  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + (state === "showing_feedback" ? 1 : 0)) / questions.length) * 100;

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
    }
  }, []);

  const playQuestionAudio = useCallback(async (questionText: string) => {
    setState("loading_audio");
    const timeout = setTimeout(() => setState("ready_to_record"), 12000);
    try {
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: questionText }),
      });
      clearTimeout(timeout);
      if (!response.ok) throw new Error("TTS failed");

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      stopAudio();
      const audio = new Audio(url);
      audioRef.current = audio;
      setState("playing_question");

      audio.onended = () => {
        setState("ready_to_record");
        URL.revokeObjectURL(url);
      };
      audio.onerror = () => setState("ready_to_record");
      await audio.play();
    } catch {
      clearTimeout(timeout);
      setState("ready_to_record");
    }
  }, [stopAudio]);

  useEffect(() => {
    if (currentQuestion) {
      setTranscript("");
      setFeedback(null);
      setMicError("");
      setFollowUpStatus("hidden");
      setFollowUpTranscript("");
      playQuestionAudio(currentQuestion.text);
    }
  }, [currentIndex, currentQuestion, playQuestionAudio]);

  useEffect(() => {
    return () => {
      stopAudio();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [stopAudio]);

  function handleSkipAudio() {
    stopAudio();
    setState("ready_to_record");
  }

  async function startRecording() {
    setMicError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      audioChunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm";

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.start(250);
      setState("recording");
    } catch (err) {
      const isPermissionDenied =
        err instanceof Error &&
        (err.name === "NotAllowedError" || err.name === "PermissionDeniedError");
      setMicError(
        isPermissionDenied
          ? "Microphone access denied. Please allow microphone access in your browser settings and try again."
          : "Could not access microphone. Make sure no other app is using it."
      );
    }
  }

  async function stopRecording() {
    const recorder = mediaRecorderRef.current;
    if (!recorder) return;

    setState("processing");

    await new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
      recorder.stop();
    });

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });

    try {
      const formData = new FormData();
      formData.append("audio", audioBlob, "recording.webm");

      const transcribeRes = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });

      if (!transcribeRes.ok) throw new Error("Transcription failed");

      const { transcript: text } = await transcribeRes.json();

      if (!text || text.trim().length < 3) {
        setMicError("No speech detected. Please try again and speak clearly into your microphone.");
        setState("ready_to_record");
        return;
      }

      setTranscript(text);

      const feedbackRes = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: currentQuestion.text,
          transcript: text,
          jobTitle: interview.job_title,
          experienceLevel: interview.experience_level,
          interviewId: interview.id,
          questionIndex: currentIndex,
        }),
      });

      if (!feedbackRes.ok) throw new Error("Feedback failed");

      const feedbackData: AnswerFeedback = await feedbackRes.json();
      setFeedback(feedbackData);
      setState("showing_feedback");

      // Set up follow-up question for Pro users
      if (isPro && feedbackData.follow_up_question) {
        setFollowUpStatus("ready");
      }
    } catch (err) {
      console.error(err);
      setState("ready_to_record");
    }
  }

  // Follow-up recording
  async function startFollowUpRecording() {
    setMicError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      audioChunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm";

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.start(250);
      setFollowUpStatus("recording");
    } catch {
      setMicError("Could not access microphone.");
    }
  }

  async function stopFollowUpRecording() {
    const recorder = mediaRecorderRef.current;
    if (!recorder) return;

    setFollowUpStatus("processing");

    await new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
      recorder.stop();
    });

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });

    try {
      const formData = new FormData();
      formData.append("audio", audioBlob, "recording.webm");

      const transcribeRes = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });

      if (!transcribeRes.ok) throw new Error("Transcription failed");

      const { transcript: text } = await transcribeRes.json();
      setFollowUpTranscript(text || "");
      setFollowUpStatus("done");
    } catch {
      setFollowUpStatus("ready");
    }
  }

  async function handleNext() {
    if (!feedback || !transcript) return;

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setState("submitting");
      try {
        await fetch(`/api/interviews/${interview.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "completed" }),
        });
        router.push(`/results/${interview.id}`);
      } catch {
        router.push(`/results/${interview.id}`);
      }
    }
  }

  function handleReRecord() {
    setTranscript("");
    setFeedback(null);
    setMicError("");
    setFollowUpStatus("hidden");
    setFollowUpTranscript("");
    setState("ready_to_record");
  }

  function handleReplayQuestion() {
    if (audioRef.current && audioRef.current.src) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
      setState("playing_question");
      audioRef.current.onended = () => setState("ready_to_record");
    } else {
      playQuestionAudio(currentQuestion.text);
    }
  }

  const isLastQuestion = currentIndex === questions.length - 1;
  const isFollowUpRecording = followUpStatus === "recording" || followUpStatus === "processing";

  if (questions.length === 0) {
    return (
      <div className="min-h-[calc(100vh-65px)] flex items-center justify-center px-6">
        <div className="text-center max-w-sm">
          <p className="text-gray-900 font-medium mb-2">No questions generated</p>
          <p className="text-sm text-gray-500 mb-6">Something went wrong building your interview. Please try again.</p>
          <a href="/home" className="btn-primary">Start over</a>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-[calc(100vh-65px)] flex flex-col">
        {/* Progress bar */}
        <div className="h-1 bg-gray-100" role="progressbar" aria-valuenow={currentIndex} aria-valuemin={0} aria-valuemax={questions.length} aria-label="Interview progress">
          <div className="h-full bg-[#1a56db] transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>

        {/* Free user upgrade banner */}
        {!isPro && (
          <div className="bg-blue-50 border-b border-blue-100 px-6 py-2.5">
            <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm text-blue-700">
                <Sparkles className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                <span>
                  <span className="font-medium">AI Generated Questions</span>
                  {" — upgrade to Pro to get real questions from Glassdoor, Blind & Reddit"}
                </span>
              </div>
              <button
                onClick={() => setShowProModal(true)}
                className="text-xs font-medium text-[#1a56db] hover:underline whitespace-nowrap flex-shrink-0"
              >
                Upgrade →
              </button>
            </div>
          </div>
        )}

        <div className="flex-1 flex flex-col max-w-2xl mx-auto w-full px-6 py-10">
          {/* Question counter */}
          <div className="flex items-center justify-between mb-8">
            <span className="text-sm font-medium text-gray-400">
              Question {currentIndex + 1} of {questions.length}
            </span>
            <div className="flex items-center gap-2">
              {/* Source badge — Pro users with real questions */}
              {isPro && currentQuestion?.source === "real" && (
                <span className="flex items-center gap-1 text-xs font-medium text-green-700 bg-green-50 border border-green-100 px-2.5 py-1 rounded-full">
                  <CheckCircle className="w-3 h-3" aria-hidden="true" />
                  Glassdoor / Blind
                </span>
              )}
              {currentQuestion && (
                <span className="text-xs text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full capitalize">
                  {currentQuestion.type}
                </span>
              )}
            </div>
          </div>

          {/* Question text */}
          {currentQuestion && (
            <div className="mb-8">
              <p className="text-2xl font-medium text-gray-900 leading-relaxed">
                {currentQuestion.text}
              </p>

              {/* Controls below question */}
              <div className="flex items-center gap-4 mt-4">
                {(state === "loading_audio" || state === "playing_question") && (
                  <button
                    onClick={handleSkipAudio}
                    className="flex items-center gap-1.5 text-sm font-medium text-[#1a56db] hover:text-blue-700 transition-colors"
                    aria-label="Skip audio and go straight to recording"
                  >
                    <SkipIcon className="w-4 h-4" aria-hidden="true" />
                    Skip audio
                  </button>
                )}
                {(state === "ready_to_record" || state === "recording") && (
                  <button
                    onClick={handleReplayQuestion}
                    className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 transition-colors"
                    aria-label="Replay question audio"
                  >
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                    Replay question
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Mic error */}
          {micError && (
            <div className="flex items-start gap-2 bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg mb-6" role="alert">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
              {micError}
            </div>
          )}

          {/* Recording area */}
          <div className="flex-1 flex flex-col items-center justify-center">
            {state === "loading_audio" && (
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-8 h-8 text-[#1a56db] animate-spin" aria-hidden="true" />
                <p className="text-sm text-gray-400">Loading question audio...</p>
              </div>
            )}

            {state === "playing_question" && (
              <div className="flex flex-col items-center gap-4">
                <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center" aria-live="polite" aria-label="Playing question">
                  <Volume2 className="w-8 h-8 text-[#1a56db]" aria-hidden="true" />
                </div>
                <p className="text-sm text-gray-400">AI is reading the question...</p>
              </div>
            )}

            {state === "ready_to_record" && (
              <div className="flex flex-col items-center gap-6">
                <button
                  onClick={startRecording}
                  className="w-24 h-24 bg-[#1a56db] rounded-full flex items-center justify-center hover:bg-blue-700 transition-all duration-200 hover:scale-105 shadow-lg shadow-blue-200"
                  aria-label="Start recording your answer"
                >
                  <Mic className="w-10 h-10 text-white" aria-hidden="true" />
                </button>
                <p className="text-sm text-gray-400">Tap to start recording your answer</p>
              </div>
            )}

            {state === "recording" && (
              <div className="flex flex-col items-center gap-6">
                <button
                  onClick={stopRecording}
                  className="w-24 h-24 bg-red-500 rounded-full flex items-center justify-center hover:bg-red-600 transition-all recording-pulse"
                  aria-label="Stop recording"
                >
                  <MicOff className="w-10 h-10 text-white" aria-hidden="true" />
                </button>
                <p className="text-sm text-red-500 font-medium">Recording — tap to stop</p>
              </div>
            )}

            {state === "processing" && (
              <div className="flex flex-col items-center gap-4" aria-live="polite">
                <Loader2 className="w-8 h-8 text-[#1a56db] animate-spin" aria-hidden="true" />
                <p className="text-sm text-gray-400">Transcribing and analyzing your answer...</p>
              </div>
            )}

            {state === "submitting" && (
              <div className="flex flex-col items-center gap-4" aria-live="polite">
                <Loader2 className="w-8 h-8 text-[#1a56db] animate-spin" aria-hidden="true" />
                <p className="text-sm text-gray-400">Generating your full report...</p>
              </div>
            )}

            {(state === "showing_feedback" || state === "submitting") && feedback && (
              <div className="w-full space-y-5 fade-in">
                {/* Your answer */}
                {transcript && (
                  <div className="bg-gray-50 rounded-xl p-5">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
                      Your answer
                    </p>
                    <p className="text-gray-700 text-sm leading-relaxed">{transcript}</p>
                  </div>
                )}

                {/* Strong answer example */}
                {feedback.ideal_answer && (
                  <div className="bg-green-50 border border-green-100 rounded-xl p-5">
                    <div className="flex items-center gap-2 mb-2">
                      <Lightbulb className="w-4 h-4 text-green-600 flex-shrink-0" aria-hidden="true" />
                      <p className="text-xs font-semibold text-green-700 uppercase tracking-wide">
                        Strong answer example
                      </p>
                    </div>
                    <p className="text-gray-700 text-sm leading-relaxed">{feedback.ideal_answer}</p>
                  </div>
                )}

                {/* Scores */}
                <div className="grid grid-cols-2 gap-3">
                  <ScoreBadge label="Overall" score={feedback.overall_score} large />
                  <ScoreBadge label="Clarity" score={feedback.clarity_score} />
                  <ScoreBadge label="Confidence" score={feedback.confidence_score} />
                  <ScoreBadge label="Delivery" score={feedback.delivery_score} />
                  <ScoreBadge label="Depth" score={feedback.depth_score} />
                  <ScoreBadge label="Impact" score={feedback.impact_score} />
                </div>

                {/* Written feedback */}
                <div className="space-y-4">
                  {feedback.what_went_well.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-green-600 uppercase tracking-wide mb-2">
                        What you did well
                      </p>
                      <ul className="space-y-1">
                        {feedback.what_went_well.map((point, i) => (
                          <li key={i} className="flex gap-2 text-sm text-gray-700">
                            <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" aria-hidden="true" />
                            {point}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {feedback.what_to_improve.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-red-500 uppercase tracking-wide mb-2">
                        What to improve
                      </p>
                      <ul className="space-y-1">
                        {feedback.what_to_improve.map((point, i) => (
                          <li key={i} className="flex gap-2 text-sm text-gray-700">
                            <span className="text-red-400 flex-shrink-0" aria-hidden="true">→</span>
                            {point}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {isPro && (
                    <div className="flex gap-6">
                      <div>
                        <p className="text-xs font-medium text-gray-400 mb-1">Filler words</p>
                        <p className="text-sm font-semibold text-gray-900">
                          {feedback.filler_words.count} detected
                        </p>
                        {feedback.filler_words.count > 0 && (
                          <p className="text-xs text-gray-400 mt-0.5">
                            {Object.entries(feedback.filler_words.words)
                              .sort(([, a], [, b]) => b - a)
                              .slice(0, 3)
                              .map(([w, c]) => `"${w}" ×${c}`)
                              .join(", ")}
                          </p>
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-400 mb-1">Pace</p>
                        <p className={`text-sm font-semibold ${feedback.pace === "good" ? "text-green-600" : "text-amber-600"}`}>
                          {feedback.pace === "too_fast" ? "Too fast" : feedback.pace === "too_slow" ? "Too slow" : "Good pace"}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Follow-up question (Pro only) */}
                {isPro && feedback.follow_up_question && followUpStatus !== "hidden" && (
                  <div className="border border-blue-100 bg-blue-50 rounded-xl p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <Crown className="w-4 h-4 text-[#1a56db]" aria-hidden="true" />
                      <p className="text-xs font-semibold text-[#1a56db] uppercase tracking-wide">
                        Follow-up Question
                      </p>
                    </div>
                    <p className="text-gray-900 text-sm font-medium mb-4">
                      {feedback.follow_up_question}
                    </p>

                    {followUpStatus === "ready" && (
                      <div className="flex items-center gap-3">
                        <button
                          onClick={startFollowUpRecording}
                          className="flex items-center gap-2 text-sm bg-[#1a56db] text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                        >
                          <Mic className="w-4 h-4" aria-hidden="true" />
                          Answer follow-up
                        </button>
                        <button
                          onClick={() => setFollowUpStatus("skipped")}
                          className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
                        >
                          Skip
                        </button>
                      </div>
                    )}

                    {followUpStatus === "recording" && (
                      <button
                        onClick={stopFollowUpRecording}
                        className="flex items-center gap-2 text-sm bg-red-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-600 transition-colors recording-pulse"
                        aria-label="Stop recording follow-up"
                      >
                        <MicOff className="w-4 h-4" aria-hidden="true" />
                        Stop recording
                      </button>
                    )}

                    {followUpStatus === "processing" && (
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        Transcribing...
                      </div>
                    )}

                    {followUpStatus === "done" && followUpTranscript && (
                      <div className="bg-white rounded-lg p-4 border border-blue-100">
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5">
                          Your follow-up answer
                        </p>
                        <p className="text-gray-700 text-sm leading-relaxed">{followUpTranscript}</p>
                      </div>
                    )}

                    {followUpStatus === "skipped" && (
                      <p className="text-xs text-gray-400">Follow-up skipped.</p>
                    )}
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={handleReRecord}
                    disabled={isFollowUpRecording}
                    className="btn-secondary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label="Re-record your answer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    Re-record
                  </button>
                  <button
                    onClick={handleNext}
                    disabled={isFollowUpRecording}
                    className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label={isLastQuestion ? "Finish interview" : "Go to next question"}
                  >
                    <SkipForward className="w-4 h-4" aria-hidden="true" />
                    {isLastQuestion ? "Finish Interview" : "Next Question"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ProModal isOpen={showProModal} onClose={() => setShowProModal(false)} />
    </>
  );
}
