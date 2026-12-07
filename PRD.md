# Product Requirements Document (PRD) — ShipYard

## 1. Overview
ShipYard is an outdoor-gear e-commerce catalog built with Next.js and an Express + TypeScript backend featuring MongoDB/Mongoose analytics, WebSocket real-time inventory updates, and an AI Gear Advisor suite.

## 2. Functional Requirements
- **FR-1 (Catalog & NoSQL)**: MongoDB product catalog with embedded variants/specs, referenced reviews, text/category indexing, and category analytics aggregation pipelines.
- **FR-2 (Real-Time Updates)**: WebSocket (`/ws`) broadcasting live `INVENTORY_UPDATED` events when stock changes.
- **FR-3 (AI Gear Advisor)**:
  - Semantic catalog search via RAG (embeddings + cosine similarity).
  - Multi-step tool-using agent (`searchCatalog`, `checkInventory`, `calculateShipping`) returning Zod-validated structured JSON.
  - SSE streaming endpoint (`/api/ai/stream`) and token/cost monitoring (`/api/ai/usage`).
  - Prompt injection detection, delimiter isolation, and tool allowlisting.

## 3. Non-Functional Requirements
- Containerized via `docker-compose.yml` (MongoDB 7 + Backend API).
- Automated LLM eval suite (`npm run evals`) and Vitest + Supertest tests (`npm test`).
