"use client";

import { useState, useRef, useCallback } from "react";
import PromptInput from "@/components/PromptInput";
import ResultsGrid from "@/components/ResultsGrid";
import HistoryPanel from "@/components/HistoryPanel";
import ExportButtons from "@/components/ExportButtons";
import { useHistory } from "@/hooks/useHistory";
import type { CompareResponse, ProviderResult } from "@/types";
import { PROVIDERS } from "@/types";

/** Vytvoří výchozí „pending" výsledky pro všech 6 providerů */
function makeDefaultResults(): ProviderResult[] {
  return PROVIDERS.map((p) => ({
    provider: p.id,
    model: "",
    status: "pending" as const,
    latencyMs: null,
    outputText: null,
    error: null,
    charCount: null,
  }));
}

export default function HomePage() {
  const [results, setResults] = useState<ProviderResult[]>(makeDefaultResults());
  const [responseData, setResponseData] = useState<CompareResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPrompt, setSelectedPrompt] = useState<string>("");
  const abortRef = useRef<AbortController | null>(null);
  const { items: historyItems, save: saveHistory, clear: clearHistory } = useHistory();

  const handleSubmit = useCallback(
    async (prompt: string, systemPrompt?: string, temperature?: number, maxTokens?: number) => {
      // Zruš předchozí request pokud běží
      if (abortRef.current) {
        abortRef.current.abort();
      }

      const controller = new AbortController();
      abortRef.current = controller;

      setIsLoading(true);
      setError(null);
      setResponseData(null);

      // Nastav všechny panely na "loading"
      setResults(
        PROVIDERS.map((p) => ({
          provider: p.id,
          model: "",
          status: "loading" as const,
          latencyMs: null,
          outputText: null,
          error: null,
          charCount: null,
        }))
      );

      try {
        const res = await fetch("/api/compare", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt, systemPrompt, temperature, maxTokens }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const body = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
          throw new Error(body.error || `Chyba serveru: ${res.status}`);
        }

        const data: CompareResponse = await res.json();
        setResults(data.results);
        setResponseData(data);

        // Ulož do historie
        saveHistory({
          id: data.requestId,
          prompt: data.prompt,
          systemPrompt: data.systemPrompt,
          createdAt: data.createdAt,
          results: data.results,
        });
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          // Uživatel zastavil request
          setResults(makeDefaultResults());
          return;
        }
        setError(err instanceof Error ? err.message : "Neznámá chyba");
        setResults(makeDefaultResults());
      } finally {
        setIsLoading(false);
        abortRef.current = null;
      }
    },
    [saveHistory]
  );

  const handleStop = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsLoading(false);
    setResults(makeDefaultResults());
  }, []);

  const handleHistorySelect = useCallback((prompt: string) => {
    setSelectedPrompt(prompt);
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-100">
          LLM Compare
        </h1>
        <p className="mt-2 text-zinc-400">
          Porovnejte odpovědi 6 AI modelů na stejný prompt
        </p>
      </header>

      {/* Prompt input */}
      <section className="mb-6">
        <PromptInput
          onSubmit={handleSubmit}
          onStop={handleStop}
          isLoading={isLoading}
          initialPrompt={selectedPrompt}
        />
      </section>

      {/* Globální chyba */}
      {error && (
        <div className="mb-6 rounded-lg border border-red-900/50 bg-red-950/30 p-4">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {/* Export a info */}
      <div className="mb-4 flex items-center justify-between">
        <div className="text-sm text-zinc-500">
          {isLoading && "Čekám na odpovědi..."}
          {!isLoading && responseData && (
            <>
              Hotovo &middot; {new Date(responseData.createdAt).toLocaleTimeString("cs")}
            </>
          )}
        </div>
        <ExportButtons data={responseData} />
      </div>

      {/* Výsledky – 6 panelů */}
      <section className="mb-8">
        <ResultsGrid results={results} />
      </section>

      {/* Historie */}
      <section>
        <HistoryPanel
          items={historyItems}
          onSelect={handleHistorySelect}
          onClear={clearHistory}
        />
      </section>
    </div>
  );
}
