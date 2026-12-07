import mongoose, { Schema, type InferSchemaType } from "mongoose";

// Referenced relationship (1-to-many unbounded: Reviews reference Product by ObjectId)
const reviewSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    author: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
  },
  { timestamps: true },
);

reviewSchema.index({ productId: 1, createdAt: -1 });

export type ReviewDoc = InferSchemaType<typeof reviewSchema>;
export const ReviewModel = mongoose.model("Review", reviewSchema);
