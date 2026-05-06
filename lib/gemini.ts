import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY!);

export async function findRealInterviewQuestions(
  jobRole: string,
  company: string,
  jobDescription?: string
): Promise<string[]> {
  const companyContext = company ? ` at ${company}` : "";

  const prompt = `Search Glassdoor, Blind, Reddit (r/cscareerquestions, r/interviews, r/jobs), and job forums for real interview questions that candidates reported being asked for ${jobRole}${companyContext} roles.
${jobDescription ? `\nJob description context: ${jobDescription.slice(0, 400)}` : ""}

Find 6 specific questions from actual candidate reports. Prioritize:
- Questions unique to this role${company ? ` and company` : ""}
- Behavioral, technical, and situational questions actually asked in interviews
- Questions specific enough to be clearly role-targeted (not generic "tell me about yourself")

Return ONLY a valid JSON array of exactly 6 question strings. No markdown, no explanation, no citation markers — just the raw array:
["question 1", "question 2", "question 3", "question 4", "question 5", "question 6"]`;

  // Primary path: Gemini with live Google Search grounding
  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      tools: [{ googleSearchRetrieval: {} }],
    });

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // Grounding adds citation markers like [1][2] — strip them before parsing
    const cleaned = text.replace(/\[\d+\]/g, "").trim();
    const jsonMatch = cleaned.match(/\[[\s\S]*?\]/);

    if (jsonMatch) {
      const questions = JSON.parse(jsonMatch[0]);
      const valid = Array.isArray(questions)
        ? questions.filter((q): q is string => typeof q === "string" && q.trim().length > 15)
        : [];
      if (valid.length >= 3) return valid.slice(0, 6);
    }
  } catch (searchError) {
    // Search grounding unavailable on this API tier — fall through to fallback
    console.warn("Gemini search grounding unavailable:", (searchError as Error).message);
  }

  // Fallback: use model knowledge without live search
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    const jsonMatch = text.match(/\[[\s\S]*?\]/);
    if (!jsonMatch) return [];

    const questions = JSON.parse(jsonMatch[0]);
    return Array.isArray(questions)
      ? questions.filter((q): q is string => typeof q === "string" && q.trim().length > 10).slice(0, 6)
      : [];
  } catch (error) {
    console.error("Gemini fallback error:", error);
    return [];
  }
}
