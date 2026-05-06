import { createClient, createServiceClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { generateFeedback, generateFollowUpQuestion } from "@/lib/openai";

export async function POST(request: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { question, transcript, jobTitle, experienceLevel, interviewId, questionIndex } = body;

    if (!question || !transcript) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (typeof questionIndex !== "number" || questionIndex < 0 || questionIndex > 20) {
      return NextResponse.json({ error: "Invalid question index" }, { status: 400 });
    }

    // Transcript sanity check — reject absurdly long inputs
    if (transcript.length > 5000) {
      return NextResponse.json({ error: "Transcript too long" }, { status: 400 });
    }

    const serviceClient = createServiceClient();

    // Verify the interview belongs to this user and the question index is valid
    const { data: interview } = await serviceClient
      .from("interviews")
      .select("questions, user_id")
      .eq("id", interviewId)
      .eq("user_id", user.id)
      .single();

    if (!interview) {
      return NextResponse.json({ error: "Interview not found" }, { status: 404 });
    }

    const questions = Array.isArray(interview.questions) ? interview.questions : [];
    if (questionIndex >= questions.length) {
      return NextResponse.json({ error: "Invalid question index" }, { status: 400 });
    }

    // Check user plan and generate feedback + follow-up in parallel for Pro
    const { data: profile } = await serviceClient
      .from("profiles")
      .select("subscription_status")
      .eq("id", user.id)
      .single();

    const isPro = profile?.subscription_status === "pro";

    // Extract company from job title if formatted as "Role at Company"
    const companyMatch = (jobTitle as string)?.match(/\bat\s+(.+)$/i);
    const company = companyMatch ? companyMatch[1].trim() : undefined;

    const [feedback, follow_up_question] = await Promise.all([
      generateFeedback(question, transcript, jobTitle, experienceLevel, company),
      isPro
        ? generateFollowUpQuestion(question, transcript, jobTitle).catch(() => undefined)
        : Promise.resolve(undefined),
    ]);

    // Save answer and mark interview as in_progress
    await Promise.all([
      serviceClient.from("interview_answers").upsert(
        {
          interview_id: interviewId,
          question_index: questionIndex,
          question_text: question,
          transcript,
          feedback,
        },
        { onConflict: "interview_id,question_index" }
      ),
      serviceClient
        .from("interviews")
        .update({ status: "in_progress" })
        .eq("id", interviewId)
        .eq("status", "ready"),
    ]);

    return NextResponse.json({ ...feedback, follow_up_question });
  } catch (error) {
    console.error("Feedback error:", error);
    return NextResponse.json({ error: "Feedback generation failed" }, { status: 500 });
  }
}
