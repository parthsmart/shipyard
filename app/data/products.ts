import { basePath } from "../../site-config";

export type Product = {
  id: string;
  name: string;
  price: number;
  category: string;
  tagline: string;
  description: string;
  specs: readonly string[];
  image: { src: string; alt: string };
  accent: string;
};

export const products: readonly Product[] = [
  {
    id: "wave-runner",
    name: "Wave Runner",
    price: 129,
    category: "Footwear",
    tagline: "Lightweight shoes for everyday miles.",
    description: "A breathable mesh upper and a cushioned midsole make the Wave Runner comfortable on short runs and long walks.",
    specs: ["Engineered mesh upper", "Rubber outsole", "8 mm heel-to-toe drop"],
    image: { src: basePath + "/products/wave-runner.webp", alt: "Forest-green running shoe with a cream midsole" },
    accent: "#ecd084",
  },
  {
    id: "pulse-buds",
    name: "Pulse Buds",
    price: 89,
    category: "Audio",
    tagline: "Wireless earbuds for runs and commutes.",
    description: "A pocket-sized case tops up these earbuds between workouts. The three included tip sizes let you choose a secure fit.",
    specs: ["Bluetooth 5.3", "IPX4 splash resistance", "Three sizes of silicone tips"],
    image: { src: basePath + "/products/pulse-buds.webp", alt: "Charcoal wireless earbuds in an open charging case" },
    accent: "#bad0dd",
  },
  {
    id: "ridge-pack",
    name: "Ridge Pack",
    price: 74,
    category: "Packs",
    tagline: "A compact daypack for city and trail.",
    description: "The Ridge Pack holds a day's essentials, with an exterior bottle pocket and a padded sleeve to keep a laptop separate.",
    specs: ["18 L capacity", "Ripstop nylon", "Padded 13-inch laptop sleeve"],
    image: { src: basePath + "/products/ridge-pack.webp", alt: "Olive daypack with a front zipper and side pocket" },
    accent: "#c4cb99",
  },
  {
    id: "tideline-bottle",
    name: "Tideline Bottle",
    price: 32,
    category: "Hydration",
    tagline: "An insulated bottle with a carry loop.",
    description: "The double-wall bottle keeps drinks at temperature on long outings. A wide opening makes it easy to add ice or clean the interior.",
    specs: ["750 mL capacity", "Stainless steel body", "Screw cap with carry loop"],
    image: { src: basePath + "/products/tideline-bottle.webp", alt: "Violet insulated bottle with a carry-loop cap" },
    accent: "#ded0e9",
  },
  {
    id: "beacon-lantern",
    name: "Beacon Lantern",
    price: 48,
    category: "Lighting",
    tagline: "A rechargeable lantern for camp and home.",
    description: "A diffuser spreads the light across a tent or table, and the built-in hook lets you hang it overhead.",
    specs: ["USB-C charging", "Three brightness settings", "Folding hanging hook"],
    image: { src: basePath + "/products/beacon-lantern.webp", alt: "Green camping lantern with a white diffuser" },
    accent: "#e8b795",
  },
  {
    id: "field-compass",
    name: "Field Compass",
    price: 27,
    category: "Navigation",
    tagline: "A simple baseplate compass for map work.",
    description: "A clear baseplate makes it easier to line up the compass with your map. The lanyard keeps it within reach on the trail.",
    specs: ["Rotating bezel", "Clear acrylic baseplate", "Removable lanyard"],
    image: { src: basePath + "/products/field-compass.webp", alt: "Clear baseplate compass with a red magnetic needle" },
    accent: "#a8cfc4",
  },
];

export function getProduct(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(price);
}
