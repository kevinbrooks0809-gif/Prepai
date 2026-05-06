import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "prep.ai — AI-Powered Voice Interview Coach",
  description:
    "Practice interviews with real questions from Glassdoor and Blind. Get instant AI feedback on your answers.",
  keywords: "interview prep, AI interview coach, mock interview, job interview practice",
  openGraph: {
    title: "prep.ai — AI-Powered Voice Interview Coach",
    description: "Practice interviews with real questions. Get brutal honest feedback.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
