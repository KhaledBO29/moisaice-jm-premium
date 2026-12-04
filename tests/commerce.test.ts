import { test } from "node:test";
import assert from "node:assert/strict";
import catalog from "../data/catalogo.json";
import config from "../data/config.json";
import { catalogSchema, settingsSchema } from "../lib/schema";
import {
  csvExport,
  csvImport,
  diameter,
  fold,
  money,
  normalizeBag,
  priceOf,
  quoteUrl,
  total,
} from "../lib/commerce";
const ps = catalogSchema.parse(catalog),
  settings = settingsSchema.parse(config);
test("17 original references, exact categories, unknown stock and prices", () => {
  assert.equal(ps.length, 17);
  assert.deepEqual(
    ps.map((p) => p.price),
    [
      1500000, 850000, 700000, 900000, 1100000, 550000, 2000000, 2000000,
      1200000, 1200000, 1200000, 1200000, 1500000, 1900000, 1350000, 1900000,
      450000,
    ],
  );
  assert.ok(ps.every((p) => p.stock === null));
  assert.deepEqual(
    Object.fromEntries(
      ["cadenas", "pulseras", "anillos", "relojes", "sets"].map((c) => [
        c,
        ps.filter((p) => p.category === c).length,
      ]),
    ),
    { cadenas: 4, pulseras: 6, anillos: 4, relojes: 2, sets: 1 },
  );
});
test("verified variants and minimum card prices", () => {
  assert.equal(priceOf(ps[2]), 550000);
  assert.equal(priceOf(ps[2], "4mm"), 700000);
  assert.equal(priceOf(ps[2], "5mm"), 900000);
  assert.equal(priceOf(ps[3], "6mm"), 750000);
  assert.equal(priceOf(ps[3], "8mm"), 900000);
});
test("bag recalculates prices, merges duplicate lines and rejects stale variants", () => {
  const items = normalizeBag(
    [
      { sku: "MJ-003", variant: "3mm", quantity: 2 },
      { sku: "MJ-003", variant: "3mm", quantity: 1 },
      { sku: "MJ-004", variant: "fake", quantity: 1 },
    ],
    ps,
  );
  assert.equal(items.length, 1);
  assert.equal(items[0].quantity, 3);
  assert.equal(total(items, ps), 1650000);
});
test("stock zero and archived pieces cannot be added", () => {
  const unavailable = ps.map((p) => ({ ...p, stock: 0 }));
  assert.equal(
    normalizeBag([{ sku: "MJ-001", variant: "", quantity: 1 }], unavailable)
      .length,
    0,
  );
});
test("WhatsApp preserves COP, illustrative USD and encodes customer text", () => {
  const url = quoteUrl(
    [{ sku: "MJ-003", variant: "5mm", quantity: 2 }],
    ps,
    settings,
    "en",
    "USD",
    "A&B # + ñ",
  );
  const parsed = new URL(url);
  assert.equal(parsed.hostname, "wa.me");
  const text = parsed.searchParams.get("text")!;
  assert.ok(text.includes("MJ-003 | Tennis Bracelet"));
  assert.ok(text.includes("5 mm | x2"));
  assert.ok(text.includes("COP"));
  assert.ok(text.includes("illustrative"));
  assert.ok(text.includes("A&B # + ñ"));
});
test("diameter and bilingual normalized search", () => {
  assert.ok(Math.abs(diameter(54) - 17.18873385) < 0.00001);
  assert.equal(fold("TRÉBOL"), "trebol");
  assert.match(money(400000, "USD", "en", 4000), /100/);
});
test("import rejects duplicate SKU, slugs, negative stock and invalid URLs", () => {
  assert.throws(() => catalogSchema.parse([...ps, ps[0]]));
  assert.throws(() => catalogSchema.parse([{ ...ps[0], stock: -1 }]));
  assert.throws(() => catalogSchema.parse([{ ...ps[0], status: "available" }]));
  assert.throws(() =>
    catalogSchema.parse([
      {
        ...ps[0],
        images: [{ url: "javascript:alert(1)", alt: { es: "x", en: "x" } }],
      },
    ]),
  );
  assert.throws(() => catalogSchema.parse([]));
});
test("CSV lossless roundtrip including quotes and bilingual text", () => {
  assert.deepEqual(catalogSchema.parse(csvImport(csvExport(ps))), ps);
  assert.throws(() => csvImport("sku,record\ninvalid"));
});
