import OpenAI from "openai";

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateQuestionsWithGPT(
  jobTitle: string,
  jobDescription: string,
  experienceLevel: string,
  realQuestions: string[],
  company?: string
): Promise<
  Array<{ id: string; text: string; type: string; source?: string }>
> {
  const realQsText =
    realQuestions.length > 0
      ? `\n\nReal questions candidates were asked (from Glassdoor/Blind/Reddit):\n${realQuestions.map((q, i) => `${i + 1}. ${q}`).join("\n")}`
      : "";

  const fullTitle = company ? `${jobTitle} at ${company}` : jobTitle;

  const prompt = `You are preparing a mock interview for: ${fullTitle} (${experienceLevel} level).
${company ? `Company: ${company}` : ""}
${jobDescription ? `\nJob Description:\n${jobDescription}` : ""}
${realQsText}

Generate exactly 7 interview questions total. Use the real questions above if provided (prioritize them), and fill the rest with realistic questions.

Automatically determine the right mix of behavioral, technical, and situational questions based on the role.

Return a JSON object with this exact structure:
{
  "questions": [
    {
      "id": "q1",
      "text": "Question text here",
      "type": "behavioral",
      "source": "real"
    }
  ]
}

The "type" field must be one of: behavioral, technical, situational.
The "source" field is "real" for questions sourced from Glassdoor/Blind/Reddit, omit it otherwise.

Rules:
- For technical roles (engineer, developer, data): include 3-4 technical questions
- For PM/design/business roles: focus on behavioral and situational
- For senior roles: include more strategic and leadership questions
- Questions should be specific to the company and role when possible
- Return exactly 7 questions in the array`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
    temperature: 0.7,
  });

  const content = response.choices[0].message.content || "{}";
  const parsed = JSON.parse(content);

  const questions = Array.isArray(parsed.questions)
    ? parsed.questions
    : Array.isArray(parsed)
    ? parsed
    : [];

  return questions.slice(0, 7);
}

export async function generateFeedback(
  question: string,
  transcript: string,
  jobTitle: string,
  experienceLevel: string,
  company?: string
): Promise<{
  overall_score: number;
  clarity_score: number;
  confidence_score: number;
  delivery_score: number;
  depth_score: number;
  impact_score: number;
  ideal_answer: string;
  what_went_well: string[];
  what_to_improve: string[];
  filler_words: { count: number; words: Record<string, number> };
  pace: "too_fast" | "good" | "too_slow";
}> {
  const fillerWordsList = [
    "um",
    "uh",
    "like",
    "you know",
    "basically",
    "literally",
    "actually",
    "so",
    "right",
    "okay",
    "well",
    "hmm",
  ];

  const fillerCounts: Record<string, number> = {};
  const lowerTranscript = transcript.toLowerCase();
  let totalFillers = 0;

  for (const word of fillerWordsList) {
    const regex = new RegExp(`\\b${word}\\b`, "gi");
    const matches = lowerTranscript.match(regex);
    if (matches && matches.length > 0) {
      fillerCounts[word] = matches.length;
      totalFillers += matches.length;
    }
  }

  // Estimate pace: ~130 words/min is good pace for a ~60s answer
  const wordCount = transcript.split(/\s+/).filter(Boolean).length;
  let pace: "too_fast" | "good" | "too_slow" = "good";
  if (wordCount < 50) pace = "too_slow";
  else if (wordCount > 200) pace = "too_fast";

  const context = company ? `${jobTitle} at ${company}` : jobTitle;

  const prompt = `You are an experienced interviewer who genuinely wants to help candidates improve.

Your job is to evaluate honestly AND helpfully. Be direct about gaps, but respectful and constructive.

TONE GUIDELINES:
- Be specific: Reference what they actually said, not generic advice
- Be honest: Don't inflate scores or hide real gaps
- Be constructive: Frame improvements as "what would make this stronger" not "what you did wrong"
- Be professional: No sarcasm, condescension, or harsh language
- Be encouraging where earned: Acknowledge real strengths genuinely
- Think like a senior colleague giving honest feedback over coffee, not a harsh critic

CONTEXT:
Role: ${context} (${experienceLevel} level)
Question: "${question}"
Candidate's answer: "${transcript}"

Evaluate this answer and return ONLY valid JSON with this exact structure:
{
  "overall_score": <1-10>,
  "clarity_score": <1-10>,
  "confidence_score": <1-10>,
  "delivery_score": <1-10>,
  "depth_score": <1-10>,
  "impact_score": <1-10>,
  "ideal_answer": "<2-4 sentence example of a strong answer for this question and role>",
  "what_went_well": ["specific strength 1", "specific strength 2"],
  "what_to_improve": ["constructive improvement 1", "constructive improvement 2"]
}

SCORING GUIDE:
- 7-10: Strong answer with minor room for improvement
- 4-6: Solid foundation but missing key elements
- 1-3: Needs significant work
Be honest with scores — don't inflate or deflate.

FIELD RULES:
- overall_score: holistic quality — does this answer land?
- clarity_score: how clear, structured, and easy to follow was it?
- confidence_score: how assured and decisive did it sound?
- delivery_score: communication effectiveness — concrete examples, specificity, flow
- depth_score: how substantive and insightful vs. surface-level?
- impact_score: would this impress a real interviewer for this role?
- ideal_answer: write a realistic 2-4 sentence example of a strong answer${company ? ` tailored to ${company}` : ""}. Make it concrete and specific to the question.
- what_went_well: 1-2 genuine, specific strengths referencing what they actually said. Skip this if nothing was strong — don't fabricate praise.
- what_to_improve: 1-2 specific, actionable suggestions framed as "what would make this stronger." Reference the actual gap in their answer.`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
    temperature: 0.3,
  });

  const content = response.choices[0].message.content || "{}";
  const scores = JSON.parse(content);

  return {
    ...scores,
    ideal_answer: scores.ideal_answer || "",
    filler_words: { count: totalFillers, words: fillerCounts },
    pace,
  };
}

export async function generateFollowUpQuestion(
  question: string,
  answer: string,
  jobTitle: string
): Promise<string> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "user",
        content: `You are an interviewer conducting a mock interview for a ${jobTitle} role.

The candidate was asked: "${question}"
Their answer was: "${answer}"

Generate ONE natural follow-up question based on their specific answer. The follow-up should:
- Dig deeper into something they mentioned
- Clarify something vague or generic they said
- Challenge them to provide a concrete example if they were too abstract
- Or probe a strength they showed to understand it better

Return ONLY the follow-up question, nothing else. No preamble, no explanation.`,
      },
    ],
    temperature: 0.7,
    max_tokens: 150,
  });

  return response.choices[0].message.content?.trim() || "";
}

export async function textToSpeech(text: string): Promise<Buffer> {
  const response = await openai.audio.speech.create({
    model: "tts-1",
    voice: "alloy",
    input: text,
    speed: 0.95,
  });

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

export async function transcribeAudio(audioBuffer: Buffer): Promise<string> {
  const file = new File([new Uint8Array(audioBuffer)], "audio.webm", { type: "audio/webm" });

  const response = await openai.audio.transcriptions.create({
    file,
    model: "whisper-1",
    language: "en",
  });

  return response.text;
}
