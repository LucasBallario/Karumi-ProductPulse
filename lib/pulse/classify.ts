import OpenAI from "openai";
import { normalizePulsePayload } from "./normalize";
import {
  emptyPulseResponse,
  pulseResponseSchema,
  type PulseResponse,
} from "./schema";
import { PULSE_SYSTEM_PROMPT } from "./system-prompt";

export class MissingApiKeyError extends Error {
  constructor() {
    super("OPENAI_API_KEY is not configured");
    this.name = "MissingApiKeyError";
  }
}

export type Completer = (args: {
  system: string;
  user: string;
}) => Promise<string>;

export function truncatePulseText(text: string, max = 8000): string {
  if (text.length <= max) return text;
  return text.slice(0, max);
}

function defaultCompleter(): Completer {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new MissingApiKeyError();
  const client = new OpenAI({ apiKey: key });

  return async ({ system, user }) => {
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      temperature: 0.2,
    });
    return completion.choices[0]?.message?.content ?? "";
  };
}

function parseResponse(raw: string): PulseResponse | null {
  try {
    const json = JSON.parse(raw) as unknown;
    const normalized = normalizePulsePayload(json);
    const parsed = pulseResponseSchema.safeParse(normalized);
    if (!parsed.success && process.env.NODE_ENV !== "production") {
      console.error("[pulse] schema mismatch", parsed.error.flatten(), raw);
    }
    return parsed.success ? parsed.data : null;
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.error("[pulse] JSON parse failed", error, raw);
    }
    return null;
  }
}

export async function classifyTranscript(
  text: string,
  complete: Completer = defaultCompleter(),
): Promise<PulseResponse> {
  const truncated = truncatePulseText(text);
  const first = await complete({
    system: PULSE_SYSTEM_PROMPT,
    user: truncated,
  });
  const parsed = parseResponse(first);
  if (parsed) return parsed;

  const repaired = await complete({
    system: `${PULSE_SYSTEM_PROMPT}\nYour previous reply was invalid. Return ONLY valid JSON matching the schema.`,
    user: truncated,
  });
  return parseResponse(repaired) ?? emptyPulseResponse();
}
