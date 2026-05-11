import { NextResponse } from "next/server";
import { getUserByEmail, updateUser } from "@/lib/db";

export const runtime = "nodejs";

// Mock Stripe webhook: accepts a checkout.session.completed-like payload
// and flips the targeted user's plan to "pro".
// In production we'd verify the Stripe-Signature header here.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ ok: false, error: "invalid body" }, { status: 400 });
  }

  if (body.type !== "checkout.session.completed") {
    // Acknowledge unrelated events without crashing — matches Stripe's expected behavior.
    return NextResponse.json({ ok: true, ignored: true });
  }

  const email: string | undefined = body?.data?.object?.customer_email;
  if (!email) {
    return NextResponse.json({ ok: false, error: "missing email" }, { status: 400 });
  }
  const user = getUserByEmail(email);
  if (!user) {
    return NextResponse.json({ ok: false, error: "user not found" }, { status: 404 });
  }
  updateUser(user.id, {
    plan: "pro",
    stripeCustomerId: body?.data?.object?.customer ?? `cus_mock_${user.id.slice(0, 6)}`,
  });
  return NextResponse.json({ ok: true });
}
