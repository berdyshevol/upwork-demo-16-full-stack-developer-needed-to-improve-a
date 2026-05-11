import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DocPilot — AI document workflow demo",
  description:
    "Upload a PDF, get an AI-generated summary with action items. Stripe-gated Pro features.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
