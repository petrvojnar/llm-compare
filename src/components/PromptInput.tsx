"use client";

import { useState } from "react";

interface Props {
  onSubmit: (prompt: string, systemPrompt?: string, temperature?: number, maxTokens?: number) => void;
  onStop: () => void;
  isLoading: boolean;
  initialPrompt?: string;
}

export default function PromptInput({ onSubmit, onStop, isLoading, initialPrompt }: Props) {
  const [prompt, setPrompt] = useState(initialPrompt ?? "");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState("");
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(2048);

  // Aktualizace promptu z historie
  if (initialPrompt && initialPrompt !== prompt && !isLoading) {
    setPrompt(initialPrompt);
  }

  const handleSubmit = () => {
    if (!prompt.trim() || isLoading) return;
    onSubmit(
      prompt.trim(),
      systemPrompt.trim() || undefined,
      temperature,
      maxTokens
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      handleSubmit();
    }
  };

  return (
    <div className="space-y-3">
      <div className="relative">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Zadejte prompt pro porovnání modelů..."
          rows={4}
          maxLength={32000}
          className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-y"
        />
        <span className="absolute bottom-2 right-3 text-xs text-zinc-500">
          {prompt.length} / 32 000
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {isLoading ? (
          <button
            onClick={onStop}
            className="rounded-lg bg-red-600 px-6 py-2.5 font-medium text-white hover:bg-red-700 transition-colors"
          >
            Stop
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={!prompt.trim()}
            className="rounded-lg bg-blue-600 px-6 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Odeslat všem modelům
          </button>
        )}

        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="text-sm text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          {showAdvanced ? "▲ Skrýt nastavení" : "▼ Pokročilé nastavení"}
        </button>

        <span className="ml-auto text-xs text-zinc-500">Ctrl+Enter pro odeslání</span>
      </div>

      {showAdvanced && (
        <div className="grid grid-cols-1 gap-4 rounded-lg border border-zinc-700 bg-zinc-800/50 p-4 sm:grid-cols-3">
          <div className="sm:col-span-3">
            <label className="mb-1 block text-sm text-zinc-400">System prompt (volitelné)</label>
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="Např.: Jsi odborník na programování..."
              rows={2}
              maxLength={8000}
              className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:border-blue-500 focus:outline-none resize-y"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-zinc-400">
              Temperature: {temperature.toFixed(1)}
            </label>
            <input
              type="range"
              min={0}
              max={2}
              step={0.1}
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              className="w-full accent-blue-500"
            />
            <div className="flex justify-between text-xs text-zinc-600">
              <span>0 (přesný)</span>
              <span>2 (kreativní)</span>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm text-zinc-400">Max tokenů</label>
            <input
              type="number"
              min={1}
              max={16384}
              value={maxTokens}
              onChange={(e) => setMaxTokens(parseInt(e.target.value) || 2048)}
              className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      )}
    </div>
  );
}
