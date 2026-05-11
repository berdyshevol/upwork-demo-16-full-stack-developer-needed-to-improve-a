import { NextResponse } from "next/server";
import { createUser } from "@/lib/db";
import { setSession } from "@/lib/session";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body?.email || !body?.password) {
    return NextResponse.json({ error: "Email and password required" }, { status: 400 });
  }
  if (body.password.length < 6) {
    return NextResponse.json({ error: "Password must be ≥ 6 characters" }, { status: 400 });
  }
  try {
    const user = createUser(body.email, body.password);
    await setSession(user.id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message },
      { status: 400 },
    );
  }
}
