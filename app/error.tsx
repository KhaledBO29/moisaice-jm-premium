"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="page">
      <h1>Temporalmente no disponible / Temporarily unavailable</h1>
      <p>Inténtalo de nuevo. / Please try again.</p>
      <button onClick={reset}>Reintentar / Retry</button>
    </main>
  );
}
