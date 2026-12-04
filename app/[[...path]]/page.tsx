import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { readStore } from "@/lib/server";
import { StoreProvider } from "@/components/store-provider";
import { Shell } from "@/components/shell";
import { Home, Catalog, Bag, Look, Atelier, Guide } from "@/components/views";
import { ProductView } from "@/components/product";
import { categories } from "@/lib/i18n";
import { indexingApproved } from "@/lib/seo";
export const dynamic = "force-dynamic";
type Props = {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<{ sku?: string }>;
};
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { path = [] } = await params;
  const index = indexingApproved() && !["bag", "wishlist"].includes(path[0]);
  const base: Metadata = {
    robots: { index, follow: index },
    alternates: index
      ? { canonical: process.env.SITE_URL + "/" + path.join("/") }
      : undefined,
  };
  if (path[0] === "product") {
    const { products } = await readStore();
    const p = products.find((p) => p.slug === path[1]);
    if (p)
      return {
        ...base,
        title: p.title.es + " / " + p.title.en,
        description: p.description.es + " / " + p.description.en,
      };
  }
  return base;
}
export default async function Page({ params, searchParams }: Props) {
  const { path = [] } = await params;
  const store = await readStore();
  let content;
  switch (path[0]) {
    case undefined:
      content = <Home />;
      break;
    case "collections":
      if (path.length !== 2 || !(path[1] === "all" || path[1] in categories))
        notFound();
      content = <Catalog key={path[1]} category={path[1]} />;
      break;
    case "product": {
      const p = store.products.find((p) => p.slug === path[1]);
      if (!p || path.length !== 2) notFound();
      content = <ProductView product={p} />;
      break;
    }
    case "wishlist":
      content = <Catalog wishlist />;
      break;
    case "bag":
      content = <Bag />;
      break;
    case "look":
      content = <Look />;
      break;
    case "atelier":
      content = <Atelier reference={(await searchParams).sku} />;
      break;
    case "guide":
      content = <Guide />;
      break;
    default:
      notFound();
  }
  if (path.length > 1 && !["collections", "product"].includes(path[0]))
    notFound();
  return (
    <StoreProvider {...store}>
      <Shell>{content}</Shell>
    </StoreProvider>
  );
}
