import type { AdapterConfig, AdapterResult } from "@/types";

/**
 * Rozhraní pro adapter LLM providera.
 * Každý adapter musí implementovat metodu `call`, která přijme
 * jednotný config a vrátí jednotný výstup.
 */
export interface LLMAdapter {
  call(config: AdapterConfig, signal?: AbortSignal): Promise<AdapterResult>;
}

/** Timeout pro jednotlivé providery (ms) */
export const PROVIDER_TIMEOUT_MS = 60_000;
