import { NextResponse } from "next/server";
import { createDocument, listDocuments } from "@/lib/db";
import { currentUser } from "@/lib/session";

export const runtime = "nodejs";

const MAX_BYTES = 5 * 1024 * 1024;

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  return NextResponse.json({ documents: listDocuments(user.id) });
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
  }

  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) {
    return NextResponse.json({ error: "File must be a PDF." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "File is larger than 5 MB." },
      { status: 400 },
    );
  }

  const buf = Buffer.from(await file.arrayBuffer());
  // Naive extractor: pull printable runs of text from the PDF bytes.
  // Good enough for the demo (text-based PDFs); production would use pdf-parse.
  const printable = buf
    .toString("utf8")
    .replace(/[^\x20-\x7E\n]+/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !/^[%@#$^&*()_+\-=[\]{}|\\:";'<>?,./~`]+$/.test(w))
    .join(" ")
    .slice(0, 12_000);

  const text = printable || "No extractable text found in PDF.";

  const doc = createDocument({
    userId: user.id,
    filename: file.name,
    size: file.size,
    status: "processing",
    text,
    summary: null,
  });
  return NextResponse.json({ id: doc.id, text });
}
