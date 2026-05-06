import { NextResponse } from "next/server";
import { openai } from "@/lib/openai";

export async function POST(request: Request) {
  try {
    const { jobDescription } = await request.json();

    if (!jobDescription || jobDescription.trim().length < 50) {
      return NextResponse.json({ level: null });
    }

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: `Analyze this job description and determine the experience level required.
Return ONLY one of these four words: junior, mid, senior, staff

Signals:
- junior: 0-2 years, entry level, new grad, associate, no prior experience required
- mid: 3-5 years, some experience, no leadership required
- senior: 5-10 years, lead projects, mentor others, owns significant scope
- staff: 10+ years, principal, staff engineer, director, vp, sets technical direction

Job description:
${jobDescription.slice(0, 2000)}`,
        },
      ],
      temperature: 0,
      max_tokens: 10,
    });

    const raw = response.choices[0].message.content?.trim().toLowerCase() || "";
    const level = ["junior", "mid", "senior", "staff"].find((l) => raw.includes(l)) || null;

    return NextResponse.json({ level });
  } catch (error) {
    console.error("Level detection error:", error);
    return NextResponse.json({ level: null });
  }
}
