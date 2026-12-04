"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useStore } from "./store-provider";
import { Photo, ProductCard } from "./product";
import { categories } from "@/lib/i18n";
import {
  diameter,
  fold,
  money,
  normalizeBag,
  priceOf,
  quoteUrl,
  total,
  whatsapp,
} from "@/lib/commerce";
import type { Product } from "@/lib/schema";
export function Home() {
  const s = useStore();
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">MOISAICE JM / THE ICE COLLECTION</p>
          <h1>
            {s.lang === "es" ? (
              <>
                El brillo
                <br />
                tiene <em>carácter.</em>
              </>
            ) : (
              <>
                Shine with
                <br />
                <em>character.</em>
              </>
            )}
          </h1>
          <p>
            {s.t.tagline}
            <br />
            <span>{s.t.intro}</span>
          </p>
          <Link className="button champagne" href="/collections/all">
            {s.t.discover}
          </Link>
          <small>COLOMBIA · URBAN LUXURY</small>
        </div>
        <div className="hero-art hero-photograph">
          <Image
            src="/editorial/MJ-001_Cadena_Estelar_Concepto_IA.png"
            alt={
              s.lang === "es"
                ? "Imagen editorial conceptual de una cadena; no es fotografía del producto"
                : "Conceptual chain editorial; not a product photograph"
            }
            fill
            sizes="(max-width: 767px) 100vw, 50vw"
            preload
          />
          <div className="editorial-caption">
            <span>THE ICE COLLECTION</span>
            <small>
              {s.lang === "es"
                ? "Imagen editorial conceptual · no es fotografía del producto"
                : "Conceptual editorial image · not a product photograph"}
            </small>
          </div>
        </div>
      </section>
      <div className="value-bar">
        <span>{s.t.advisor}</span>
        <span>{s.t.transparency}</span>
        <span>{s.t.order}</span>
      </div>
      <section className="section" id="collections">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE COLLECTIONS</p>
            <h2>{s.t.collectionTitle}</h2>
          </div>
          <p>{s.t.collectionText}</p>
        </div>
        <div className="collection-grid">
          {Object.entries(categories).map(([key, title]) => {
            const cover =
              s.settings.collectionCovers?.[key as keyof typeof categories] ??
              s.products.find((p) => p.category === key && p.images.length)
                ?.images[0]?.url;
            return (
              <Link
                className={"collection-tile collection-with-photo " + key}
                href={"/collections/" + key}
                key={key}
              >
                {cover && (
                  <Image
                    src={cover}
                    alt={title[s.lang]}
                    fill
                    sizes="(max-width:767px) 50vw, 20vw"
                    unoptimized={!cover.startsWith("/")}
                  />
                )}
                <div className="collection-caption">
                  <h3>{title[s.lang]}</h3>
                  <span>
                    {s.products.filter((p) => p.category === key).length}{" "}
                    {s.t.results}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
      <section className="section featured">
        <div className="section-heading">
          <div>
            <p className="eyebrow">SELECTED PIECES</p>
            <h2>
              {s.lang === "es"
                ? "Presencia, en cada detalle."
                : "Presence, in every detail."}
            </h2>
          </div>
          <Link className="text-link" href="/collections/all">
            {s.t.all}
          </Link>
        </div>
        <div className="product-grid">
          {s.products.slice(0, 4).map((p) => (
            <ProductCard key={p.sku} product={p} />
          ))}
        </div>
      </section>
      <Look compact />
      <section className="atelier-banner">
        <p className="eyebrow">MOISAICE ATELIER</p>
        <h2>{s.t.atelierTitle}</h2>
        <p>{s.t.atelierText}</p>
        <Link className="button champagne" href="/atelier">
          {s.t.atelier}
        </Link>
      </section>
      <section className="section community">
        <p className="eyebrow">MOISAICE COMMUNITY</p>
        <h2>{s.t.community}</h2>
        <p>{s.t.communityNote}</p>
        <div className="community-photos">
          {s.products
            .filter((p) => p.images.length)
            .slice(12, 16)
            .map((p) => (
              <Link
                href={"/product/" + p.slug}
                key={p.sku}
                aria-label={p.title[s.lang]}
              >
                <Photo product={p} />
              </Link>
            ))}
        </div>
        <a
          className="text-link"
          href={s.settings.instagram}
          target="_blank"
          rel="noopener noreferrer"
        >
          @moissaice.jm
        </a>
      </section>
    </>
  );
}
export function Catalog({
  category = "all",
  wishlist = false,
}: {
  category?: string;
  wishlist?: boolean;
}) {
  const s = useStore();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState(category);
  const [sort, setSort] = useState("name");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [status, setStatus] = useState("");
  const [material, setMaterial] = useState("");
  const [stone, setStone] = useState("");
  const ps = s.products
    .filter(
      (p) =>
        (!wishlist || s.wishlist.includes(p.sku)) &&
        (cat === "all" || p.category === cat) &&
        fold(p.sku + " " + p.title.es + " " + p.title.en).includes(
          fold(query),
        ) &&
        (!min || priceOf(p) >= Number(min)) &&
        (!max || priceOf(p) <= Number(max)) &&
        (!status || p.status === status) &&
        (!material || (p.material?.[s.lang] ?? s.t.unknown) === material) &&
        (!stone || (p.stone?.[s.lang] ?? s.t.unknown) === stone),
    )
    .sort((a, b) =>
      sort === "low"
        ? priceOf(a) - priceOf(b)
        : sort === "high"
          ? priceOf(b) - priceOf(a)
          : a.title[s.lang].localeCompare(b.title[s.lang], s.lang),
    );
  return (
    <section className="page">
      <p className="eyebrow">THE ICE COLLECTION</p>
      <h1>
        {wishlist
          ? s.t.wishlist
          : cat === "all"
            ? s.t.all
            : categories[cat as keyof typeof categories]?.[s.lang]}
      </h1>
      <div className="category-tabs">
        <button onClick={() => setCat("all")} aria-pressed={cat === "all"}>
          {s.t.all}
        </button>
        {Object.entries(categories).map(([key, c]) => (
          <button
            key={key}
            onClick={() => setCat(key)}
            aria-pressed={cat === key}
          >
            {c[s.lang]}
          </button>
        ))}
      </div>
      <div className="catalog-layout">
        <aside className="filters">
          <label>
            {s.t.search}
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <div className="price-fields">
            <label>
              {s.t.min}
              <input
                type="number"
                min="0"
                value={min}
                onChange={(e) => setMin(e.target.value)}
              />
            </label>
            <label>
              {s.t.max}
              <input
                type="number"
                min="0"
                value={max}
                onChange={(e) => setMax(e.target.value)}
              />
            </label>
          </div>
          <label>
            {s.t.status}
            <select
              aria-label={s.t.status}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">{s.t.all}</option>
              {(
                [
                  "unconfirmed",
                  "made_to_order",
                  "available",
                  "sold_out",
                ] as const
              ).map((v) => (
                <option key={v} value={v}>
                  {s.t[v]}
                </option>
              ))}
            </select>
          </label>
          {(["material", "stone"] as const).map((key) => (
            <label key={key}>
              {s.t[key]}
              <select
                value={key === "material" ? material : stone}
                onChange={(e) =>
                  (key === "material" ? setMaterial : setStone)(e.target.value)
                }
              >
                <option value="">{s.t.all}</option>
                {[
                  ...new Set(
                    s.products.map((p) => p[key]?.[s.lang] ?? s.t.unknown),
                  ),
                ].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          ))}
          <button
            className="text-link"
            onClick={() => {
              setQuery("");
              setCat("all");
              setMin("");
              setMax("");
              setStatus("");
              setMaterial("");
              setStone("");
            }}
          >
            {s.t.clear}
          </button>
        </aside>
        <div>
          <div className="resultbar">
            <span role="status">
              {ps.length} {s.t.results}
            </span>
            <label>
              <span className="sr-only">{s.t.sort}</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="name">{s.t.name}</option>
                <option value="low">{s.t.low}</option>
                <option value="high">{s.t.high}</option>
              </select>
            </label>
          </div>
          {ps.length ? (
            <div className="product-grid catalog-grid">
              {ps.map((p) => (
                <ProductCard key={p.sku} product={p} />
              ))}
            </div>
          ) : (
            <Empty />
          )}
        </div>
      </div>
    </section>
  );
}
function Empty() {
  const { t } = useStore();
  return (
    <div className="empty">
      <h2>{t.empty}</h2>
      <p>{t.emptyHint}</p>
      <Link className="button primary" href="/collections/all">
        {t.back}
      </Link>
    </div>
  );
}
export function Bag() {
  const s = useStore();
  const [note, setNote] = useState("");
  const items = normalizeBag(s.bag, s.products);
  return (
    <section className="page">
      <p className="eyebrow">YOUR SELECTION</p>
      <h1>{s.t.bag}</h1>
      <p>{s.t.bagNote}</p>
      {!items.length ? (
        <Empty />
      ) : (
        <div className="bag-layout">
          <div>
            {items.map((i, index) => {
              const p = s.products.find((p) => p.sku === i.sku)!;
              return (
                <article className="bag-row" key={i.sku + i.variant}>
                  <Link href={"/product/" + p.slug}>
                    <Photo product={p} />
                  </Link>
                  <div>
                    <small>{p.sku}</small>
                    <h3>{p.title[s.lang]}</h3>
                    <p>
                      {money(
                        priceOf(p, i.variant),
                        s.currency,
                        s.lang,
                        s.settings.usdRate,
                      )}
                    </p>
                    {p.variants.length > 0 && (
                      <label>
                        {s.t.variant}
                        <select
                          value={i.variant}
                          onChange={(e) =>
                            s.set({
                              bag: normalizeBag(
                                items.map((item, j) =>
                                  j === index
                                    ? { ...item, variant: e.target.value }
                                    : item,
                                ),
                                s.products,
                              ),
                            })
                          }
                        >
                          {p.variants.map((v) => (
                            <option
                              key={v.id}
                              value={v.id}
                              disabled={v.stock === 0}
                            >
                              {v.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    <label>
                      {s.t.qty}
                      <input
                        aria-label={s.t.qty + " " + p.sku}
                        type="number"
                        min="1"
                        max={
                          p.variants.find((v) => v.id === i.variant)?.stock ??
                          p.stock ??
                          99
                        }
                        value={i.quantity}
                        onChange={(e) =>
                          s.set({
                            bag: normalizeBag(
                              items.map((item, j) =>
                                j === index
                                  ? {
                                      ...item,
                                      quantity: Number(e.target.value),
                                    }
                                  : item,
                              ),
                              s.products,
                            ),
                          })
                        }
                      />
                    </label>
                    <button
                      className="text-link"
                      onClick={() =>
                        s.set({ bag: items.filter((_, j) => j !== index) })
                      }
                    >
                      {s.t.remove}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          <aside className="summary">
            <h2>{s.t.subtotal}</h2>
            <p className="price">
              {money(
                total(items, s.products),
                s.currency,
                s.lang,
                s.settings.usdRate,
              )}
            </p>
            <label>
              {s.t.note}
              <textarea
                maxLength={2000}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>
            <a
              className="button primary"
              href={quoteUrl(
                items,
                s.products,
                s.settings,
                s.lang,
                s.currency,
                note,
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              {s.t.quote}
            </a>
            <small>{s.settings.policies[s.lang]}</small>
          </aside>
        </div>
      )}
    </section>
  );
}
const looks = [
  { name: "Tennis Essential", ids: ["MJ-002", "MJ-006"] },
  { name: "Statement Ice", ids: ["MJ-001", "MJ-007"] },
  { name: "Midnight Cross", ids: ["MJ-014", "MJ-010"] },
];
export function Look({ compact = false }: { compact?: boolean }) {
  const s = useStore();
  const [look, setLook] = useState(0);
  const [selected, setSelected] = useState<string[]>(looks[0].ids);
  const [variants, setVariants] = useState<Record<string, string>>({});
  const products = looks[look].ids
    .map((id) => s.products.find((p) => p.sku === id))
    .filter((p): p is Product => !!p);
  const items = normalizeBag(
    products
      .filter((p) => selected.includes(p.sku))
      .map((p) => ({
        sku: p.sku,
        variant: variants[p.sku] ?? p.variants[0]?.id ?? "",
        quantity: 1,
      })),
    s.products,
  );
  return (
    <section className={compact ? "section look-section" : "page look-section"}>
      <p className="eyebrow">SHOP THE LOOK</p>
      <h2>{s.t.lookTitle}</h2>
      <p>{s.t.lookText}</p>
      <div className="category-tabs">
        {looks.map((l, i) => (
          <button
            key={l.name}
            aria-pressed={i === look}
            onClick={() => {
              setLook(i);
              setSelected(l.ids);
            }}
          >
            {l.name}
          </button>
        ))}
      </div>
      <div className="look-layout">
        <div className="look-visual">
          <span className="eyebrow">MOISAICE EDIT</span>
          <h3>{looks[look].name}</h3>
          <div className="look-photos">
            {products.map((p) => (
              <Link
                href={"/product/" + p.slug}
                key={p.sku}
                aria-label={p.title[s.lang]}
              >
                <Photo product={p} />
              </Link>
            ))}
          </div>
          <small>{s.t.photo}</small>
        </div>
        <div className="look-selection">
          {products.map((p) => (
            <div className="look-item" key={p.sku}>
              <input
                type="checkbox"
                aria-label={p.title[s.lang]}
                checked={selected.includes(p.sku)}
                disabled={p.stock === 0 || p.status === "sold_out"}
                onChange={() =>
                  setSelected(
                    selected.includes(p.sku)
                      ? selected.filter((v) => v !== p.sku)
                      : [...selected, p.sku],
                  )
                }
              />
              <div>
                <Link href={"/product/" + p.slug}>
                  <h3>{p.title[s.lang]}</h3>
                </Link>
                <small>
                  {p.sku} · {s.t[p.status]}
                </small>
                <p>
                  {money(
                    priceOf(p, variants[p.sku]),
                    s.currency,
                    s.lang,
                    s.settings.usdRate,
                  )}
                </p>
                {p.variants.length > 0 && (
                  <select
                    aria-label={s.t.variant}
                    value={variants[p.sku] ?? p.variants[0].id}
                    onChange={(e) =>
                      setVariants({ ...variants, [p.sku]: e.target.value })
                    }
                  >
                    {p.variants.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          ))}
          <div className="look-total">
            <span>{s.t.subtotal}</span>
            <strong>
              {money(
                total(items, s.products),
                s.currency,
                s.lang,
                s.settings.usdRate,
              )}
            </strong>
          </div>
          <button
            className="primary"
            disabled={!items.length}
            onClick={() => s.add(items)}
          >
            {s.t.selection}
          </button>
        </div>
      </div>
    </section>
  );
}
export function Atelier({ reference }: { reference?: string }) {
  const s = useStore();
  const [url, setUrl] = useState("");
  return (
    <section className="page atelier-page">
      <div>
        <p className="eyebrow">MOISAICE ATELIER</p>
        <h1>{s.t.atelierTitle}</h1>
        <p>{s.t.atelierText}</p>
        <p className="muted">{s.settings.policies[s.lang]}</p>
      </div>
      <form
        className="form-panel"
        onChange={() => setUrl("")}
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const p = s.products.find((p) => p.sku === f.get("sku"))!;
          setUrl(
            whatsapp(
              s.settings,
              `${s.t.atelier} · ${p.sku} · ${p.title[s.lang]}\n${s.t.metal}: ${f.get("metal")}\n${s.t.size}: ${f.get("size")}\n${s.t.engraving}: ${f.get("note")}\n${s.settings.policies[s.lang]}`,
            ),
          );
        }}
      >
        <label>
          {s.t.reference}
          <select name="sku" defaultValue={reference}>
            {s.products
              .filter((p) => p.category === "anillos")
              .map((p) => (
                <option key={p.sku} value={p.sku}>
                  {p.title[s.lang]} · {p.sku}
                </option>
              ))}
          </select>
        </label>
        <label>
          {s.t.metal}
          <input name="metal" required maxLength={100} />
        </label>
        <label>
          {s.t.size}
          <input name="size" required maxLength={50} />
        </label>
        <label>
          {s.t.engraving}
          <textarea name="note" maxLength={1000} />
        </label>
        <button className="primary">{s.t.request}</button>
        {url && (
          <a
            className="button outline"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {s.t.quote}
          </a>
        )}
      </form>
    </section>
  );
}
export function Guide() {
  const s = useStore();
  const [c, setC] = useState("54");
  const [comp, setComp] = useState<string[]>(["MJ-002", "MJ-006"]);
  const variants = s.products.find((p) => p.sku === "MJ-003")?.variants ?? [];
  return (
    <section className="page">
      <p className="eyebrow">THE JEWELRY GUIDE</p>
      <h1>{s.t.guideTitle}</h1>
      <div className="guide-grid">
        <article className="form-panel">
          <h2>{s.t.size}</h2>
          <label>
            {s.t.circumference}
            <input
              type="number"
              min="20"
              max="100"
              step="0.1"
              value={c}
              onChange={(e) => setC(e.target.value)}
            />
          </label>
          <output className="measurement">
            {Number(c) >= 20 && Number(c) <= 100
              ? diameter(Number(c)).toFixed(2)
              : "—"}{" "}
            <small>mm</small>
          </output>
          <p>{s.t.diameter} = C / π</p>
          <p className="muted">{s.t.guideNote}</p>
        </article>
        <article className="form-panel">
          <h2>{s.t.compare}</h2>
          {variants.map((v, i) => (
            <div className="size-comparison" key={v.id}>
              <div style={{ height: 12 + i * 4 }} />
              <span>
                {v.label} ·{" "}
                {money(v.price, s.currency, s.lang, s.settings.usdRate)}
              </span>
            </div>
          ))}
          <small>{s.t.notScale}</small>
        </article>
      </div>
      <section className="comparison">
        <h2>{s.t.compareJewels}</h2>
        <p>{s.t.compareHint}</p>
        <div className="guide-grid three">
          {[0, 1, 2].map((i) => {
            const p = s.products.find((p) => p.sku === comp[i]);
            return (
              <article className="form-panel" key={i}>
                <select
                  aria-label={s.t.choose + " " + (i + 1)}
                  value={comp[i] ?? ""}
                  onChange={(e) => {
                    const next = [...comp];
                    next[i] = e.target.value;
                    setComp(next);
                  }}
                >
                  <option value="">{s.t.choose}</option>
                  {s.products.map((p) => (
                    <option key={p.sku} value={p.sku}>
                      {p.title[s.lang]}
                    </option>
                  ))}
                </select>
                {p && (
                  <>
                    <h3>{p.title[s.lang]}</h3>
                    <p>
                      {money(
                        priceOf(p),
                        s.currency,
                        s.lang,
                        s.settings.usdRate,
                      )}
                    </p>
                    <p>
                      {s.t.material}: {p.material?.[s.lang] ?? s.t.unknown}
                    </p>
                    <p>
                      {s.t.stone}: {p.stone?.[s.lang] ?? s.t.unknown}
                    </p>
                    <p>{s.t[p.status]}</p>
                    <Link className="text-link" href={"/product/" + p.slug}>
                      {s.t.details}
                    </Link>
                  </>
                )}
              </article>
            );
          })}
        </div>
      </section>
      <div className="faq">
        {[
          [s.t.care, s.t.careText],
          [s.t.policies, s.t.confirm],
          [s.t.delivery, s.settings.policies[s.lang]],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
