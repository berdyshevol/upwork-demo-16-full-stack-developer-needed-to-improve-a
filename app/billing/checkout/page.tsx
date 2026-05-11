import { redirect } from "next/navigation";
import Header from "@/components/header";
import CheckoutForm from "@/components/checkout-form";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const sp = await searchParams;
  return (
    <>
      <Header email={user.email} plan={user.plan} />
      <main className="mx-auto max-w-md px-6 py-10">
        <h1 className="text-2xl font-bold tracking-tight">
          Stripe Checkout <span className="text-sm font-normal text-neutral-500">(test mode)</span>
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Card <code>4242 4242 4242 4242</code> · any future expiry · any CVC.
        </p>
        <div className="card mt-6">
          <CheckoutForm email={sp?.email ?? user.email} />
        </div>
      </main>
    </>
  );
}
