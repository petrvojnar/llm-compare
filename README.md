# LLM Compare

Aplikace pro paralelní porovnání odpovědí 6 LLM modelů na stejný prompt.

## Podporované modely

| Panel | Provider | Model | API |
|-------|----------|-------|-----|
| ChatGPT | OpenAI | gpt-4o | OpenAI Chat Completions |
| Claude | Anthropic | claude-sonnet-4 | Anthropic Messages |
| Gemini | Google | gemini-2.5-flash | Google AI |
| Perplexity | Perplexity | sonar | Perplexity Chat |
| DeepSeek | DeepSeek | deepseek-chat | DeepSeek Chat |
| Grok | xAI | grok-3-mini-fast | xAI Chat |

## Spuštění

### 1. Instalace závislostí

```bash
cd llm-compare
npm install
```

### 2. Konfigurace API klíčů

```bash
cp .env.example .env.local
```

Otevřete `.env.local` a doplňte API klíče. Klíče, které nevyplníte, způsobí chybovou hlášku v příslušném panelu – ostatní modely budou fungovat.

### 3. Spuštění dev serveru

```bash
npm run dev
```

Aplikace poběží na [http://localhost:3000](http://localhost:3000).

## Jak testovat paralelní volání

1. Otevřete aplikaci v prohlížeči
2. Zadejte prompt, např. *"Vysvětli kvantové provázání v 3 větách"*
3. Klikněte **Odeslat všem modelům**
4. Sledujte 6 panelů – všechny přejdou do stavu "Načítá se" současně
5. Odpovědi se zobrazí nezávisle, jak přicházejí od providerů
6. Selhání jednoho providera (chybějící klíč) nerozbije ostatní

## Architektura

```
src/
├── app/
│   ├── api/compare/route.ts  # Unified API endpoint
│   ├── layout.tsx             # Root layout
│   ├── page.tsx               # Hlavní stránka
│   └── globals.css
├── components/
│   ├── PromptInput.tsx        # Textarea + nastavení
│   ├── ResultPanel.tsx        # Panel jednoho modelu
│   ├── ResultsGrid.tsx        # Grid 6 panelů
│   ├── HistoryPanel.tsx       # Historie promptů
│   └── ExportButtons.tsx      # Export JSON/Markdown
├── hooks/
│   └── useHistory.ts          # localStorage historie
├── lib/
│   ├── adapters/
│   │   ├── types.ts           # LLMAdapter interface
│   │   ├── index.ts           # Registr adapterů
│   │   ├── openai.ts
│   │   ├── anthropic.ts
│   │   ├── gemini.ts
│   │   ├── perplexity.ts
│   │   ├── deepseek.ts
│   │   └── grok.ts
│   ├── rate-limit.ts          # Rate limiter
│   ├── utils.ts               # Error parser + latence
│   └── validation.ts          # Zod schéma
└── types/
    └── index.ts               # Sdílené typy
```

## Jak přidat nový model/providera

1. Vytvořte nový soubor v `src/lib/adapters/`, např. `mistral.ts`
2. Implementujte `LLMAdapter` interface (metoda `call`)
3. Přidejte ho do mapy v `src/lib/adapters/index.ts`
4. Přidejte nový `Provider` typ do `src/types/index.ts`
5. Přidejte `ProviderMeta` do pole `PROVIDERS` v `src/types/index.ts`
6. Přidejte env proměnnou do `.env.local`

## Funkce

- **Paralelní dotazy** – všech 6 modelů se volá současně přes `Promise.allSettled`
- **Odolnost** – selhání jednoho providera nerozbije ostatní
- **Export** – JSON a Markdown
- **Historie** – posledních 30 promptů v localStorage
- **Pokročilé nastavení** – system prompt, temperature, max tokens
- **Rate limiting** – 20 req/min per IP
- **Dark mode** – výchozí tmavý design
- **Responzivní** – 3 sloupce (desktop), 2 (tablet), 1 (mobil)
