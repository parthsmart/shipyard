import type { Metadata } from "next";
import ProductCard from "./components/ProductCard";
import { products } from "./data/products";

export const metadata: Metadata = {
  title: "ShipYard | Gear for builders, runners, and explorers",
  description: "Browse running shoes, wireless earbuds, daypacks, and outdoor gear in the ShipYard catalog.",
};

export default function HomePage() {
  return (
    <main className="shell">
      <header className="hero">
        <h1>ShipYard</h1>
        <p>Gear for people who build, run, and explore.</p>
      </header>
      <section aria-labelledby="catalog-title">
        <div className="section-head">
          <h2 id="catalog-title">All products</h2>
          <p>{products.length} items</p>
        </div>
        <div className="grid">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} prioritize={index === 0} />
          ))}
        </div>
      </section>
    </main>
  );
}
