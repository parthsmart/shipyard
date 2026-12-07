# High-Level Design (HLD) — ShipYard

## 1. System Architecture
```
[Next.js Frontend (App Router)]
        │  REST / SSE / WebSocket (/ws)
        ▼
[Express + WS Backend (backend/src/app.ts & server.ts)]
   ├── Catalog Service ──► [MongoDB 7 (Mongoose)]
   ├── WebSocket Server (/ws) ──► Live Inventory Broadcasts
   └── AI Gear Advisor Pipeline:
         1. Prompt Injection Gate (security.ts)
         2. RAG Vector Store (rag.ts)
         3. Multi-Step Tool Agent (agent.ts + tools.ts)
         4. LLM Client & Cost Tracker (llmClient.ts + costTracker.ts)
         5. Zod Structured Output Validator
```

## 2. Deployment
- `docker-compose.yml` runs `mongo:7` and `backend` (`backend/Dockerfile`).
