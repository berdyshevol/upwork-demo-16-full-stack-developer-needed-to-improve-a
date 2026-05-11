// Client-side BYOK helper. Routes summarization to the visitor's chosen provider
// via the Vercel AI SDK, with a "mock" branch for tests / no-key fallback.

import type { Summary } from "./types";

export type Provider = "anthropic" | "openai" | "google" | "mock";

export type Byok = {
  provider: Provider;
  apiKey: string;
  model: string;
};

export const PROVIDER_MODELS: Record<Exclude<Provider, "mock">, string[]> = {
  anthropic: ["claude-haiku-4-5", "claude-sonnet-4-6", "claude-opus-4-7"],
  openai: ["gpt-4o-mini", "gpt-4o", "o1-mini"],
  google: ["gemini-2.0-flash", "gemini-2.5-pro"],
};

export const PROVIDER_LABEL: Record<Exclude<Provider, "mock">, string> = {
  anthropic: "Anthropic",
  openai: "OpenAI",
  google: "Google",
};

export function readByok(): Byok | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem("byok");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.provider || !parsed?.apiKey || !parsed?.model) return null;
    return parsed as Byok;
  } catch {
    return null;
  }
}

export function writeByok(byok: Byok): void {
  window.localStorage.setItem("byok", JSON.stringify(byok));
}

export function clearByok(): void {
  window.localStorage.removeItem("byok");
}

// Deterministic canned summary used by mock provider and when no key is set.
function mockSummary(text: string, opts: { long: boolean }): Summary {
  const firstLine =
    text
      .split("\n")
      .map((l) => l.replace(/[%]+/g, "").trim())
      .find((l) => l.length > 10) ?? "Untitled document";
  const title = firstLine.slice(0, 80);
  const base: Summary = {
    title: opts.long ? `${title} (extended pro analysis)` : title,
    keyPoints: [
      "Document parsed and indexed in mock mode (no live AI call).",
      "Text length: " + text.length + " characters.",
      "BYOK off — set a provider + API key in /settings to use a real model.",
    ],
    actionItems: [
      "Open /settings and paste an API key from your chosen provider.",
      "Re-run extraction to compare mock output against live-model output.",
    ],
    mock: true,
    longForm: opts.long,
  };
  if (opts.long) {
    base.keyPoints.push(
      "Extended analysis mode: longer prompt with chain-of-thought style breakdown enabled.",
    );
    base.actionItems.push("Cross-reference findings with prior quarterly reports.");
  }
  return base;
}

const SUMMARY_PROMPT_SHORT = `You are a precise document summarizer. Return JSON with fields: title (string), keyPoints (string[3-5]), actionItems (string[2-4]). Document:\n\n`;
const SUMMARY_PROMPT_LONG = `You are a precise document summarizer running in PRO mode with an extended prompt. Produce a deeper analysis. Return JSON with fields: title (string), keyPoints (string[5-8]), actionItems (string[3-6]). Document:\n\n`;

export async function summarize(
  text: string,
  opts: { byok: Byok | null; long: boolean },
): Promise<Summary> {
  const { byok, long } = opts;
  if (!byok || byok.provider === "mock") {
    return mockSummary(text, { long });
  }

  const prompt = (long ? SUMMARY_PROMPT_LONG : SUMMARY_PROMPT_SHORT) + text.slice(0, 8000);

  try {
    const { generateObject } = await import("ai");
    const { z } = await import("zod");
    const schema = z.object({
      title: z.string(),
      keyPoints: z.array(z.string()),
      actionItems: z.array(z.string()),
    });

    let model: unknown;
    if (byok.provider === "anthropic") {
      const { createAnthropic } = await import("@ai-sdk/anthropic");
      model = createAnthropic({ apiKey: byok.apiKey })(byok.model);
    } else if (byok.provider === "openai") {
      const { createOpenAI } = await import("@ai-sdk/openai");
      model = createOpenAI({ apiKey: byok.apiKey })(byok.model);
    } else {
      const { createGoogleGenerativeAI } = await import("@ai-sdk/google");
      model = createGoogleGenerativeAI({ apiKey: byok.apiKey })(byok.model);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = await generateObject({ model: model as any, schema, prompt });
    return { ...result.object, mock: false, longForm: long };
  } catch (err) {
    console.warn("Live LLM call failed, falling back to mock:", err);
    return mockSummary(text, { long });
  }
}
