# ShipYard

ShipYard is a Next.js and TypeScript catalog for outdoor and everyday gear.

- [Live storefront](https://parthsmart.github.io/shipyard/)
- [Lighthouse Mobile Performance report](docs/lighthouse-mobile.png)

The deployed homepage scored **98/100** in a Lighthouse 12.8.2 Mobile Performance audit on December 3, 2026. Largest Contentful Paint was **2.5 s**, and Cumulative Layout Shift was **0**. These are lab measurements and can vary between runs.

## Run locally

Use Node.js 24, the version used by the deployment workflow.

```sh
npm ci
npm run dev
```

Open [http://localhost:3000/shipyard/](http://localhost:3000/shipyard/). Select any of the six products to see its details and open the sample reviews. Visit `/shipyard/products/nope/` to check the custom 404.

## Build and deploy

`npm run build` exports the site to `out/`. The GitHub Actions workflow publishes that directory to GitHub Pages with the `/shipyard` base path. Product photos are pre-encoded WebP files, and the app self-hosts Inter. The ratings chart loads only when a visitor selects **Show reviews**.
