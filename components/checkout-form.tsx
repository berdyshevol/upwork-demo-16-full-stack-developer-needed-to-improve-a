"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CheckoutForm({ email }: { email: string }) {
  const router = useRouter();
  const [card, setCard] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function normalize(s: string) {
    return s.replace(/[\s-]/g, "");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const num = normalize(card);
    if (!/^\d{15,16}$/.test(num)) {
      setError("Enter a 15–16 digit card number.");
      return;
    }
    if (!/^\d{2}\/\d{2}$/.test(expiry.trim())) {
      setError("Expiry must be MM/YY.");
      return;
    }
    if (!/^\d{3,4}$/.test(cvc.trim())) {
      setError("CVC must be 3–4 digits.");
      return;
    }
    if (num !== "4242424242424242") {
      setError("Use Stripe test card 4242 4242 4242 4242.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/stripe/webhook", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          type: "checkout.session.completed",
          data: {
            object: {
              customer_email: email,
              customer: `cus_test_${Date.now()}`,
            },
          },
        }),
      });
      if (!res.ok) {
        setError("Checkout failed (webhook rejected).");
        setBusy(false);
        return;
      }
      router.push("/billing?status=success");
      router.refresh();
    } catch (err) {
      setError(String(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium" htmlFor="card">
          Card number
        </label>
        <input
          id="card"
          className="input"
          inputMode="numeric"
          autoComplete="cc-number"
          value={card}
          onChange={(e) => setCard(e.target.value)}
          placeholder="4242 4242 4242 4242"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="expiry">
            Expiry
          </label>
          <input
            id="expiry"
            className="input"
            value={expiry}
            onChange={(e) => setExpiry(e.target.value)}
            placeholder="MM/YY"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="cvc">
            CVC
          </label>
          <input
            id="cvc"
            className="input"
            value={cvc}
            onChange={(e) => setCvc(e.target.value)}
            placeholder="123"
          />
        </div>
      </div>
      {error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <button type="submit" className="btn-primary w-full" disabled={busy}>
        {busy ? "Confirming..." : "Pay $19"}
      </button>
    </form>
  );
}
