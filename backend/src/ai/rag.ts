export interface VectorDocument {
  id: string;
  text: string;
  metadata: Record<string, string | number>;
  embedding: number[];
}

const EMBEDDING_DIM = 64;

/**
 * Generates a normalized deterministic embedding vector (used locally or as fallback
 * when no remote embedding API key is configured).
 */
export function embedTextLocal(text: string): number[] {
  const vec = new Array<number>(EMBEDDING_DIM).fill(0);
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  for (const token of tokens) {
    let hash = 2166136261;
    for (let i = 0; i < token.length; i++) {
      hash ^= token.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const idx = Math.abs(hash) % EMBEDDING_DIM;
    vec[idx] += 1;
  }

  const norm = Math.hypot(...vec) || 1;
  return vec.map((v) => v / norm);
}

export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    dot += a[i] * b[i];
  }
  return dot;
}

export class InMemoryVectorStore {
  private docs: VectorDocument[] = [];

  indexDocuments(items: Array<{ id: string; text: string; metadata?: Record<string, string | number> }>): void {
    this.docs = items.map((item) => ({
      id: item.id,
      text: item.text,
      metadata: item.metadata ?? {},
      embedding: embedTextLocal(item.text),
    }));
  }

  retrieve(query: string, topK = 3): Array<VectorDocument & { score: number }> {
    const queryVec = embedTextLocal(query);
    return this.docs
      .map((doc) => ({ ...doc, score: cosineSimilarity(queryVec, doc.embedding) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }
}

export const catalogVectorStore = new InMemoryVectorStore();
catalogVectorStore.indexDocuments([
  {
    id: "beacon-lantern",
    text: "Beacon Lantern: 400-lumen rechargeable camping lantern with 48-hour battery life and IPX5 weather resistance. Price $49.",
    metadata: { category: "Lighting", priceUsd: 49 },
  },
  {
    id: "field-compass",
    text: "Field Compass: Precision liquid-filled baseplate navigation compass with luminous bezel for night trekking. Price $34.",
    metadata: { category: "Navigation", priceUsd: 34 },
  },
  {
    id: "ridge-pack",
    text: "Ridge Pack 35L: Ultralight waterproof hiking backpack with aluminum frame and hydration sleeve. Price $129.",
    metadata: { category: "Packs", priceUsd: 129 },
  },
  {
    id: "tideline-bottle",
    text: "Tideline Bottle 1L: Double-wall vacuum insulated stainless steel water bottle, keeps cold 24h. Price $28.",
    metadata: { category: "Hydration", priceUsd: 28 },
  },
  {
    id: "wave-runner",
    text: "Wave Runner Jacket: Breathable 3-layer seam-sealed rain shell for coastal storms. Price $159.",
    metadata: { category: "Apparel", priceUsd: 159 },
  },
]);
