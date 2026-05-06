# prep.ai — AI-Powered Voice Interview Coach

Practice interviews with real questions from Glassdoor, Blind, and Reddit. Get brutally honest AI feedback on your answers.

## Tech Stack

- **Next.js 14** (App Router, TypeScript)
- **Tailwind CSS** — minimal, professional design
- **OpenAI GPT-4o** — question generation and feedback
- **OpenAI Whisper** — voice transcription
- **OpenAI TTS** — AI reads questions aloud
- **Google Gemini 1.5 Pro** — searches for real interview questions
- **Supabase** — auth (email + Google OAuth) and database
- **Stripe** — freemium billing ($19/month Pro plan)

## Getting Started

### 1. Clone and install

```bash
git clone <your-repo>
cd prepai
npm install
```

### 2. Set up environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in all values (see below for where to get each one).

### 3. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of `supabase/schema.sql`
3. In **Authentication → Providers**, enable:
   - **Email** (enabled by default)
   - **Google** (add your Google OAuth credentials)
4. In **Authentication → URL Configuration**, add:
   - Site URL: `http://localhost:3000` (or your production URL)
   - Redirect URLs: `http://localhost:3000/auth/callback`
5. Copy your project URL and anon key from **Settings → API**

### 4. Set up Google OAuth (for Supabase)

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create OAuth 2.0 credentials
3. Add `https://<your-supabase-project>.supabase.co/auth/v1/callback` as an authorized redirect URI
4. Add credentials to Supabase Auth settings

### 5. Set up OpenAI

1. Get your API key from [platform.openai.com](https://platform.openai.com)
2. Make sure you have access to `gpt-4o`, `whisper-1`, and `tts-1`

### 6. Set up Google Gemini

1. Get your API key from [Google AI Studio](https://aistudio.google.com)
2. Gemini 1.5 Pro with Google Search grounding is used to find real interview questions

### 7. Set up Stripe

1. Create an account at [stripe.com](https://stripe.com)
2. Create a recurring subscription product: **prep.ai Pro** at **$19/month**
3. Copy the **Price ID** (starts with `price_`)
4. Copy your **Publishable key** and **Secret key**
5. Set up a webhook pointing to `https://your-domain.com/api/stripe/webhook`
   - Events to listen for:
     - `checkout.session.completed`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `invoice.payment_failed`
6. Copy the webhook signing secret

### 8. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 9. Test Stripe webhooks locally

```bash
# Install Stripe CLI
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

---

## Environment Variables

| Variable | Where to get it |
|---|---|
| `OPENAI_API_KEY` | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) |
| `GOOGLE_GEMINI_API_KEY` | [aistudio.google.com](https://aistudio.google.com) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API |
| `STRIPE_SECRET_KEY` | Stripe → Developers → API keys |
| `STRIPE_WEBHOOK_SECRET` | Stripe → Webhooks → Signing secret |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe → Developers → API keys |
| `STRIPE_PRO_PRICE_ID` | Stripe → Products → Price ID |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` (dev) or your domain |

---

## Database Schema

The Supabase schema creates three tables:

- **`profiles`** — user accounts, subscription status, interview count
- **`interviews`** — interview sessions with questions JSON
- **`interview_answers`** — individual answers with transcripts and feedback JSON

Run `supabase/schema.sql` in the Supabase SQL Editor to set everything up including:
- Row Level Security policies
- Auto-create profile trigger on signup
- Indexes for performance

### Monthly reset

Free users get 3 interviews per month. To reset counts on the 1st of each month, call this SQL function via a Supabase cron job or scheduled task:

```sql
SELECT public.reset_monthly_interviews();
```

Set it up in Supabase → Database → Extensions → pg_cron:

```sql
SELECT cron.schedule('reset-monthly-interviews', '0 0 1 * *', 'SELECT public.reset_monthly_interviews()');
```

---

## How It Works

1. **User enters** job title, optional JD, experience level → clicks Start Interview
2. **Gemini 1.5 Pro** searches Google for real questions from Glassdoor, Blind, Reddit
3. **GPT-4o** generates a full set of 7 questions, incorporating real ones + filling gaps
4. **Interview screen** loads — AI reads each question aloud via OpenAI TTS
5. **User records** answer via browser microphone
6. **Whisper** transcribes the recording
7. **GPT-4o** analyzes the transcript and returns scores + written feedback
8. After all 7 questions → **full report** with overall score, best/worst answers, top improvements

---

## Deployment

### Vercel (recommended)

```bash
npm install -g vercel
vercel
```

Add all environment variables in Vercel dashboard → Settings → Environment Variables.

Update `NEXT_PUBLIC_APP_URL` to your production URL.

Update Stripe webhook URL to `https://your-domain.vercel.app/api/stripe/webhook`.

Update Supabase redirect URLs to include your production URL.

---

## Project Structure

```
app/
├── (auth)/login/          # Login page
├── (auth)/signup/         # Signup page
├── auth/callback/         # OAuth callback
├── (dashboard)/
│   ├── home/              # Interview setup (3 inputs + Start)
│   ├── interview/[id]/    # Live interview screen
│   ├── results/[id]/      # Full feedback report
│   ├── history/           # Past interviews
│   └── settings/          # Account + billing
├── api/
│   ├── interviews/        # Create + fetch interviews
│   ├── transcribe/        # Whisper transcription
│   ├── tts/               # OpenAI TTS
│   ├── feedback/          # GPT-4o feedback
│   └── stripe/            # Checkout, portal, webhook
├── page.tsx               # Landing page
components/
├── InterviewSetup.tsx     # The 3-field form
├── InterviewScreen.tsx    # Voice recording + feedback
├── ResultsScreen.tsx      # Full report
├── SettingsClient.tsx     # Account + billing UI
├── DashboardNav.tsx       # Nav bar
└── ScoreBadge.tsx         # Score display
lib/
├── openai.ts              # GPT-4o, Whisper, TTS
├── gemini.ts              # Gemini + Google Search
├── stripe.ts              # Stripe helpers
└── supabase/              # Client + server Supabase clients
```
