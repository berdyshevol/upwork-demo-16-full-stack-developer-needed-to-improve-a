"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Header({ email, plan }: { email: string; plan: "free" | "pro" }) {
  const router = useRouter();
  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }
  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link href="/dashboard" className="text-lg font-semibold">
          DocPilot
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/dashboard" className="text-neutral-700 hover:text-black">
            Dashboard
          </Link>
          <Link href="/billing" className="text-neutral-700 hover:text-black">
            Billing
          </Link>
          <Link href="/settings" className="text-neutral-700 hover:text-black">
            Settings
          </Link>
          <span className="text-neutral-500">{email}</span>
          <span
            className={
              "badge " +
              (plan === "pro" ? "bg-emerald-100 text-emerald-700" : "bg-neutral-100 text-neutral-700")
            }
          >
            {plan === "pro" ? "Pro" : "Free"}
          </span>
          <button onClick={signOut} className="btn-secondary">
            Sign out
          </button>
        </nav>
      </div>
    </header>
  );
}
