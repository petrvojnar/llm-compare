import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { compareRequestSchema } from "@/lib/validation";
import { adapters } from "@/lib/adapters";
import { checkRateLimit } from "@/lib/rate-limit";
import { parseError, withLatency } from "@/lib/utils";
import type { Provider, ProviderResult, CompareResponse, AdapterConfig } from "@/types";

const PROVIDERS: Provider[] = ["openai", "anthropic", "gemini", "perplexity", "deepseek", "grok"];

export async function POST(request: NextRequest) {
  // Rate limiting
  const ip = request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip") ?? "unknown";
  const rateCheck = checkRateLimit(ip);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      { error: `Příliš mnoho požadavků. Zkuste to za ${Math.ceil(rateCheck.retryAfterMs / 1000)} s.` },
      { status: 429 }
    );
  }

  // Parse a validace requestu
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Neplatný JSON" }, { status: 400 });
  }

  const parsed = compareRequestSchema.safeParse(body);
  if (!parsed.success) {
    const messages = parsed.error.issues.map((i) => i.message).join("; ");
    return NextResponse.json({ error: messages }, { status: 400 });
  }

  const { prompt, systemPrompt, temperature = 0.7, maxTokens = 2048 } = parsed.data;

  const adapterConfig: AdapterConfig = {
    prompt,
    systemPrompt,
    temperature,
    maxTokens,
  };

  // Paralelní volání všech providerů přes Promise.allSettled
  const promises = PROVIDERS.map(async (provider): Promise<ProviderResult> => {
    const adapter = adapters[provider];
    try {
      const [result, latencyMs] = await withLatency(() => adapter.call(adapterConfig));
      return {
        provider,
        model: result.model,
        status: "success",
        latencyMs,
        outputText: result.outputText,
        error: null,
        charCount: result.outputText.length,
      };
    } catch (err) {
      return {
        provider,
        model: "",
        status: "error",
        latencyMs: null,
        outputText: null,
        error: parseError(err),
        charCount: null,
      };
    }
  });

  const settled = await Promise.allSettled(promises);

  const results: ProviderResult[] = settled.map((s, i) => {
    if (s.status === "fulfilled") return s.value;
    // Promise.allSettled by neměl mít rejected (chytáme v try/catch),
    // ale pro jistotu:
    return {
      provider: PROVIDERS[i],
      model: "",
      status: "error" as const,
      latencyMs: null,
      outputText: null,
      error: parseError(s.reason),
      charCount: null,
    };
  });

  const response: CompareResponse = {
    requestId: uuidv4(),
    prompt,
    systemPrompt,
    createdAt: new Date().toISOString(),
    results,
  };

  return NextResponse.json(response);
}
