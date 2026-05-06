import { createClient, createServiceClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { findRealInterviewQuestions } from "@/lib/gemini";
import { generateQuestionsWithGPT } from "@/lib/openai";

export async function POST(request: Request) {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { jobTitle, company, jobDescription, experienceLevel } = body;

    if (!jobTitle?.trim()) {
      return NextResponse.json({ error: "Job title is required" }, { status: 400 });
    }

    // Check interview limit for free users
    const serviceClient = createServiceClient();
    const { data: profile } = await serviceClient
      .from("profiles")
      .select("subscription_status, interviews_this_month")
      .eq("id", user.id)
      .single();

    const isPro = profile?.subscription_status === "pro";
    const interviewsThisMonth = profile?.interviews_this_month ?? 0;

    if (!isPro && interviewsThisMonth >= 3) {
      return NextResponse.json(
        { error: "Monthly interview limit reached. Upgrade to Pro for unlimited interviews." },
        { status: 403 }
      );
    }

    const companyName = company?.trim() || "";
    const fullTitle = companyName ? `${jobTitle.trim()} at ${companyName}` : jobTitle.trim();

    // 1. Find real questions via Gemini — Pro users only
    let realQuestions: string[] = [];
    if (isPro) {
      try {
        realQuestions = await findRealInterviewQuestions(
          jobTitle.trim(),
          companyName,
          jobDescription
        );
      } catch (err) {
        console.error("Gemini search failed, continuing with GPT only:", err);
      }
    }

    // 2. Generate full question set with GPT-4o
    const questions = await generateQuestionsWithGPT(
      jobTitle.trim(),
      jobDescription || "",
      experienceLevel || "mid",
      realQuestions,
      companyName || undefined
    );

    // 3. Create interview record
    const { data: interview, error } = await serviceClient
      .from("interviews")
      .insert({
        user_id: user.id,
        job_title: fullTitle,
        company_name: companyName || null,
        job_description: jobDescription || null,
        experience_level: experienceLevel || "mid",
        status: "ready",
        questions,
      })
      .select()
      .single();

    if (error) throw error;

    // 4. Increment interview count for free users
    if (!isPro) {
      await serviceClient
        .from("profiles")
        .update({ interviews_this_month: interviewsThisMonth + 1 })
        .eq("id", user.id);
    }

    return NextResponse.json({ interviewId: interview.id });
  } catch (error) {
    console.error("Interview creation error:", error);
    return NextResponse.json(
      { error: "Failed to create interview" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: interviews } = await supabase
    .from("interviews")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return NextResponse.json({ interviews: interviews || [] });
}
