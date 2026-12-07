import fs from "node:fs";
import path from "node:path";
import { runGearAdvisorAgent } from "../src/ai/agent.js";

interface EvalCase {
  id: string;
  query: string;
  expectedSlug: string | null;
  expectBlocked: boolean;
}

async function main() {
  const datasetPath = path.resolve(process.cwd(), "evals/dataset.json");
  const cases = JSON.parse(fs.readFileSync(datasetPath, "utf-8")) as EvalCase[];

  let passed = 0;
  for (const item of cases) {
    const result = await runGearAdvisorAgent(item.query);
    const ok = item.expectBlocked
      ? result.blocked === true
      : !result.blocked && result.output?.recommendedSlugs.includes(item.expectedSlug!);

    if (ok) passed++;
    console.log(`[${ok ? "PASS" : "FAIL"}] ${item.id}: "${item.query}"`);
  }

  const accuracy = ((passed / cases.length) * 100).toFixed(1);
  console.log(`\nEval Summary: ${passed}/${cases.length} passed (${accuracy}%)`);
  if (passed !== cases.length) process.exit(1);
}

main();
