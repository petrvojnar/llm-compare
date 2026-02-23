/** Podporovaní LLM provideři */
export type Provider = "openai" | "anthropic" | "gemini" | "perplexity" | "deepseek" | "grok";

/** Stav jednotlivého výsledku */
export type ResultStatus = "pending" | "loading" | "success" | "error";

/** Výsledek jednoho providera */
export interface ProviderResult {
  provider: Provider;
  model: string;
  status: ResultStatus;
  latencyMs: number | null;
  outputText: string | null;
  error: string | null;
  charCount: number | null;
}

/** Kompletní odpověď z API */
export interface CompareResponse {
  requestId: string;
  prompt: string;
  systemPrompt?: string;
  createdAt: string;
  results: ProviderResult[];
}

/** Request na /api/compare */
export interface CompareRequest {
  prompt: string;
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
}

/** Položka historie */
export interface HistoryItem {
  id: string;
  prompt: string;
  systemPrompt?: string;
  createdAt: string;
  results: ProviderResult[];
}

/** Konfigurace providera pro adapter */
export interface AdapterConfig {
  prompt: string;
  systemPrompt?: string;
  temperature: number;
  maxTokens: number;
}

/** Výsledek z adapteru */
export interface AdapterResult {
  model: string;
  outputText: string;
}

/** Metadata providera pro UI */
export interface ProviderMeta {
  id: Provider;
  name: string;
  color: string;
  icon: string;
}

/** Seznam providerů s metadaty */
export const PROVIDERS: ProviderMeta[] = [
  { id: "openai", name: "ChatGPT", color: "#10a37f", icon: "O" },
  { id: "anthropic", name: "Claude", color: "#d97706", icon: "C" },
  { id: "gemini", name: "Gemini", color: "#4285f4", icon: "G" },
  { id: "perplexity", name: "Perplexity", color: "#20b2aa", icon: "P" },
  { id: "deepseek", name: "DeepSeek", color: "#6366f1", icon: "D" },
  { id: "grok", name: "Grok", color: "#ef4444", icon: "X" },
];
