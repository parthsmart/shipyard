"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="shell">
      <div className="route-status">
        <h1>Something went wrong</h1>
        <p>We couldn’t load this page. Please try again.</p>
        <button type="button" onClick={reset}>Try again</button>
      </div>
    </main>
  );
}
