/** Parsuje chybu do lidsky čitelné zprávy (česky) */
export function parseError(error: unknown): string {
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();

    if (msg.includes("api key") || msg.includes("unauthorized") || msg.includes("401")) {
      return "Chybí nebo je neplatný API klíč";
    }
    if (msg.includes("rate limit") || msg.includes("429")) {
      return "Překročen limit požadavků (rate limit). Zkuste to za chvíli.";
    }
    if (msg.includes("timeout") || msg.includes("aborted")) {
      return "Požadavek vypršel (timeout)";
    }
    if (msg.includes("not found") || msg.includes("404")) {
      return "Endpoint nenalezen – zkontrolujte konfiguraci";
    }
    if (msg.includes("500") || msg.includes("internal server")) {
      return "Interní chyba na straně providera";
    }
    if (msg.includes("network") || msg.includes("fetch failed") || msg.includes("econnrefused")) {
      return "Provider je nedostupný – problém se sítí";
    }
    if (msg.includes("not configured") || msg.includes("missing")) {
      return error.message;
    }

    return error.message;
  }

  return "Neznámá chyba";
}

/** Měří latenci async operace, vrací [výsledek, latence v ms] */
export async function withLatency<T>(fn: () => Promise<T>): Promise<[T, number]> {
  const start = performance.now();
  const result = await fn();
  const elapsed = Math.round(performance.now() - start);
  return [result, elapsed];
}
