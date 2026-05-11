"use client";

import { useEffect, useState } from "react";
import {
  PROVIDER_LABEL,
  PROVIDER_MODELS,
  clearByok,
  readByok,
  writeByok,
  type Byok,
  type Provider,
} from "@/lib/llm";

const PROVIDERS: Exclude<Provider, "mock">[] = ["anthropic", "openai", "google"];

export default function SettingsForm() {
  const [provider, setProvider] = useState<Exclude<Provider, "mock">>("anthropic");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState(PROVIDER_MODELS.anthropic[0]);
  const [saved, setSaved] = useState(false);
  const [hasKey, setHasKey] = useState(false);

  useEffect(() => {
    const b = readByok();
    if (b && b.provider !== "mock") {
      setProvider(b.provider);
      setApiKey(b.apiKey);
      setModel(b.model);
      setHasKey(true);
    }
  }, []);

  useEffect(() => {
    // Reset model when provider changes if current model isn't valid for it.
    if (!PROVIDER_MODELS[provider].includes(model)) {
      setModel(PROVIDER_MODELS[provider][0]);
    }
  }, [provider, model]);

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!apiKey.trim()) return;
    const next: Byok = { provider, apiKey: apiKey.trim(), model };
    writeByok(next);
    setSaved(true);
    setHasKey(true);
    setTimeout(() => setSaved(false), 2500);
  }

  function onClear() {
    clearByok();
    setApiKey("");
    setHasKey(false);
    setSaved(false);
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <div>
        <label htmlFor="provider" className="mb-1 block text-sm font-medium">
          Provider
        </label>
        <select
          id="provider"
          className="input"
          value={provider}
          onChange={(e) => setProvider(e.target.value as Exclude<Provider, "mock">)}
        >
          {PROVIDERS.map((p) => (
            <option key={p} value={p}>
              {PROVIDER_LABEL[p]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="apiKey" className="mb-1 block text-sm font-medium">
          {PROVIDER_LABEL[provider]} API key
        </label>
        <input
          id="apiKey"
          className="input"
          type="password"
          autoComplete="off"
          placeholder={`Paste your ${PROVIDER_LABEL[provider]} API key`}
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="model" className="mb-1 block text-sm font-medium">
          Model
        </label>
        <select
          id="model"
          className="input"
          value={model}
          onChange={(e) => setModel(e.target.value)}
        >
          {PROVIDER_MODELS[provider].map((m, i) => (
            <option key={m} value={m}>
              {m}
              {i === 0 ? " (default)" : ""}
            </option>
          ))}
        </select>
      </div>

      {saved && (
        <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          Settings saved.
        </p>
      )}

      <div className="flex gap-3">
        <button type="submit" className="btn-primary">
          Save
        </button>
        <button
          type="button"
          onClick={onClear}
          className="btn-secondary"
          disabled={!hasKey && !apiKey}
        >
          Clear
        </button>
      </div>
    </form>
  );
}
