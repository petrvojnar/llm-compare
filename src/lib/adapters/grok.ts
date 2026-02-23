import type { AdapterConfig, AdapterResult } from "@/types";
import type { LLMAdapter } from "./types";
import { PROVIDER_TIMEOUT_MS } from "./types";

const MODEL = "grok-3-mini-fast";

export const grokAdapter: LLMAdapter = {
  async call(config: AdapterConfig, signal?: AbortSignal): Promise<AdapterResult> {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) throw new Error("XAI_API_KEY není nastaven");

    // xAI Grok používá OpenAI-kompatibilní API
    const messages: Array<{ role: string; content: string }> = [];
    if (config.systemPrompt) {
      messages.push({ role: "system", content: config.systemPrompt });
    }
    messages.push({ role: "user", content: config.prompt });

    const res = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        temperature: config.temperature,
        max_tokens: config.maxTokens,
      }),
      signal: signal ?? AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Grok API ${res.status}: ${body}`);
    }

    const data = await res.json();
    return {
      model: data.model ?? MODEL,
      outputText: data.choices?.[0]?.message?.content ?? "",
    };
  },
};
