"use client";
import Link from "next/link";
import Image from "next/image";
import { useRef, useState } from "react";
import type { Product } from "@/lib/schema";
import { money, priceOf, quoteUrl } from "@/lib/commerce";
import { categories } from "@/lib/i18n";
import { useStore } from "./store-provider";
export function Photo({
  product,
  index = 0,
}: {
  product: Product;
  index?: number;
}) {
  const { lang, t } = useStore();
  const photo = product.images[index];
  return photo ? (
    <Image
      src={photo.url}
      alt={photo.alt[lang]}
      loading="lazy"
      width={photo.width??720}
      height={photo.height??900}
      sizes="(max-width: 767px) 90vw, 50vw"
      unoptimized={!photo.url.startsWith('/')}
    />
  ) : (
    <div className="photo-pending">
      <span className="monogram">MJ</span>
      <span>{t.missingPhoto}</span>
      <small>{product.sku}</small>
    </div>
  );
}
export function ProductCard({ product: p }: { product: Product }) {
  const s = useStore();
  return (
    <article className="product-card">
      <div className="card-image">
        <Link href={"/product/" + p.slug}>
          <Photo product={p} />
        </Link>
        <button
          className="favorite"
          aria-label={s.t.wishlist + " " + p.title[s.lang]}
          aria-pressed={s.wishlist.includes(p.sku)}
          onClick={() => s.favorite(p.sku)}
        >
          {s.wishlist.includes(p.sku) ? "♥" : "♡"}
        </button>
        <span className="badge">{s.t[p.status]}</span>
      </div>
      <div className="card-meta">
        <small>
          {p.sku} · {categories[p.category][s.lang]}
        </small>
        <h3>
          <Link href={"/product/" + p.slug}>{p.title[s.lang]}</Link>
        </h3>
        <p>
          {p.variants.length > 0 ? s.t.from + " " : ""}
          {money(priceOf(p), s.currency, s.lang, s.settings.usdRate)}
        </p>
        <Link className="text-link" href={"/product/" + p.slug}>
          {s.t.details}
        </Link>
      </div>
    </article>
  );
}
export function ProductView({ product: p }: { product: Product }) {
  const s = useStore();
  const [variant, setVariant] = useState(p.variants[0]?.id ?? "");
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const unavailable =
    p.status === "sold_out" ||
    p.stock === 0 ||
    p.variants.find((v) => v.id === variant)?.stock === 0;
  const item = { sku: p.sku, variant, quantity: 1 };
  return (
    <section className="product-detail page">
      <div>
        <button
          className="gallery-main"
          disabled={!p.images.length}
          onClick={() => dialog.current?.showModal()}
          aria-label={s.t.zoom}
        >
          <Photo product={p} index={index} />
        </button>
        {p.images.length > 1 && (
          <div className="thumbnails">
            {p.images.map((image, i) => (
              <button
                key={image.url}
                aria-label={image.alt[s.lang]}
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
              >
                <img src={image.url} alt="" width={80} height={100} />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="detail-copy">
        <p className="eyebrow">THE ICE COLLECTION · {p.sku}</p>
        <h1>{p.title[s.lang]}</h1>
        <p className="price">
          {money(priceOf(p, variant), s.currency, s.lang, s.settings.usdRate)}
        </p>
        <p>{p.description[s.lang]}</p>
        <span className="status">{s.t[p.status]}</span>
        {p.variants.length > 0 && (
          <label>
            {s.t.variant}
            <select
              value={variant}
              onChange={(e) => setVariant(e.target.value)}
            >
              {p.variants.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label} ·{" "}
                  {money(v.price, s.currency, s.lang, s.settings.usdRate)}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="stack">
          <button
            className="primary"
            disabled={unavailable}
            onClick={() => s.add([item])}
          >
            {s.t.add}
          </button>
          <a
            className="button outline"
            href={quoteUrl(
              unavailable ? [] : [item],
              [p],
              s.settings,
              s.lang,
              s.currency,
              unavailable ? p.sku + " " + s.t.sold_out : "",
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            {s.t.quote}
          </a>
          <button
            onClick={() => s.favorite(p.sku)}
            aria-pressed={s.wishlist.includes(p.sku)}
          >
            ♡ {s.t.wishlist}
          </button>
          {p.category === "anillos" && (
            <Link href={"/atelier?sku=" + p.sku}>{s.t.atelier}</Link>
          )}
        </div>
        <dl>
          {[
            [s.t.material, p.material?.[s.lang]],
            [s.t.stone, p.stone?.[s.lang]],
            [s.t.variant, p.measurements?.[s.lang]],
            [s.t.original, p.originalName],
          ].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v ?? s.t.unknown}</dd>
            </div>
          ))}
        </dl>
        <p className="muted">{s.settings.policies[s.lang]}</p>
        <a
          className="text-link"
          href={p.source}
          target="_blank"
          rel="noopener noreferrer"
        >
          {s.t.source}
        </a>
      </div>
      <dialog
        ref={dialog}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
        onCancel={() => dialog.current?.close()}
      >
        <button autoFocus onClick={() => dialog.current?.close()}>
          {s.t.close}
        </button>
        <Photo product={p} index={index} />
      </dialog>
    </section>
  );
}
