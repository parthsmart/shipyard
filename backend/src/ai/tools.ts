import { z } from "zod";
import { catalogVectorStore } from "./rag.js";
import { isAllowedTool } from "./security.js";

export interface ToolDefinition {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

export const TOOL_DEFINITIONS: ToolDefinition[] = [
  {
    type: "function",
    function: {
      name: "searchCatalog",
      description: "Search ShipYard outdoor gear catalog using semantic retrieval.",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string", description: "Gear keywords or use case" },
          topK: { type: "number", description: "Max results (1-5)" },
        },
        required: ["query"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "checkInventory",
      description: "Check real-time stock level for a product slug.",
      parameters: {
        type: "object",
        properties: {
          slug: { type: "string", description: "Product slug e.g. ridge-pack" },
        },
        required: ["slug"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "calculateShipping",
      description: "Estimate shipping cost and delivery days for an order subtotal.",
      parameters: {
        type: "object",
        properties: {
          subtotalUsd: { type: "number", description: "Order subtotal in USD" },
          express: { type: "boolean", description: "Whether express shipping is requested" },
        },
        required: ["subtotalUsd"],
      },
    },
  },
];

const INVENTORY_SNAPSHOT: Record<string, number> = {
  "beacon-lantern": 24,
  "field-compass": 18,
  "ridge-pack": 9,
  "tideline-bottle": 42,
  "wave-runner": 6,
};

export async function executeTool(name: string, rawArgs: unknown): Promise<unknown> {
  if (!isAllowedTool(name)) {
    throw new Error(`Tool "${name}" is not in the allowlist`);
  }

  switch (name) {
    case "searchCatalog": {
      const { query, topK } = z
        .object({ query: z.string().min(1), topK: z.number().int().min(1).max(5).default(3) })
        .parse(rawArgs);
      return catalogVectorStore.retrieve(query, topK).map((d) => ({
        id: d.id,
        text: d.text,
        score: Number(d.score.toFixed(3)),
      }));
    }
    case "checkInventory": {
      const { slug } = z.object({ slug: z.string().min(1) }).parse(rawArgs);
      const stock = INVENTORY_SNAPSHOT[slug] ?? 0;
      return { slug, inStock: stock > 0, unitsAvailable: stock };
    }
    case "calculateShipping": {
      const { subtotalUsd, express } = z
        .object({ subtotalUsd: z.number().min(0), express: z.boolean().default(false) })
        .parse(rawArgs);
      if (express) return { shippingUsd: 18, estimatedDays: "1-2 business days" };
      return subtotalUsd >= 100
        ? { shippingUsd: 0, estimatedDays: "3-5 business days (Free)" }
        : { shippingUsd: 8, estimatedDays: "3-5 business days" };
    }
    default:
      throw new Error(`Unhandled tool: ${name}`);
  }
}
