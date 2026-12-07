import { env } from "../config/env.js";
import { costTracker } from "./costTracker.js";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function callLlmChat(messages: ChatMessage[]): Promise<string> {
  if (!costTracker.isWithinBudget()) {
    throw new Error("Daily LLM budget exceeded");
  }

  const promptTokens = costTracker.estimateTokens(messages.map((m) => m.content).join("\n"));

  // Live OpenAI-compatible API call when LLM_API_KEY is configured
  if (env.LLM_API_KEY && !env.LLM_API_KEY.startsWith("sk-replace")) {
    const res = await fetch(`${env.LLM_API_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.LLM_API_KEY}`,
      },
      body: JSON.stringify({
        model: env.LLM_MODEL,
        messages,
        temperature: 0.2,
        response_format: { type: "json_object" },
      }),
    });
    if (!res.ok) {
      throw new Error(`LLM API error: ${res.status}`);
    }
    const json = (await res.json()) as {
      choices: Array<{ message: { content: string } }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };
    const content = json.choices[0]?.message?.content ?? "{}";
    const completionTokens =
      json.usage?.completion_tokens ?? costTracker.estimateTokens(content);
    costTracker.record(env.LLM_MODEL, json.usage?.prompt_tokens ?? promptTokens, completionTokens);
    return content;
  }

  // Deterministic offline response for local tests without external API key
  const userContent = messages[messages.length - 1]?.content ?? "";
  const matchedSlug = userContent.match(/\[([a-z0-9-]+)\]/)?.[1] ?? "beacon-lantern";
  const completion = JSON.stringify({
    answer: `Based on ShipYard catalog context, we recommend ${matchedSlug}.`,
    recommendedSlugs: [matchedSlug],
    confidence: 0.85,
    citations: [matchedSlug],
  });
  costTracker.record(env.LLM_MODEL, promptTokens, costTracker.estimateTokens(completion));
  return completion;
}

export async function* streamTextTokens(text: string): AsyncGenerator<string> {
  const words = text.split(/(\s+)/);
  for (const word of words) {
    yield word;
    await new Promise((r) => setTimeout(r, 10));
  }
}
