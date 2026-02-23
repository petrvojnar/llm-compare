import type { AdapterConfig, AdapterResult } from "@/types";
import type { LLMAdapter } from "./types";
import { PROVIDER_TIMEOUT_MS } from "./types";

const MODEL = "gemini-2.5-flash";

export const geminiAdapter: LLMAdapter = {
  async call(config: AdapterConfig, signal?: AbortSignal): Promise<AdapterResult> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY není nastaven");

    // Google Gemini API (v1beta)
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`;

    const contents: Array<{ role: string; parts: Array<{ text: string }> }> = [];

    if (config.systemPrompt) {
      contents.push({ role: "user", parts: [{ text: config.systemPrompt }] });
      contents.push({ role: "model", parts: [{ text: "Understood." }] });
    }
    contents.push({ role: "user", parts: [{ text: config.prompt }] });

    const body: Record<string, unknown> = {
      contents,
      generationConfig: {
        temperature: config.temperature,
        maxOutputTokens: config.maxTokens,
      },
    };

    // Gemini podporuje systemInstruction jako top-level pole
    if (config.systemPrompt) {
      body.systemInstruction = { parts: [{ text: config.systemPrompt }] };
      // Když máme systemInstruction, nepotřebujeme to v contents
      body.contents = [{ role: "user", parts: [{ text: config.prompt }] }];
    }

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: signal ?? AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      throw new Error(`Gemini API ${res.status}: ${errBody}`);
    }

    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts
      ?.map((p: { text?: string }) => p.text ?? "")
      .join("") ?? "";

    return {
      model: MODEL,
      outputText: text,
    };
  },
};
