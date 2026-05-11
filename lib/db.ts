import crypto from "node:crypto";
import type { Document, User } from "./types";

type Store = {
  users: Map<string, User>;
  usersByEmail: Map<string, string>;
  documents: Map<string, Document>;
};

// Single shared in-memory store across the Next.js dev/server runtime.
// We attach it to globalThis so HMR / module re-evaluation doesn't wipe it.
const g = globalThis as unknown as { __store?: Store };

function makeStore(): Store {
  return {
    users: new Map(),
    usersByEmail: new Map(),
    documents: new Map(),
  };
}

export function getStore(): Store {
  if (!g.__store) {
    g.__store = makeStore();
    seed(g.__store);
  }
  return g.__store;
}

export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update("demo-salt-v1::" + password).digest("hex");
}

function seed(store: Store) {
  const id = "demo-user";
  const user: User = {
    id,
    email: "demo@example.com",
    passwordHash: hashPassword("demo123"),
    plan: "free",
  };
  store.users.set(id, user);
  store.usersByEmail.set(user.email.toLowerCase(), id);
}

export function getUserByEmail(email: string): User | undefined {
  const s = getStore();
  const id = s.usersByEmail.get(email.toLowerCase());
  return id ? s.users.get(id) : undefined;
}

export function getUserById(id: string): User | undefined {
  return getStore().users.get(id);
}

export function createUser(email: string, password: string): User {
  const s = getStore();
  if (s.usersByEmail.has(email.toLowerCase())) {
    throw new Error("Email already registered");
  }
  const id = crypto.randomUUID();
  const user: User = {
    id,
    email,
    passwordHash: hashPassword(password),
    plan: "free",
  };
  s.users.set(id, user);
  s.usersByEmail.set(email.toLowerCase(), id);
  return user;
}

export function updateUser(id: string, patch: Partial<User>): User | undefined {
  const s = getStore();
  const u = s.users.get(id);
  if (!u) return undefined;
  const next = { ...u, ...patch, id: u.id };
  s.users.set(id, next);
  return next;
}

export function listDocuments(userId: string): Document[] {
  const s = getStore();
  return Array.from(s.documents.values())
    .filter((d) => d.userId === userId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function getDocument(id: string): Document | undefined {
  return getStore().documents.get(id);
}

export function createDocument(
  doc: Omit<Document, "id" | "createdAt">,
): Document {
  const s = getStore();
  const id = crypto.randomUUID();
  const full: Document = { ...doc, id, createdAt: Date.now() };
  s.documents.set(id, full);
  return full;
}

export function updateDocument(
  id: string,
  patch: Partial<Document>,
): Document | undefined {
  const s = getStore();
  const d = s.documents.get(id);
  if (!d) return undefined;
  const next = { ...d, ...patch, id: d.id };
  s.documents.set(id, next);
  return next;
}
