import type { BagItem, Lang, Product, Settings } from "./schema";
export function priceOf(p: Product, variant = "") {
  return (
    p.variants.find((v) => v.id === variant)?.price ??
    (p.variants.length ? Math.min(...p.variants.map((v) => v.price)) : p.price)
  );
}
export function money(
  cop: number,
  currency: "COP" | "USD",
  lang: Lang,
  rate: number,
) {
  return `${currency === "USD" ? "≈ " : ""}${new Intl.NumberFormat(lang === "es" ? "es-CO" : "en-US", { style: "currency", currency, maximumFractionDigits: currency === "COP" ? 0 : 2 }).format(currency === "USD" ? cop / rate : cop)} ${currency}`;
}
export function normalizeBag(items: BagItem[], products: Product[]): BagItem[] {
  const map = new Map<string, BagItem>();
  for (const i of items) {
    const p = products.find((p) => p.sku === i.sku && p.published);
    if (!p || p.status === "sold_out" || p.stock === 0) continue;
    const v = p.variants.find((v) => v.id === i.variant);
    if ((p.variants.length && !v) || v?.stock === 0) continue;
    const key = i.sku + ":" + i.variant;
    const stock = v?.stock ?? p.stock ?? 99;
    map.set(key, {
      sku: i.sku,
      variant: i.variant,
      quantity: Math.min(
        99,
        stock,
        Math.max(1, Math.floor(Number(i.quantity) || 1)) +
          (map.get(key)?.quantity ?? 0),
      ),
    });
  }
  return [...map.values()];
}
export function total(items: BagItem[], products: Product[]) {
  return items.reduce((sum, i) => {
    const p = products.find((p) => p.sku === i.sku);
    return sum + (p ? priceOf(p, i.variant) * i.quantity : 0);
  }, 0);
}
export function quoteUrl(
  items: BagItem[],
  products: Product[],
  settings: Settings,
  lang: Lang,
  currency: "COP" | "USD",
  note: string,
) {
  const valid = normalizeBag(items, products);
  const lines = valid.map((i) => {
    const p = products.find((p) => p.sku === i.sku)!;
    const v = p.variants.find((v) => v.id === i.variant);
    return `${p.sku} | ${p.title[lang]} | ${v?.label ?? "—"} | x${i.quantity} | ${money(priceOf(p, i.variant), "COP", lang, settings.usdRate)}${currency === "USD" ? " / " + money(priceOf(p, i.variant), "USD", lang, settings.usdRate) : ""}`;
  });
  return whatsapp(
    settings,
    `${lang === "es" ? "Solicitud de cotización" : "Quote request"} · MOISAICE JM\n${lines.join("\n")}\nSubtotal: ${money(total(valid, products), "COP", lang, settings.usdRate)}${currency === "USD" ? " / " + money(total(valid, products), "USD", lang, settings.usdRate) + " (USD " + settings.rateKind + "; COP/USD " + settings.usdRate + ")" : ""}\n${note.slice(0, 2000)}\n${settings.policies[lang]}`,
  );
}
export function whatsapp(settings: Settings, text: string) {
  return `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(text)}`;
}
export function diameter(circumference: number) {
  return circumference / Math.PI;
}
export function fold(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}
export function csvExport(products: Product[]) {
  return (
    "\uFEFFsku,record\r\n" +
    products
      .map((p) => `${p.sku},"${JSON.stringify(p).replaceAll('"', '""')}"`)
      .join("\r\n")
  );
}
export function csvImport(text: string) {
  return text
    .replace(/^\uFEFF/, "")
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => {
      const match = line.match(/^(MJ-\d{3}),"(.*)"$/);
      if (!match) throw Error("Invalid CSV");
      const p = JSON.parse(match[2].replaceAll('""', '"'));
      if (p.sku !== match[1]) throw Error("SKU mismatch");
      return p;
    });
}
