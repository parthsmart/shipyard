import Link from "next/link";
import { formatPrice, type Product } from "../data/products";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <article className="card">
      <Link href={`/products/${product.id}`} className="card-link">
        <div className="product-art" style={{ backgroundColor: product.accent }} aria-hidden="true">
          {product.emoji}
        </div>
        <div className="card-body">
          <p className="category">{product.category}</p>
          <h3>{product.name}</h3>
          <p className="tagline">{product.tagline}</p>
          <div className="card-footer">
            <strong>{formatPrice(product.price)}</strong>
            <span aria-hidden="true">↗</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
