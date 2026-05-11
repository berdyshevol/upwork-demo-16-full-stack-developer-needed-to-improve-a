import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import Header from "@/components/header";
import RerunButton from "@/components/rerun-button";
import { getDocument } from "@/lib/db";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function DocumentDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await currentUser();
  if (!user) redirect("/login");
  const doc = getDocument(id);
  if (!doc || doc.userId !== user.id) notFound();
  return (
    <>
      <Header email={user.email} plan={user.plan} />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <Link href="/dashboard" className="text-sm text-neutral-600 hover:underline">
          ← Back to dashboard
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight">{doc.filename}</h1>
        <p className="mt-1 text-xs text-neutral-500">
          Uploaded {new Date(doc.createdAt).toLocaleString()} ·{" "}
          {(doc.size / 1024).toFixed(1)} KB · status: {doc.status}
        </p>

        {doc.status === "failed" && (
          <p className="mt-6 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            Extraction failed: {doc.error}
          </p>
        )}

        {doc.summary && (
          <section className="mt-6 space-y-6">
            <div className="card">
              <h2 className="text-lg font-semibold">Summary</h2>
              <p className="mt-1 text-sm text-neutral-500">
                {doc.summary.mock ? (
                  <span>
                    Mock summary (no live AI). Set a key in Settings to use a real model.
                  </span>
                ) : (
                  <span>Live AI summary via your BYOK provider.</span>
                )}
              </p>
              <p className="mt-3 text-base font-medium">{doc.summary.title}</p>
            </div>

            <div className="card">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-600">
                Key points
              </h3>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
                {doc.summary.keyPoints.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>

            <div className="card">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-600">
                Action items
              </h3>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
                {doc.summary.actionItems.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>

            <div className="card">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-600">
                Pro feature: re-run with extended prompt
              </h3>
              <p className="mt-2 text-sm text-neutral-600">
                {user.plan === "pro"
                  ? "Available — runs a deeper analysis using a longer prompt."
                  : "Locked. Upgrade on the Billing page to enable."}
              </p>
              <div className="mt-3">
                <RerunButton
                  docId={doc.id}
                  text={doc.text}
                  enabled={user.plan === "pro"}
                />
              </div>
            </div>
          </section>
        )}
      </main>
    </>
  );
}
