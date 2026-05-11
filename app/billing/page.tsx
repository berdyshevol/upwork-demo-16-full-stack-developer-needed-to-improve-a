import { redirect } from "next/navigation";
import Header from "@/components/header";
import UpgradeButton from "@/components/upgrade-button";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const sp = await searchParams;

  return (
    <>
      <Header email={user.email} plan={user.plan} />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="text-2xl font-bold tracking-tight">Billing</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Powered by Stripe Checkout (test mode). Use card{" "}
          <code>4242 4242 4242 4242</code> with any future expiry and any CVC.
        </p>

        {sp?.status === "success" && (
          <p className="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            Payment confirmed. Your account is now on the Pro plan.
          </p>
        )}

        <div className="card mt-6">
          <p className="text-sm">
            Current plan:{" "}
            <strong>
              <span data-testid="plan">{user.plan === "pro" ? "Pro" : "Free"}</span>
            </strong>
          </p>
          {user.plan === "pro" ? (
            <p className="mt-4 text-sm text-emerald-700">
              You have access to the extended-prompt extraction on document
              detail pages.
            </p>
          ) : (
            <div className="mt-4">
              <UpgradeButton email={user.email} />
            </div>
          )}
        </div>
      </main>
    </>
  );
}
