"use client";

import ResultPanel from "./ResultPanel";
import type { ProviderResult } from "@/types";
import { PROVIDERS } from "@/types";

interface Props {
  results: ProviderResult[];
}

export default function ResultsGrid({ results }: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {PROVIDERS.map((meta) => {
        const result = results.find((r) => r.provider === meta.id) ?? {
          provider: meta.id,
          model: "",
          status: "pending" as const,
          latencyMs: null,
          outputText: null,
          error: null,
          charCount: null,
        };
        return (
          <div key={meta.id} className="min-h-[300px]">
            <ResultPanel result={result} meta={meta} />
          </div>
        );
      })}
    </div>
  );
}
