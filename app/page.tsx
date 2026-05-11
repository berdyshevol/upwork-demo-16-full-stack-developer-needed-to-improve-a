import { redirect } from "next/navigation";
import Link from "next/link";
import { currentUser } from "@/lib/session";

export default async function Home() {
  const user = await currentUser();
  if (user) redirect("/dashboard");
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-4xl font-bold tracking-tight">DocPilot</h1>
      <p className="mt-4 text-lg text-neutral-600">
        Upload a PDF, get an AI-generated summary with action items in seconds.
        Demo of a production-ready Next.js + Vercel slice — auth, file uploads,
        OpenAI/Anthropic/Google extraction (BYOK), and Stripe-gated Pro tier.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/login" className="btn-primary">
          Sign in
        </Link>
        <Link href="/login?signup=1" className="btn-secondary">
          Create account
        </Link>
      </div>
      <p className="mt-6 text-sm text-neutral-500">
        Demo account: <code>demo@example.com</code> / <code>demo123</code>
      </p>
    </main>
  );
}
