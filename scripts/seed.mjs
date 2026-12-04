import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY)
  throw Error("Set Supabase URL and server-only service key in .env.local");
const db = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } },
);
const products = JSON.parse(readFileSync("data/catalogo.json", "utf8"));
if (products.length !== 17 || new Set(products.map((p) => p.sku)).size !== 17)
  throw Error("Original seed must contain 17 unique references");
// Never replace merchant edits when re-running the seed.
const { data, error: readError } = await db.from("products").select("sku");
if (readError) throw Error(readError.message);
const existing = new Set(data.map((p) => p.sku));
const missing = products
  .filter((p) => !existing.has(p.sku))
  .map((record) => ({
    sku: record.sku,
    slug: record.slug,
    category: record.category,
    price: record.price,
    stock: record.stock,
    status: record.status,
    published: record.published,
    record,
  }));
if (missing.length) {
  const { error } = await db.from("products").insert(missing);
  if (error) throw Error(error.message);
}
const { error } = await db
  .from("store_settings")
  .upsert(
    {
      id: "main",
      record: JSON.parse(readFileSync("data/config.json", "utf8")),
    },
    { onConflict: "id", ignoreDuplicates: true },
  );
if (error) throw Error(error.message);
console.log(
  `Seed complete: ${missing.length} inserted; existing records preserved.`,
);
