import type { MetadataRoute } from "next";
import { indexingApproved } from "@/lib/seo";
import { readStore } from "@/lib/server";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!indexingApproved()) return [];
  const { products } = await readStore();
  return [
    "",
    "/collections/all",
    "/atelier",
    "/guide",
    "/look",
    ...["cadenas", "pulseras", "anillos", "relojes", "sets"].map(
      (c) => "/collections/" + c,
    ),
    ...products.map((p) => "/product/" + p.slug),
  ].map((path) => ({ url: process.env.SITE_URL + path }));
}
