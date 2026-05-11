import { redirect } from "next/navigation";
import Header from "@/components/header";
import DocDetailClient from "@/components/doc-detail-client";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function DocumentDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await currentUser();
  if (!user) redirect("/login");
  return (
    <>
      <Header email={user.email} plan={user.plan} />
      <DocDetailClient userId={user.id} userPlan={user.plan} docId={id} />
    </>
  );
}
