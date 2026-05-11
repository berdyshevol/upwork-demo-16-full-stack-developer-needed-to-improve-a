import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getUserById } from "./db";
import type { User } from "./types";

const SECRET = "demo-session-secret-not-sensitive";
const COOKIE = "sid";

function sign(payload: string): string {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("hex").slice(0, 32);
}

function encode(userId: string): string {
  return `${userId}.${sign(userId)}`;
}

function decode(token: string): string | null {
  const idx = token.indexOf(".");
  if (idx === -1) return null;
  const userId = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  if (sign(userId) !== sig) return null;
  return userId;
}

export async function setSession(userId: string): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE, encode(userId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (!raw) return null;
  const userId = decode(raw);
  if (!userId) return null;
  return getUserById(userId) ?? null;
}

export async function requireUser(): Promise<User> {
  const u = await currentUser();
  if (!u) throw new Error("Not authenticated");
  return u;
}
