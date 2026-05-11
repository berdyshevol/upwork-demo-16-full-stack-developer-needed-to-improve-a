// Client-side per-user document store backed by localStorage.
// Serverless Lambdas don't share in-memory state, so documents are persisted
// in the browser keyed by the authenticated user id.

import type { Document } from "./types";

const key = (userId: string) => `docs:${userId}`;

function readAll(userId: string): Document[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as Document[];
  } catch {
    return [];
  }
}

function writeAll(userId: string, docs: Document[]): void {
  window.localStorage.setItem(key(userId), JSON.stringify(docs));
}

export function listClientDocs(userId: string): Document[] {
  return readAll(userId).sort((a, b) => b.createdAt - a.createdAt);
}

export function getClientDoc(userId: string, id: string): Document | undefined {
  return readAll(userId).find((d) => d.id === id);
}

export function saveClientDoc(userId: string, doc: Document): void {
  const all = readAll(userId).filter((d) => d.id !== doc.id);
  all.unshift(doc);
  writeAll(userId, all);
  window.dispatchEvent(new CustomEvent("docs-changed"));
}

export function deleteClientDoc(userId: string, id: string): void {
  writeAll(userId, readAll(userId).filter((d) => d.id !== id));
  window.dispatchEvent(new CustomEvent("docs-changed"));
}
