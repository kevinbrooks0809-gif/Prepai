export type ExperienceLevel = "junior" | "mid" | "senior" | "staff";

export type InterviewStatus =
  | "generating"
  | "ready"
  | "in_progress"
  | "completed";

export type SubscriptionStatus = "free" | "pro";

export interface Question {
  id: string;
  text: string;
  type: "behavioral" | "technical" | "situational";
  source?: string;
}

export interface AnswerFeedback {
  overall_score: number;
  clarity_score: number;
  confidence_score: number;
  delivery_score: number;
  depth_score: number;
  impact_score: number;
  ideal_answer: string;
  what_went_well: string[];
  what_to_improve: string[];
  filler_words: {
    count: number;
    words: Record<string, number>;
  };
  pace: "too_fast" | "good" | "too_slow";
  transcript: string;
  follow_up_question?: string;
}

export interface InterviewAnswer {
  id: string;
  interview_id: string;
  question_index: number;
  question_text: string;
  transcript: string;
  feedback: AnswerFeedback | null;
  created_at: string;
}

export interface Interview {
  id: string;
  user_id: string;
  job_title: string;
  company_name: string | null;
  job_description: string | null;
  experience_level: ExperienceLevel;
  status: InterviewStatus;
  questions: Question[];
  overall_score: number | null;
  created_at: string;
  answers?: InterviewAnswer[];
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  stripe_customer_id: string | null;
  subscription_status: SubscriptionStatus;
  subscription_id: string | null;
  interviews_this_month: number;
  created_at: string;
}

export interface InterviewReport {
  interview: Interview;
  answers: InterviewAnswer[];
  overall_score: number;
  best_answer: InterviewAnswer | null;
  worst_answer: InterviewAnswer | null;
  top_improvements: string[];
}
