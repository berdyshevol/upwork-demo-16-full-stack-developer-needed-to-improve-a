import { redirect } from "next/navigation";
import Header from "@/components/header";
import SettingsForm from "@/components/settings-form";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  return (
    <>
      <Header email={user.email} plan={user.plan} />
      <main className="mx-auto max-w-2xl px-6 py-10">
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Bring your own API key (BYOK). Your key is stored only in this
          browser&apos;s localStorage and used to call the provider directly —
          it&apos;s never sent to our server.
        </p>
        <div className="card mt-6">
          <SettingsForm />
        </div>
      </main>
    </>
  );
}
