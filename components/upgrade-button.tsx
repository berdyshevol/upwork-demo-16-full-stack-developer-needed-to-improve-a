"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function UpgradeButton({ email }: { email: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function start() {
    setBusy(true);
    const res = await fetch("/api/billing/checkout", { method: "POST" });
    const data = await res.json();
    if (data?.url) {
      router.push(data.url + `?email=${encodeURIComponent(email)}`);
    } else {
      setBusy(false);
    }
  }

  return (
    <button onClick={start} className="btn-primary" disabled={busy}>
      {busy ? "Redirecting..." : "Upgrade to Pro — $19/mo"}
    </button>
  );
}
