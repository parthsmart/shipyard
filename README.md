# ShipYard

A Next.js and TypeScript product catalog for outdoor and everyday gear.

Run locally with Node.js 20.9+.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Select a product to view its description and specs.

To verify the production build, run `npm run build` and then `npm start`.
The build prerenders all six product pages. Visit `/products/nope` to check the custom 404.
