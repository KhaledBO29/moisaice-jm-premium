import { z } from "zod";
export const bilingual = z.object({
  es: z.string().min(1).max(4000),
  en: z.string().min(1).max(4000),
});
export const safeUrl = z
  .string()
  .max(1000)
  .refine(
    (v) =>
      /^\/(?!\/)[a-zA-Z0-9/_ .%-]+$/.test(v) ||
      (() => {
        try {
          const u = new URL(v);
          return u.protocol === "https:" && !u.username && !u.password;
        } catch {
          return false;
        }
      })(),
    "Use a local path or HTTPS URL",
  );
export const productSchema = z
  .object({
    sku: z.string().regex(/^MJ-\d{3}$/),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    category: z.enum(["cadenas", "pulseras", "anillos", "relojes", "sets"]),
    title: bilingual,
    description: bilingual,
    originalName: z.string().max(500).nullable(),
    source: z.url().refine((v) => v.startsWith("https://")),
    price: z.number().int().nonnegative().max(1000000000),
    stock: z.number().int().nonnegative().nullable(),
    status: z.enum(["unconfirmed", "made_to_order", "available", "sold_out"]),
    published: z.boolean(),
    material: bilingual.nullable(),
    stone: bilingual.nullable(),
    measurements: bilingual.nullable(),
    variants: z
      .array(
        z.object({
          id: z.string().min(1).max(100),
          label: z.string().min(1).max(100),
          price: z.number().int().nonnegative(),
          stock: z.number().int().nonnegative().nullable(),
        }),
      )
      .max(30),
    images: z
      .array(
        z.object({
          url: safeUrl,
          alt: bilingual,
          width: z.number().int().positive().optional(),
          height: z.number().int().positive().optional(),
        }),
      )
      .max(20),
  })
  .superRefine((p, c) => {
    if (p.status === "available" && (p.stock === null || p.stock === 0))
      c.addIssue({
        code: "custom",
        message: "Available requires confirmed positive stock",
      });
    if (p.status === "sold_out" && p.stock !== 0)
      c.addIssue({ code: "custom", message: "Sold out requires stock 0" });
    if (new Set(p.variants.map((v) => v.id)).size !== p.variants.length)
      c.addIssue({ code: "custom", message: "Duplicate variant" });
  });
export const catalogSchema = z
  .array(productSchema)
  .min(1)
  .max(500)
  .superRefine((ps, c) => {
    for (const key of ["sku", "slug"] as const)
      if (new Set(ps.map((p) => p[key])).size !== ps.length)
        c.addIssue({ code: "custom", message: `Duplicate ${key}` });
  });
export const settingsSchema = z.object({
  whatsapp: z.string().regex(/^\d{10,15}$/),
  instagram: z.url().refine((v) => {
    try {
      return new URL(v).hostname === "www.instagram.com";
    } catch {
      return false;
    }
  }),
  usdRate: z.number().positive().max(100000),
  rateKind: z.enum(["illustrative", "manual"]),
  rateDate: z.string().max(50),
  rateSource: z.string().max(200),
  policies: bilingual,
  defaultTheme: z.enum(["light", "dark"]),
  collectionCovers: z
    .object({
      cadenas: safeUrl.optional(),
      pulseras: safeUrl.optional(),
      anillos: safeUrl.optional(),
      relojes: safeUrl.optional(),
      sets: safeUrl.optional(),
    })
    .default({}),
});
export type Product = z.infer<typeof productSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export type Lang = "es" | "en";
export type BagItem = { sku: string; variant: string; quantity: number };
