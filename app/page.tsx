import Link from "next/link";
import { CheckCircle, Mic, Brain, BarChart3, ArrowRight, Zap } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="text-xl font-semibold text-gray-900">
            prep<span className="text-[#1a56db]">.ai</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-gray-600 hover:text-gray-900 text-sm font-medium transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="btn-primary text-sm py-2 px-4 rounded-lg"
            >
              Get started free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 pt-24 pb-20 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-[#1a56db] text-sm font-medium px-4 py-2 rounded-full mb-8">
            <Zap className="w-4 h-4" />
            Real questions from Glassdoor, Blind &amp; Reddit
          </div>
          <h1 className="text-5xl font-bold text-gray-900 leading-tight mb-6">
            Interview prep that actually
            <br />
            <span className="text-[#1a56db]">prepares you</span>
          </h1>
          <p className="text-xl text-gray-500 mb-10 leading-relaxed">
            Practice with real questions candidates were asked at your target company.
            Get brutally honest AI feedback on every answer.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/signup" className="btn-primary text-base py-3 px-8 rounded-lg inline-flex items-center gap-2 w-full sm:w-auto justify-center">
              Start practicing free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="#how-it-works" className="btn-secondary text-base py-3 px-8 rounded-lg w-full sm:w-auto text-center">
              See how it works
            </Link>
          </div>
          <p className="text-sm text-gray-400 mt-4">3 free interviews per month. No credit card required.</p>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="px-6 py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">
            Dead simple. No setup.
          </h2>
          <p className="text-center text-gray-500 mb-16">
            Three inputs. One button. Full mock interview in seconds.
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-[#1a56db] text-white rounded-xl flex items-center justify-center text-xl font-bold mx-auto mb-4">
                1
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Enter your target role</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                Job title, optional job description, and experience level. That&apos;s it.
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-[#1a56db] text-white rounded-xl flex items-center justify-center text-xl font-bold mx-auto mb-4">
                2
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">AI builds your interview</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                Gemini searches Glassdoor, Blind, and Reddit for real questions candidates were asked. GPT-4o fills gaps and decides the right mix.
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-[#1a56db] text-white rounded-xl flex items-center justify-center text-xl font-bold mx-auto mb-4">
                3
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Answer and get feedback</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                Speak your answers. Whisper transcribes them. Get instant scores, filler word counts, and direct coaching.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-20">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-16">
            Everything you need. Nothing you don&apos;t.
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            <FeatureCard
              icon={<Brain className="w-5 h-5 text-[#1a56db]" />}
              title="Real questions, not generic ones"
              description="Gemini searches Glassdoor, Blind, Reddit, and LeetCode for questions real candidates reported being asked — for your specific company and role."
            />
            <FeatureCard
              icon={<Mic className="w-5 h-5 text-[#1a56db]" />}
              title="Voice-first interview experience"
              description="AI reads questions aloud. You answer by speaking. Whisper transcribes your answer. Feels like a real interview."
            />
            <FeatureCard
              icon={<BarChart3 className="w-5 h-5 text-[#1a56db]" />}
              title="Brutal, specific feedback"
              description="Scores for clarity, confidence, and delivery. Filler word detection. Direct coaching on exactly what to fix — no softening."
            />
            <FeatureCard
              icon={<Zap className="w-5 h-5 text-[#1a56db]" />}
              title="No decisions to make"
              description="AI automatically decides question types, question count, and interview structure based on your role. Just click Start."
            />
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="px-6 py-20 bg-gray-50">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Pricing</h2>
          <p className="text-center text-gray-500 mb-12">Start free. Upgrade when you need more.</p>
          <div className="grid md:grid-cols-2 gap-6">
            <PricingCard
              plan="Free"
              price="$0"
              period="forever"
              features={[
                "3 interviews per month",
                "7 questions per interview",
                "Basic scores (overall 1–10)",
                "Answer transcripts",
              ]}
              cta="Get started"
              ctaHref="/signup"
              primary={false}
            />
            <PricingCard
              plan="Pro"
              price="$19"
              period="per month"
              features={[
                "Unlimited interviews",
                "Role-specific questions from real interview patterns",
                "Follow-up questions after every answer",
                "Full feedback on every answer",
                "Filler word detection",
                "Pace and tone analysis",
                "Interview history",
                "Priority support",
              ]}
              cta="Start with Pro"
              ctaHref="/signup?plan=pro"
              primary={true}
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-12 border-t border-gray-100">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-xl font-semibold text-gray-900">
            prep<span className="text-[#1a56db]">.ai</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/terms" className="text-sm text-gray-400 hover:text-gray-600 transition-colors">
              Terms
            </Link>
            <Link href="/privacy" className="text-sm text-gray-400 hover:text-gray-600 transition-colors">
              Privacy
            </Link>
            <p className="text-sm text-gray-400">
              © {new Date().getFullYear()} prep.ai
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-4">
      <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div>
        <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
        <p className="text-gray-500 text-sm leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

function PricingCard({
  plan,
  price,
  period,
  features,
  cta,
  ctaHref,
  primary,
}: {
  plan: string;
  price: string;
  period: string;
  features: string[];
  cta: string;
  ctaHref: string;
  primary: boolean;
}) {
  return (
    <div
      className={`rounded-xl p-8 ${
        primary
          ? "bg-[#1a56db] text-white"
          : "bg-white border border-gray-200 text-gray-900"
      }`}
    >
      <div className="mb-6">
        <p className={`text-sm font-medium mb-2 ${primary ? "text-blue-200" : "text-gray-500"}`}>
          {plan}
        </p>
        <div className="flex items-baseline gap-1">
          <span className="text-4xl font-bold">{price}</span>
          <span className={`text-sm ${primary ? "text-blue-200" : "text-gray-500"}`}>
            /{period}
          </span>
        </div>
      </div>
      <ul className="space-y-3 mb-8">
        {features.map((f) => (
          <li key={f} className="flex items-center gap-2 text-sm">
            <CheckCircle
              className={`w-4 h-4 flex-shrink-0 ${primary ? "text-blue-200" : "text-[#1a56db]"}`}
            />
            {f}
          </li>
        ))}
      </ul>
      <Link
        href={ctaHref}
        className={`block text-center py-3 rounded-lg font-medium transition-colors ${
          primary
            ? "bg-white text-[#1a56db] hover:bg-blue-50"
            : "bg-[#1a56db] text-white hover:bg-blue-700"
        }`}
      >
        {cta}
      </Link>
    </div>
  );
}
