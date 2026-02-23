import type { AdapterConfig, AdapterResult } from "@/types";
import type { LLMAdapter } from "./types";
import { PROVIDER_TIMEOUT_MS } from "./types";

const MODEL = "claude-sonnet-4-20250514";

export const anthropicAdapter: LLMAdapter = {
  async call(config: AdapterConfig, signal?: AbortSignal): Promise<AdapterResult> {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) throw new Error("ANTHROPIC_API_KEY není nastaven");

    const body: Record<string, unknown> = {
      model: MODEL,
      max_tokens: config.maxTokens,
      messages: [{ role: "user", content: config.prompt }],
    };

    if (config.systemPrompt) {
      body.system = config.systemPrompt;
    }
    if (config.temperature !== undefined) {
      body.temperature = config.temperature;
    }

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(body),
      signal: signal ?? AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      throw new Error(`Anthropic API ${res.status}: ${errBody}`);
    }

    const data = await res.json();
    // Anthropic vrací content jako pole bloků
    const text = data.content
      ?.filter((b: { type: string }) => b.type === "text")
      .map((b: { text: string }) => b.text)
      .join("") ?? "";

    return {
      model: data.model ?? MODEL,
      outputText: text,
    };
  },
};
