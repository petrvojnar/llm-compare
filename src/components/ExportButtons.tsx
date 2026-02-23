"use client";

import type { CompareResponse } from "@/types";
import { PROVIDERS } from "@/types";

interface Props {
  data: CompareResponse | null;
}

function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function toMarkdown(data: CompareResponse): string {
  const lines: string[] = [
    `# Porovnání LLM odpovědí`,
    "",
    `**Prompt:** ${data.prompt}`,
  ];

  if (data.systemPrompt) {
    lines.push(`**System prompt:** ${data.systemPrompt}`);
  }

  lines.push(`**Datum:** ${new Date(data.createdAt).toLocaleString("cs")}`);
  lines.push(`**ID:** ${data.requestId}`);
  lines.push("");
  lines.push("---");
  lines.push("");

  for (const result of data.results) {
    const meta = PROVIDERS.find((p) => p.id === result.provider);
    const name = meta?.name ?? result.provider;

    lines.push(`## ${name} (${result.model || "?"})`);
    lines.push("");

    if (result.status === "error") {
      lines.push(`> **Chyba:** ${result.error}`);
    } else if (result.outputText) {
      if (result.latencyMs !== null) {
        lines.push(`*Latence: ${(result.latencyMs / 1000).toFixed(1)} s | ${result.charCount?.toLocaleString("cs")} znaků*`);
      }
      lines.push("");
      lines.push(result.outputText);
    }

    lines.push("");
    lines.push("---");
    lines.push("");
  }

  return lines.join("\n");
}

export default function ExportButtons({ data }: Props) {
  if (!data) return null;

  const hasResults = data.results.some((r) => r.status === "success" || r.status === "error");
  if (!hasResults) return null;

  return (
    <div className="flex gap-2">
      <button
        onClick={() => {
          const json = JSON.stringify(data, null, 2);
          downloadFile(json, `llm-compare-${data.requestId.slice(0, 8)}.json`, "application/json");
        }}
        className="rounded-md bg-zinc-800 px-3 py-1.5 text-xs text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200 transition-colors"
      >
        Export JSON
      </button>
      <button
        onClick={() => {
          const md = toMarkdown(data);
          downloadFile(md, `llm-compare-${data.requestId.slice(0, 8)}.md`, "text/markdown");
        }}
        className="rounded-md bg-zinc-800 px-3 py-1.5 text-xs text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200 transition-colors"
      >
        Export Markdown
      </button>
    </div>
  );
}
