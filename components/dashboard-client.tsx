"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import UploadForm from "./upload-form";
import { listClientDocs } from "@/lib/storage";
import type { Document } from "@/lib/types";

export default function DashboardClient({ userId }: { userId: string }) {
  const [docs, setDocs] = useState<Document[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const refresh = () => setDocs(listClientDocs(userId));
    refresh();
    setReady(true);
    window.addEventListener("docs-changed", refresh);
    return () => window.removeEventListener("docs-changed", refresh);
  }, [userId]);

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="text-2xl font-bold tracking-tight">Your documents</h1>
      <p className="mt-1 text-sm text-neutral-600">
        Upload PDFs, get AI-generated summaries with action items.
      </p>

      <div className="mt-6">
        <UploadForm userId={userId} />
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Past uploads</h2>
        {!ready ? null : docs.length === 0 ? (
          <p className="mt-3 text-sm text-neutral-500">
            No documents yet. Upload a PDF above to get started.
          </p>
        ) : (
          <div className="mt-3 overflow-hidden rounded-lg border border-neutral-200 bg-white">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50 text-left">
                <tr>
                  <th className="px-4 py-2 font-medium">Filename</th>
                  <th className="px-4 py-2 font-medium">Status</th>
                  <th className="px-4 py-2 font-medium">Uploaded</th>
                  <th className="px-4 py-2 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {docs.map((d) => (
                  <tr
                    key={d.id}
                    aria-label={d.filename}
                    className="border-t border-neutral-200"
                  >
                    <td className="px-4 py-3">{d.filename}</td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          "badge " +
                          (d.status === "done"
                            ? "bg-emerald-100 text-emerald-700"
                            : d.status === "failed"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-700")
                        }
                      >
                        {d.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-neutral-600">
                      {new Date(d.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/dashboard/${d.id}`}
                        className="text-sm font-medium text-black underline-offset-2 hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
