import Link from "next/link";
export default function NotFound() {
  return (
    <main className="page">
      <h1>404</h1>
      <p>Pieza o página no encontrada. / Piece or page not found.</p>
      <Link href="/">MOISAICE JM</Link>
    </main>
  );
}
