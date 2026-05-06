import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import InterviewScreen from "@/components/InterviewScreen";

export default async function InterviewPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [{ data: interview }, { data: profile }, { data: existingAnswers }] = await Promise.all([
    supabase
      .from("interviews")
      .select("*")
      .eq("id", params.id)
      .eq("user_id", user.id)
      .single(),
    supabase
      .from("profiles")
      .select("subscription_status")
      .eq("id", user.id)
      .single(),
    supabase
      .from("interview_answers")
      .select("*")
      .eq("interview_id", params.id)
      .order("question_index", { ascending: true }),
  ]);

  if (!interview) notFound();

  if (interview.status === "completed") {
    redirect(`/results/${params.id}`);
  }

  const isPro = profile?.subscription_status === "pro";

  // Resume from the question after the last answered one
  const initialIndex = existingAnswers ? existingAnswers.length : 0;

  return (
    <InterviewScreen
      interview={interview}
      isPro={isPro}
      initialIndex={initialIndex}
    />
  );
}
