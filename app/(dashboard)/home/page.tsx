import { createClient } from "@/lib/supabase/server";
import InterviewSetup from "@/components/InterviewSetup";
import { redirect } from "next/navigation";

export default async function HomePage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const isPro = profile?.subscription_status === "pro";
  const interviewsThisMonth = profile?.interviews_this_month ?? 0;
  const canInterview = isPro || interviewsThisMonth < 3;

  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <div className="mb-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Ready to practice?
        </h1>
        <p className="text-gray-500">
          Tell us the role. We&apos;ll build the interview in seconds.
        </p>
      </div>

      {!canInterview && (
        <div className="mb-8 bg-amber-50 border border-amber-100 rounded-xl px-5 py-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-amber-800">Monthly limit reached</p>
            <p className="text-xs text-amber-600 mt-0.5">
              You&apos;ve used all 3 free interviews this month.
            </p>
          </div>
          <a
            href="/settings"
            className="text-sm bg-[#1a56db] text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Upgrade to Pro
          </a>
        </div>
      )}

      {!isPro && canInterview && (
        <div className="mb-8 bg-blue-50 rounded-xl px-5 py-3 flex items-center justify-between">
          <p className="text-sm text-blue-700">
            <span className="font-medium">{3 - interviewsThisMonth} interviews</span> remaining this month
          </p>
          <a href="/settings" className="text-xs text-[#1a56db] font-medium hover:underline">
            Upgrade for unlimited →
          </a>
        </div>
      )}

      <InterviewSetup canInterview={canInterview} isPro={isPro} />
    </div>
  );
}
