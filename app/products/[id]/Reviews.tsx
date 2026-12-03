"use client";

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const sampleRatings: Record<string, readonly number[]> = {
  "wave-runner": [16, 8, 3, 1, 0],
  "pulse-buds": [12, 7, 3, 2, 1],
  "ridge-pack": [14, 5, 1, 1, 0],
  "tideline-bottle": [11, 5, 2, 0, 0],
  "beacon-lantern": [10, 6, 1, 1, 0],
  "field-compass": [8, 4, 2, 0, 1],
};

export default function Reviews({ productId }: { productId: string }) {
  const counts = sampleRatings[productId];
  if (!counts) return <p>No ratings are available for this product.</p>;

  const data = counts.map((count, index) => ({
    stars: 5 - index,
    count,
  }));

  return (
    <div className="reviews-content">
      <p>Sample ratings for this demo catalog.</p>
      <div className="ratings-chart" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis dataKey="stars" unit=" ★" />
            <YAxis allowDecimals={false} width={32} />
            <Tooltip />
            <Bar dataKey="count" name="Ratings" fill="#346451" isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="rating-counts" aria-label="Rating totals">
        {data.map(({ stars, count }) => (
          <li key={stars}>{stars} {stars === 1 ? "star" : "stars"} · {count}</li>
        ))}
      </ul>
    </div>
  );
}
