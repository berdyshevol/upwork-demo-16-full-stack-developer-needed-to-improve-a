"use client";

import { useState } from "react";
import { readByok, summarize } from "@/lib/llm";
import { saveClientDoc } from "@/lib/storage";
import type { Document } from "@/lib/types";

export default function RerunButton({
  userId,
  doc,
  enabled,
}: {
  userId: string;
  doc: Document;
  enabled: boolean;
}) {
  const [busy, setBusy] = useState(false);

  async function rerun() {
    setBusy(true);
    try {
      const byok = readByok();
      const summary = await summarize(doc.text, { byok, long: true });
      saveClientDoc(userId, { ...doc, summary, status: "done" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      className="btn-primary"
      disabled={!enabled || busy}
      onClick={rerun}
    >
      {busy ? "Re-running..." : "Re-run with Pro prompt"}
    </button>
  );
}
