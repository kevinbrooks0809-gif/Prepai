import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white">
      <nav className="border-b border-gray-100 px-6 py-4">
        <Link href="/" className="text-xl font-semibold text-gray-900">
          prep<span className="text-[#1a56db]">.ai</span>
        </Link>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Privacy Policy</h1>
        <p className="text-sm text-gray-400 mb-10">Last updated: May 2025</p>

        <div className="space-y-8 text-gray-700 leading-relaxed">
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">1. What We Collect</h2>
            <p className="mb-3">When you use prep.ai, we collect:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li><strong>Account information</strong> — email address, name, and authentication provider (email/Google)</li>
              <li><strong>Interview data</strong> — job titles, job descriptions you paste, audio recordings, transcripts, and AI-generated feedback</li>
              <li><strong>Billing information</strong> — subscription status. Payment details are processed by Stripe and never stored on our servers</li>
              <li><strong>Usage data</strong> — interview count, timestamps, and experience level preferences</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">2. How We Use Your Data</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>To provide and improve the interview practice Service</li>
              <li>To generate AI feedback on your answers</li>
              <li>To manage your subscription and billing</li>
              <li>To send transactional emails (account confirmation, billing receipts)</li>
            </ul>
            <p className="mt-3">
              We do not sell your personal data to third parties. We do not use your audio recordings or transcripts to train AI models.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">3. Third-Party Services</h2>
            <p className="mb-3">We use the following third-party providers to operate the Service:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li><strong>OpenAI</strong> — processes your transcripts and generates feedback. Subject to <a href="https://openai.com/policies/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-[#1a56db] hover:underline">OpenAI&apos;s Privacy Policy</a></li>
              <li><strong>Google (Gemini)</strong> — generates interview questions. Subject to <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-[#1a56db] hover:underline">Google&apos;s Privacy Policy</a></li>
              <li><strong>Supabase</strong> — stores your account and interview data in a secure, SOC 2 compliant database</li>
              <li><strong>Stripe</strong> — processes subscription payments. Subject to <a href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer" className="text-[#1a56db] hover:underline">Stripe&apos;s Privacy Policy</a></li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">4. Audio Recordings</h2>
            <p>
              Audio recordings you make during interviews are sent directly to OpenAI Whisper for transcription and are not stored on our servers. Only the resulting text transcript is stored. We do not listen to, review, or retain your audio.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">5. Data Retention</h2>
            <p>
              We retain your account data and interview history for as long as your account is active. You can delete your account and all associated data at any time from the Settings page. Deletion is permanent and irreversible.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">6. Your Rights</h2>
            <p className="mb-2">You have the right to:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Access the data we hold about you</li>
              <li>Delete your account and all associated data</li>
              <li>Export your interview history</li>
              <li>Opt out of any marketing communications</li>
            </ul>
            <p className="mt-3">
              To exercise these rights, email us at{" "}
              <a href="mailto:support@prep.ai" className="text-[#1a56db] hover:underline">support@prep.ai</a>{" "}
              or use the account deletion feature in Settings.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">7. Cookies</h2>
            <p>
              We use only essential session cookies required for authentication. We do not use advertising or tracking cookies.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">8. Security</h2>
            <p>
              All data is encrypted in transit (HTTPS) and at rest. We use Row Level Security in our database to ensure users can only access their own data. We follow industry-standard security practices.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">9. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy occasionally. We will notify you of material changes via email. Continued use of the Service constitutes acceptance of the updated policy.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">10. Contact</h2>
            <p>
              Questions? Email us at{" "}
              <a href="mailto:support@prep.ai" className="text-[#1a56db] hover:underline">
                support@prep.ai
              </a>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
