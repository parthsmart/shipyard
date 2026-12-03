import Link from "next/link";

export default function NotFound() {
  return (
    <main className="shell missing">
      <h1>Product not found</h1>
      <p>We couldn’t find that item in the ShipYard catalog.</p>
      <Link href="/" className="back">← Back to catalog</Link>
    </main>
  );
}
