"use client";

import { useEffect, useRef, useState } from "react";
import { readByok, summarize } from "@/lib/llm";
import { saveClientDoc } from "@/lib/storage";
import type { Document } from "@/lib/types";

const MAX_BYTES = 5 * 1024 * 1024;

export default function UploadForm({ userId }: { userId: string }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [hasKey, setHasKey] = useState<boolean | null>(null);

  useEffect(() => {
    setHasKey(!!readByok());
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setError("Choose a file to upload.");
      return;
    }
    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setError("File must be a PDF.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("File is larger than 5 MB.");
      return;
    }

    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/documents", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed");
        return;
      }

      const byok = readByok();
      let summary;
      let status: Document["status"] = "done";
      let errorMsg: string | undefined;
      try {
        summary = await summarize(data.text || file.name, { byok, long: false });
      } catch (e) {
        status = "failed";
        errorMsg = String(e);
        summary = null;
      }

      const doc: Document = {
        id: data.id,
        userId,
        filename: data.filename ?? file.name,
        size: data.size ?? file.size,
        status,
        text: data.text ?? "",
        summary,
        error: errorMsg,
        createdAt: Date.now(),
      };
      saveClientDoc(userId, doc);

      if (fileRef.current) fileRef.current.value = "";
    } catch (err) {
      setError(String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <h2 className="text-lg font-semibold">Upload a PDF</h2>
      <p className="mt-1 text-sm text-neutral-600">
        Max 5 MB. We&apos;ll extract text and produce a structured summary.
      </p>
      {hasKey === false && (
        <p className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Choose a provider and paste your API key in{" "}
          <a href="/settings" className="font-medium underline">
            Settings
          </a>{" "}
          to enable live AI. Mock summaries will be used until then.
        </p>
      )}
      <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          ref={fileRef}
          type="file"
          accept="application/pdf,.pdf"
          aria-label="PDF file"
          className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-black file:px-3 file:py-2 file:text-sm file:text-white hover:file:bg-neutral-800"
        />
        <button type="submit" className="btn-primary whitespace-nowrap" disabled={busy}>
          {busy ? "Processing..." : "Upload"}
        </button>
      </form>
      {error && (
        <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
