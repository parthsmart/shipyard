export interface ModelPricing {
  inputPer1kUsd: number;
  outputPer1kUsd: number;
}

const PRICING_TABLE: Record<string, ModelPricing> = {
  "gpt-4o-mini": { inputPer1kUsd: 0.00015, outputPer1kUsd: 0.0006 },
  "gpt-4o": { inputPer1kUsd: 0.0025, outputPer1kUsd: 0.01 },
  "gemini-2.5-flash": { inputPer1kUsd: 0.0001, outputPer1kUsd: 0.0004 },
};

export interface UsageEntry {
  timestamp: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
  costUsd: number;
}

export class TokenCostTracker {
  private entries: UsageEntry[] = [];

  constructor(private readonly dailyBudgetUsd = 5.0) {}

  estimateTokens(text: string): number {
    return Math.max(1, Math.ceil(text.length / 4));
  }

  computeCostUsd(model: string, promptTokens: number, completionTokens: number): number {
    const pricing = PRICING_TABLE[model] ?? PRICING_TABLE["gpt-4o-mini"];
    const cost =
      (promptTokens / 1000) * pricing.inputPer1kUsd +
      (completionTokens / 1000) * pricing.outputPer1kUsd;
    return Number(cost.toFixed(6));
  }

  record(model: string, promptTokens: number, completionTokens: number): UsageEntry {
    const costUsd = this.computeCostUsd(model, promptTokens, completionTokens);
    const entry: UsageEntry = {
      timestamp: new Date().toISOString(),
      model,
      promptTokens,
      completionTokens,
      costUsd,
    };
    this.entries.push(entry);
    return entry;
  }

  getSummary() {
    const totalPromptTokens = this.entries.reduce((s, e) => s + e.promptTokens, 0);
    const totalCompletionTokens = this.entries.reduce((s, e) => s + e.completionTokens, 0);
    const totalCostUsd = Number(this.entries.reduce((s, e) => s + e.costUsd, 0).toFixed(6));
    return {
      requestCount: this.entries.length,
      totalPromptTokens,
      totalCompletionTokens,
      totalTokens: totalPromptTokens + totalCompletionTokens,
      totalCostUsd,
      dailyBudgetUsd: this.dailyBudgetUsd,
      budgetRemainingUsd: Number(Math.max(0, this.dailyBudgetUsd - totalCostUsd).toFixed(6)),
    };
  }

  isWithinBudget(): boolean {
    return this.getSummary().totalCostUsd < this.dailyBudgetUsd;
  }
}

export const costTracker = new TokenCostTracker();
