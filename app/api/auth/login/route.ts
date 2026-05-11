import { NextResponse } from "next/server";
import { getUserByEmail, hashPassword } from "@/lib/db";
import { setSession } from "@/lib/session";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body?.email || !body?.password) {
    return NextResponse.json({ error: "Email and password required" }, { status: 400 });
  }
  const user = getUserByEmail(body.email);
  if (!user || user.passwordHash !== hashPassword(body.password)) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }
  await setSession(user.id);
  return NextResponse.json({ ok: true, user: { id: user.id, email: user.email } });
}
