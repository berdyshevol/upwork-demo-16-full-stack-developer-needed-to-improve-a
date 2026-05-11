import { NextResponse } from "next/server";
import { currentUser } from "@/lib/session";

export const runtime = "nodejs";

// Mocks Stripe Checkout — in real code we'd call stripe.checkout.sessions.create
// and redirect to the hosted URL. For the demo we route through our own form.
export async function POST() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  return NextResponse.json({ url: "/billing/checkout" });
}
