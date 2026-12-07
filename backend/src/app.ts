import express from "express";
import cors from "cors";
import helmet from "helmet";
import { z } from "zod";
import { env } from "./config/env.js";
import { runGearAdvisorAgent } from "./ai/agent.js";
import { costTracker } from "./ai/costTracker.js";
import { streamTextTokens } from "./ai/llmClient.js";
import {
  createProduct,
  deleteProduct,
  getCategoryAnalytics,
  listProducts,
  updateProductStock,
} from "./services/catalogService.js";
import { broadcastEvent } from "./ws/realtime.js";

export function createApp() {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN }));
  app.use(express.json({ limit: "1mb" }));

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok", service: "shipyard-backend" });
  });

  // MongoDB Catalog CRUD & Aggregation
  app.get("/api/products", async (req, res, next) => {
    try {
      const products = await listProducts({
        category: typeof req.query.category === "string" ? req.query.category : undefined,
        q: typeof req.query.q === "string" ? req.query.q : undefined,
      });
      res.status(200).json({ products });
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/products/analytics", async (_req, res, next) => {
    try {
      const analytics = await getCategoryAnalytics();
      res.status(200).json({ analytics });
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/products", async (req, res, next) => {
    try {
      const body = z
        .object({
          slug: z.string().min(2),
          name: z.string().min(2),
          category: z.string().min(2),
          priceUsd: z.number().nonnegative(),
          description: z.string().min(5),
          variants: z
            .array(z.object({ sku: z.string(), color: z.string(), stock: z.number().int().min(0) }))
            .optional(),
        })
        .parse(req.body);
      const product = await createProduct(body);
      res.status(201).json({ product });
    } catch (err) {
      next(err);
    }
  });

  app.patch("/api/products/:slug/stock", async (req, res, next) => {
    try {
      const { sku, stock } = z
        .object({ sku: z.string().min(1), stock: z.number().int().min(0) })
        .parse(req.body);
      const updated = await updateProductStock(String(req.params.slug), sku, stock);
      if (!updated) {
        res.status(404).json({ error: "Product or SKU not found" });
        return;
      }
      broadcastEvent("INVENTORY_UPDATED", { slug: req.params.slug, sku, stock });
      res.status(200).json({ product: updated });
    } catch (err) {
      next(err);
    }
  });

  app.delete("/api/products/:slug", async (req, res, next) => {
    try {
      const deleted = await deleteProduct(String(req.params.slug));
      if (!deleted) {
        res.status(404).json({ error: "Product not found" });
        return;
      }
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  });

  // AI Gear Advisor (Multi-step agent + RAG + Tool use + Structured output)
  app.post("/api/ai/advise", async (req, res, next) => {
    try {
      const { query } = z.object({ query: z.string().min(2).max(500) }).parse(req.body);
      const result = await runGearAdvisorAgent(query);
      if (result.blocked) {
        res.status(400).json({ error: "Unsafe prompt detected", reason: result.reason });
        return;
      }
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  });

  // SSE Streaming endpoint
  app.get("/api/ai/stream", async (req, res) => {
    const query = typeof req.query.q === "string" ? req.query.q : "camping lantern";
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const result = await runGearAdvisorAgent(query);
    const text = result.blocked
      ? "Request blocked by safety policy."
      : (result.output?.answer ?? "No recommendation available.");

    for await (const chunk of streamTextTokens(text)) {
      res.write(`data: ${JSON.stringify({ token: chunk })}\n\n`);
    }
    res.write("event: done\ndata: {}\n\n");
    res.end();
  });

  app.get("/api/ai/usage", (_req, res) => {
    res.status(200).json(costTracker.getSummary());
  });

  return app;
}
