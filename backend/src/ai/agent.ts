import { z } from "zod";
import { buildAdvisorSystemPrompt, buildRagUserPrompt } from "./prompts.js";
import { catalogVectorStore } from "./rag.js";
import { detectPromptInjection } from "./security.js";
import { executeTool } from "./tools.js";
import { callLlmChat } from "./llmClient.js";

export const AdvisorOutputSchema = z.object({
  answer: z.string().min(1),
  recommendedSlugs: z.array(z.string()),
  confidence: z.number().min(0).max(1),
  citations: z.array(z.string()),
});

export type AdvisorOutput = z.infer<typeof AdvisorOutputSchema>;

export interface AgentTraceStep {
  step: number;
  action: string;
  observation: unknown;
}

export interface AgentResult {
  blocked: boolean;
  reason?: string;
  output?: AdvisorOutput;
  steps: AgentTraceStep[];
}

/**
 * Multi-step tool-using agent:
 * 1. Prompt injection defense gate
 * 2. RAG semantic retrieval via searchCatalog tool
 * 3. Inventory check tool for top candidate
 * 4. Shipping calculation tool if budget/shipping mentioned
 * 5. Structured output synthesis validated with Zod
 */
export async function runGearAdvisorAgent(userQuery: string, maxSteps = 5): Promise<AgentResult> {
  const securityCheck = detectPromptInjection(userQuery);
  if (!securityCheck.safe) {
    return { blocked: true, reason: securityCheck.reason, steps: [] };
  }

  const steps: AgentTraceStep[] = [];

  // Step 1: Semantic catalog retrieval via tool
  const retrieved = (await executeTool("searchCatalog", {
    query: userQuery,
    topK: 3,
  })) as Array<{ id: string; text: string; score: number }>;
  steps.push({ step: 1, action: "tool:searchCatalog", observation: retrieved });

  // Step 2: Check live inventory on top hit
  const topSlug = retrieved[0]?.id ?? "beacon-lantern";
  const inventory = await executeTool("checkInventory", { slug: topSlug });
  steps.push({ step: 2, action: "tool:checkInventory", observation: inventory });

  // Step 3: Optional shipping calculation if query mentions shipping/delivery/express
  if (/ship|deliver|express|cost/i.test(userQuery) && steps.length < maxSteps) {
    const shipping = await executeTool("calculateShipping", {
      subtotalUsd: 49,
      express: /express/i.test(userQuery),
    });
    steps.push({ step: 3, action: "tool:calculateShipping", observation: shipping });
  }

  // Step 4: Synthesize structured JSON response via LLM
  const rawJson = await callLlmChat([
    { role: "system", content: buildAdvisorSystemPrompt() },
    {
      role: "user",
      content: `${buildRagUserPrompt(userQuery, retrieved)}\n\nTool Observations:\n${JSON.stringify(steps)}`,
    },
  ]);

  let parsed: AdvisorOutput;
  try {
    const candidate = JSON.parse(rawJson);
    parsed = AdvisorOutputSchema.parse({
      ...candidate,
      recommendedSlugs:
        Array.isArray(candidate.recommendedSlugs) && candidate.recommendedSlugs.length > 0
          ? candidate.recommendedSlugs
          : [topSlug],
      citations:
        Array.isArray(candidate.citations) && candidate.citations.length > 0
          ? candidate.citations
          : retrieved.map((r) => r.id),
    });
  } catch {
    const fallbackDocs = catalogVectorStore.retrieve(userQuery, 1);
    parsed = {
      answer: fallbackDocs[0]?.text ?? "Please browse the ShipYard catalog.",
      recommendedSlugs: [topSlug],
      confidence: 0.75,
      citations: [topSlug],
    };
  }

  steps.push({ step: steps.length + 1, action: "synthesize:structured_output", observation: parsed });
  return { blocked: false, output: parsed, steps };
}
