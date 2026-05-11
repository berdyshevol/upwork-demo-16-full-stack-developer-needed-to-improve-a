import LoginForm from "@/components/login-form";
import { currentUser } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ signup?: string }>;
}) {
  const user = await currentUser();
  if (user) redirect("/dashboard");
  const sp = await searchParams;
  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <h1 className="text-3xl font-bold tracking-tight">DocPilot</h1>
      <p className="mt-2 text-sm text-neutral-600">
        Sign in to upload PDFs and view AI-generated summaries.
      </p>
      <div className="card mt-6">
        <LoginForm initialMode={sp?.signup ? "signup" : "signin"} />
      </div>
      <p className="mt-6 text-xs text-neutral-500">
        Seeded demo account: <code>demo@example.com</code> / <code>demo123</code>
      </p>
    </main>
  );
}
