"use client";

import { useState } from "react";
import type { ProviderResult, ProviderMeta } from "@/types";

interface Props {
  result: ProviderResult;
  meta: ProviderMeta;
}

export default function ResultPanel({ result, meta }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!result.outputText) return;
    try {
      await navigator.clipboard.writeText(result.outputText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const ta = document.createElement("textarea");
      ta.value = result.outputText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const statusConfig = {
    pending: { label: "Čeká", color: "text-zinc-500", bg: "bg-zinc-700" },
    loading: { label: "Načítá se...", color: "text-yellow-400", bg: "bg-yellow-900/30" },
    success: { label: "Hotovo", color: "text-green-400", bg: "bg-green-900/20" },
    error: { label: "Chyba", color: "text-red-400", bg: "bg-red-900/20" },
  };

  const sc = statusConfig[result.status];

  return (
    <div
      className={`flex h-full flex-col rounded-xl border border-zinc-700 bg-zinc-900 overflow-hidden transition-all ${
        result.status === "loading" ? "ring-1 ring-yellow-500/30" : ""
      } ${result.status === "error" ? "ring-1 ring-red-500/30" : ""}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-700 px-4 py-3">
        <div className="flex items-center gap-2">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold text-white"
            style={{ backgroundColor: meta.color }}
          >
            {meta.icon}
          </span>
          <div>
            <span className="font-medium text-zinc-100">{meta.name}</span>
            {result.model && (
              <span className="ml-2 text-xs text-zinc-500">{result.model}</span>
            )}
          </div>
        </div>
        <span className={`rounded-full px-2 py-0.5 text-xs ${sc.color} ${sc.bg}`}>
          {sc.label}
        </span>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4">
        {result.status === "pending" && (
          <div className="flex h-full items-center justify-center text-zinc-600">
            Čeká na odeslání...
          </div>
        )}

        {result.status === "loading" && (
          <div className="flex h-full items-center justify-center">
            <div className="flex items-center gap-2 text-yellow-400">
              <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none" strokeDasharray="31.4 31.4" />
              </svg>
              <span className="text-sm">Generuji odpověď...</span>
            </div>
          </div>
        )}

        {result.status === "error" && (
          <div className="rounded-lg bg-red-950/30 border border-red-900/50 p-3">
            <p className="text-sm text-red-400">{result.error}</p>
          </div>
        )}

        {result.status === "success" && result.outputText && (
          <div className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">
            {result.outputText}
          </div>
        )}
      </div>

      {/* Footer - meta info */}
      {(result.status === "success" || result.status === "error") && (
        <div className="flex items-center justify-between border-t border-zinc-700 px-4 py-2">
          <div className="flex gap-4 text-xs text-zinc-500">
            {result.latencyMs !== null && (
              <span>{(result.latencyMs / 1000).toFixed(1)} s</span>
            )}
            {result.charCount !== null && (
              <span>{result.charCount.toLocaleString("cs")} znaků</span>
            )}
          </div>
          {result.outputText && (
            <button
              onClick={handleCopy}
              className="text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              {copied ? "✓ Zkopírováno" : "Kopírovat"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
