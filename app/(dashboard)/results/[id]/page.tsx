import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import ResultsScreen from "@/components/ResultsScreen";

export default async function ResultsPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: interview } = await supabase
    .from("interviews")
    .select("*")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .single();

  if (!interview) notFound();

  const { data: answers } = await supabase
    .from("interview_answers")
    .select("*")
    .eq("interview_id", params.id)
    .order("question_index", { ascending: true });

  const { data: profile } = await supabase
    .from("profiles")
    .select("subscription_status")
    .eq("id", user.id)
    .single();

  const isPro = profile?.subscription_status === "pro";

  return (
    <ResultsScreen
      interview={interview}
      answers={answers || []}
      isPro={isPro}
    />
  );
}
