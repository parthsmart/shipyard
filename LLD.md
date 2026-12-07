# Low-Level Design (LLD) — ShipYard

## 1. MongoDB Data Models (`backend/src/models/`)
- `Product`: Embedded `variants` (`sku`, `color`, `stock`) and `specs` map; compound index `{ category: 1, priceUsd: 1 }` and text index `{ name: "text", description: "text" }`.
- `Review`: References `Product` via `productId: ObjectId` with index `{ productId: 1, createdAt: -1 }`.
- `CartSession`: TTL index on `expiresAt` (`expireAfterSeconds: 0`).
- `catalogService.ts`: `getCategoryAnalytics()` runs `$lookup` (reviews) → `$addFields` → `$group` → `$sort` → `$project`.

## 2. AI App Engineering (`backend/src/ai/`)
- `security.ts`: `detectPromptInjection()`, `isolateUntrustedInput()` (`<user_query>` delimiters), `isAllowedTool()`.
- `rag.ts`: `embedTextLocal()`, `cosineSimilarity()`, `InMemoryVectorStore.retrieve()`.
- `tools.ts`: JSON schema `TOOL_DEFINITIONS` + Zod-validated `executeTool()`.
- `agent.ts`: `runGearAdvisorAgent()` executes RAG + inventory + shipping tools and validates output against `AdvisorOutputSchema`.
- `costTracker.ts`: `TokenCostTracker` computes per-model USD cost and enforces daily budget.

## 3. Verification
- `backend/evals/runEvals.ts`: 5 eval cases (catalog retrieval + injection defense, 5/5 passing).
- `backend/tests/ai.test.ts`: 5 Vitest + Supertest tests (5/5 passing).
