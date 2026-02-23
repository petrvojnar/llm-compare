import { z } from "zod/v4";

/** Validační schéma pro příchozí request */
export const compareRequestSchema = z.object({
  prompt: z
    .string()
    .min(1, "Prompt nesmí být prázdný")
    .max(32000, "Prompt je příliš dlouhý (max 32 000 znaků)"),
  systemPrompt: z
    .string()
    .max(8000, "System prompt je příliš dlouhý (max 8 000 znaků)")
    .optional(),
  temperature: z.number().min(0).max(2).optional(),
  maxTokens: z.number().int().min(1).max(16384).optional(),
});

export type ValidatedCompareRequest = z.infer<typeof compareRequestSchema>;
