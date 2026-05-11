import { redirect } from "next/navigation";
import Header from "@/components/header";
import DashboardClient from "@/components/dashboard-client";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const user = await currentUser();
  if (!user) redirect("/login");
  return (
    <>
      <Header email={user.email} plan={user.plan} />
      <DashboardClient userId={user.id} />
    </>
  );
}
