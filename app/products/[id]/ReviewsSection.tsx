"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

const Reviews = dynamic(() => import("./Reviews"), {
  ssr: false,
  loading: () => <p className="review-status" role="status">Loading reviews…</p>,
});

export default function ReviewsSection({ productId }: { productId: string }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="reviews" aria-labelledby="reviews-heading">
      <div className="reviews-heading">
        <h2 id="reviews-heading">Product reviews</h2>
        <button type="button" aria-expanded={expanded} aria-controls="product-reviews"
          onClick={() => setExpanded(!expanded)}>
          {expanded ? "Hide reviews" : "Show reviews"}
        </button>
      </div>
      <div id="product-reviews" hidden={!expanded}>
        {expanded && <Reviews productId={productId} />}
      </div>
    </section>
  );
}
