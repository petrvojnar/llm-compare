import type { AdapterConfig, AdapterResult } from "@/types";
import type { LLMAdapter } from "./types";
import { PROVIDER_TIMEOUT_MS } from "./types";

const MODEL = "deepseek-chat";

export const deepseekAdapter: LLMAdapter = {
  async call(config: AdapterConfig, signal?: AbortSignal): Promise<AdapterResult> {
    const apiKey = process.env.DEEPSEEK_API_KEY;
    if (!apiKey) throw new Error("DEEPSEEK_API_KEY není nastaven");

    // DeepSeek používá OpenAI-kompatibilní API
    const messages: Array<{ role: string; content: string }> = [];
    if (config.systemPrompt) {
      messages.push({ role: "system", content: config.systemPrompt });
    }
    messages.push({ role: "user", content: config.prompt });

    const res = await fetch("https://api.deepseek.com/chat/completions", {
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
      throw new Error(`DeepSeek API ${res.status}: ${body}`);
    }

    const data = await res.json();
    return {
      model: data.model ?? MODEL,
      outputText: data.choices?.[0]?.message?.content ?? "",
    };
  },
};
