import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: {
    default: "MOISAICE JM · Brillo que deja huella",
    template: "%s | MOISAICE JM",
  },
  description:
    "Urban Luxury Jewelry. Colecciones y asesoría personalizada en Colombia. / Collections and personal advice in Colombia.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "MOISAICE JM · Urban Luxury Jewelry",
    description: "Brillo que deja huella. / Shine that leaves a mark.",
    type: "website",
    locale: "es_CO",
    alternateLocale: "en_US",
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es-CO">
      <body>{children}</body>
    </html>
  );
}
