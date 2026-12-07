import { ProductModel } from "../models/Product.js";

export async function listProducts(filter: { category?: string; q?: string } = {}) {
  const query: Record<string, unknown> = {};
  if (filter.category) query.category = filter.category;
  if (filter.q) query.$text = { $search: filter.q };
  return ProductModel.find(query).sort({ createdAt: -1 }).lean();
}

export async function createProduct(input: {
  slug: string;
  name: string;
  category: string;
  priceUsd: number;
  description: string;
  variants?: Array<{ sku: string; color: string; stock: number }>;
}) {
  return ProductModel.create(input);
}

export async function updateProductStock(slug: string, sku: string, stock: number) {
  return ProductModel.findOneAndUpdate(
    { slug, "variants.sku": sku },
    { $set: { "variants.$.stock": stock, inStock: stock > 0 } },
    { new: true },
  ).lean();
}

export async function deleteProduct(slug: string) {
  return ProductModel.findOneAndDelete({ slug }).lean();
}

/**
 * MongoDB aggregation pipeline:
 * Joins reviews, unwinds variants to sum total inventory, and groups by category.
 */
export async function getCategoryAnalytics() {
  return ProductModel.aggregate([
    {
      $lookup: {
        from: "reviews",
        localField: "_id",
        foreignField: "productId",
        as: "reviews",
      },
    },
    {
      $addFields: {
        avgRating: { $ifNull: [{ $avg: "$reviews.rating" }, 0] },
        totalStock: { $sum: "$variants.stock" },
      },
    },
    {
      $group: {
        _id: "$category",
        productCount: { $sum: 1 },
        avgPriceUsd: { $avg: "$priceUsd" },
        avgRating: { $avg: "$avgRating" },
        totalStock: { $sum: "$totalStock" },
      },
    },
    { $sort: { productCount: -1, _id: 1 } },
    {
      $project: {
        _id: 0,
        category: "$_id",
        productCount: 1,
        avgPriceUsd: { $round: ["$avgPriceUsd", 2] },
        avgRating: { $round: ["$avgRating", 2] },
        totalStock: 1,
      },
    },
  ]);
}
