import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Clock, Play } from "lucide-react";

export default async function HistoryPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: interviews } = await supabase
    .from("interviews")
    .select("*")
    .eq("user_id", user.id)
    .in("status", ["completed", "in_progress"])
    .order("created_at", { ascending: false });

  const completed = interviews?.filter((i) => i.status === "completed") || [];
  const inProgress = interviews?.filter((i) => i.status === "in_progress") || [];
  const all = interviews || [];

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Interview history</h1>
          <p className="text-sm text-gray-500 mt-1">
            {completed.length} completed · {inProgress.length} in progress
          </p>
        </div>
        <Link href="/home" className="btn-primary text-sm py-2 px-4">
          New interview
        </Link>
      </div>

      {all.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock className="w-7 h-7 text-gray-400" />
          </div>
          <p className="text-gray-500 mb-2">No interviews yet</p>
          <p className="text-sm text-gray-400 mb-6">
            Complete your first mock interview to see results here.
          </p>
          <Link href="/home" className="btn-primary text-sm">
            Start your first interview
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {/* In-progress interviews */}
          {inProgress.length > 0 && (
            <>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide px-1 mb-2">
                Resume
              </p>
              {inProgress.map((interview) => (
                <div
                  key={interview.id}
                  className="card border-blue-100 bg-blue-50/30 flex items-center justify-between gap-4"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium text-gray-900 truncate">
                        {interview.job_title}
                      </p>
                      <span className="flex-shrink-0 text-xs font-medium text-[#1a56db] bg-blue-100 px-2 py-0.5 rounded-full">
                        In Progress
                      </span>
                    </div>
                    <p className="text-xs text-gray-400">
                      {new Date(interview.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <Link
                    href={`/interview/${interview.id}`}
                    className="btn-primary text-sm py-2 px-4 flex items-center gap-1.5 flex-shrink-0"
                    aria-label={`Resume interview for ${interview.job_title}`}
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    Resume
                  </Link>
                </div>
              ))}

              {completed.length > 0 && (
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide px-1 pt-4 mb-2">
                  Completed
                </p>
              )}
            </>
          )}

          {/* Completed interviews */}
          {completed.map((interview) => (
            <Link
              key={interview.id}
              href={`/results/${interview.id}`}
              className="block card hover:border-gray-200 hover:shadow-md transition-all group"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{interview.job_title}</p>
                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    <span className="text-xs text-gray-400 capitalize">
                      {interview.experience_level}
                    </span>
                    <span className="text-xs text-gray-300">·</span>
                    <span className="text-xs text-gray-400">
                      {new Date(interview.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                    {interview.overall_score != null && (
                      <>
                        <span className="text-xs text-gray-300">·</span>
                        <span
                          className={`text-xs font-semibold ${
                            interview.overall_score >= 8
                              ? "text-green-600"
                              : interview.overall_score >= 6
                              ? "text-amber-600"
                              : "text-red-500"
                          }`}
                        >
                          {interview.overall_score}/10
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors flex-shrink-0 ml-4" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
