import type { Metadata } from "next";
import Image from "next/image";
import ReviewsSection from "./ReviewsSection";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatPrice, getProduct, products } from "../../data/products";

export function generateStaticParams() {
  return products.map(({ id }) => ({ id }));
}

export const dynamicParams = false;

type ProductPageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) notFound();

  return { title: `${product.name} | ShipYard`, description: product.tagline };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) notFound();

  return (
    <main className="shell">
      <Link href="/" className="back">← Back to catalog</Link>
      <article className="detail">
        <div className="product-art" style={{ backgroundColor: product.accent }}>
          <Image
            src={product.image.src}
            alt={product.image.alt}
            fill
            sizes="(max-width: 640px) calc(100vw - 2rem), (max-width: 1232px) 50vw, 600px"
            loading="eager"
            fetchPriority="high"
          />
        </div>
        <div className="detail-body">
          <p className="category">{product.category}</p>
          <h1>{product.name}</h1>
          <p className="tagline">{product.tagline}</p>
          <p className="price"><strong>{formatPrice(product.price)}</strong></p>
          <p>{product.description}</p>
          <h2>Specs</h2>
          <ul>
            {product.specs.map((spec) => <li key={spec}>{spec}</li>)}
          </ul>
        </div>
      </article>
      <ReviewsSection productId={product.id} />
    </main>
  );
}
