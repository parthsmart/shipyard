import Image from "next/image";
import Link from "next/link";
import { formatPrice, type Product } from "../data/products";

export default function ProductCard({ product, prioritize = false }: { product: Product; prioritize?: boolean }) {
  return (
    <article className="card">
      <Link href={`/products/${product.id}`} className="card-link">
        <div className="product-art" style={{ backgroundColor: product.accent }}>
          <Image
            src={product.image.src}
            alt={product.image.alt}
            fill
            loading={prioritize ? "eager" : undefined}
            fetchPriority={prioritize ? "high" : undefined}
            sizes="(min-width: 1232px) 285px, (min-width: 1005px) 25vw, (min-width: 757px) 33vw, (min-width: 510px) 50vw, calc(100vw - 2rem)"
          />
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
