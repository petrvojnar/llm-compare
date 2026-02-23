import type { Provider } from "@/types";
import type { LLMAdapter } from "./types";
import { openaiAdapter } from "./openai";
import { anthropicAdapter } from "./anthropic";
import { geminiAdapter } from "./gemini";
import { perplexityAdapter } from "./perplexity";
import { deepseekAdapter } from "./deepseek";
import { grokAdapter } from "./grok";

/**
 * Registr adapterů – mapuje Provider ID na jeho adapter.
 * Pro přidání nového modelu stačí:
 * 1. Vytvořit nový soubor v src/lib/adapters/
 * 2. Implementovat LLMAdapter interface
 * 3. Přidat ho sem do mapy
 * 4. Přidat Provider typ do src/types/index.ts
 * 5. Přidat env proměnnou do .env
 */
export const adapters: Record<Provider, LLMAdapter> = {
  openai: openaiAdapter,
  anthropic: anthropicAdapter,
  gemini: geminiAdapter,
  perplexity: perplexityAdapter,
  deepseek: deepseekAdapter,
  grok: grokAdapter,
};

export type { LLMAdapter } from "./types";
