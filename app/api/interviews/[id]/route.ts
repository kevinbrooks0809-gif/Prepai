import { createClient, createServiceClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: interview } = await supabase
    .from("interviews")
    .select("*")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .single();

  if (!interview) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { data: answers } = await supabase
    .from("interview_answers")
    .select("*")
    .eq("interview_id", params.id)
    .order("question_index", { ascending: true });

  return NextResponse.json({ interview, answers: answers || [] });
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const serviceClient = createServiceClient();

  // Calculate overall score if completing
  if (body.status === "completed") {
    const { data: answers } = await serviceClient
      .from("interview_answers")
      .select("feedback")
      .eq("interview_id", params.id);

    const scored = answers?.filter((a) => a.feedback?.overall_score != null) || [];
    const avgScore =
      scored.length > 0
        ? Math.round(
            scored.reduce((sum: number, a: { feedback: { overall_score: number } }) => sum + a.feedback.overall_score, 0) /
              scored.length
          )
        : null;

    const { data: interview } = await serviceClient
      .from("interviews")
      .update({ status: "completed", overall_score: avgScore })
      .eq("id", params.id)
      .eq("user_id", user.id)
      .select()
      .single();

    return NextResponse.json({ interview });
  }

  const { data: interview } = await serviceClient
    .from("interviews")
    .update(body)
    .eq("id", params.id)
    .eq("user_id", user.id)
    .select()
    .single();

  return NextResponse.json({ interview });
}
