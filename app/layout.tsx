import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: {
    default: "HuntJob - AI-Powered Job Applier",
    template: "%s | HuntJob",
  },
  description:
    "HuntJob uses AI to find, match, and automatically apply to jobs that fit your profile. Land your dream job faster with AI-powered cover letters, resume tailoring, and auto-apply.",
  keywords: ["job search", "AI jobs", "auto apply", "job applier", "career", "resume"],
  authors: [{ name: "HuntJob" }],
  openGraph: {
    title: "HuntJob - AI-Powered Job Applier",
    description: "Find your dream job with AI. Auto-apply, match scoring, and more.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
