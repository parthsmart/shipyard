import mongoose, { Schema, type InferSchemaType } from "mongoose";

// Embedded subdocuments (1-to-few: variants & technical specs live inside Product)
const variantSchema = new Schema(
  {
    sku: { type: String, required: true },
    color: { type: String, required: true },
    stock: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const productSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    priceUsd: { type: Number, required: true, min: 0 },
    description: { type: String, required: true },
    specs: { type: Map, of: String, default: {} },
    variants: { type: [variantSchema], default: [] },
    inStock: { type: Boolean, default: true },
  },
  { timestamps: true },
);

// Indexes for query performance (Mongo)
productSchema.index({ category: 1, priceUsd: 1 });
productSchema.index({ name: "text", description: "text" });

export type ProductDoc = InferSchemaType<typeof productSchema>;
export const ProductModel = mongoose.model("Product", productSchema);
