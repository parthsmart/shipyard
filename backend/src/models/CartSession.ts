import mongoose, { Schema } from "mongoose";

const cartSessionSchema = new Schema({
  sessionId: { type: String, required: true, unique: true },
  items: [
    {
      productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
      sku: { type: String, required: true },
      quantity: { type: Number, required: true, min: 1 },
    },
  ],
  expiresAt: { type: Date, required: true },
});

// TTL index automatically evicts expired cart sessions
cartSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const CartSessionModel = mongoose.model("CartSession", cartSessionSchema);
