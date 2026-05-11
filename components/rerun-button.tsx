"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { readByok, summarize } from "@/lib/llm";

export default function RerunButton({
  docId,
  text,
  enabled,
}: {
  docId: string;
  text: string;
  enabled: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function rerun() {
    setBusy(true);
    try {
      const byok = readByok();
      const summary = await summarize(text, { byok, long: true });
      await fetch(`/api/documents/${docId}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ summary }),
      });
      router.refresh();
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
