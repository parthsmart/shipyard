import ProductCard from "./components/ProductCard";
import { products } from "./data/products";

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
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </main>
  );
}
