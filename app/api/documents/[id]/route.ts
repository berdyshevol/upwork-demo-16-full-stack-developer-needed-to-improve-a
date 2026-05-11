import { NextResponse } from "next/server";
import { getDocument, updateDocument } from "@/lib/db";
import { currentUser } from "@/lib/session";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  const { id } = await params;
  const doc = getDocument(id);
  if (!doc || doc.userId !== user.id) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  return NextResponse.json({ document: doc });
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  const { id } = await params;
  const doc = getDocument(id);
  if (!doc || doc.userId !== user.id) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  const body = await req.json().catch(() => null);
  if (body?.error) {
    const updated = updateDocument(id, { status: "failed", error: String(body.error) });
    return NextResponse.json({ document: updated });
  }
  if (!body?.summary) {
    return NextResponse.json({ error: "summary required" }, { status: 400 });
  }
  const updated = updateDocument(id, { summary: body.summary, status: "done" });
  return NextResponse.json({ document: updated });
}
