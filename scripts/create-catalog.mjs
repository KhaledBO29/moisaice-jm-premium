import { writeFileSync } from "node:fs";
const rows = [
  ["Cadena Estelar", "Stellar Chain", "cadenas", 1500000],
  ["Cadena Tennis · 3 mm", "Tennis Chain · 3 mm", "cadenas", 850000],
  [
    "Pulsera Tennis · Edición a medida",
    "Tennis Bracelet · Made to measure",
    "pulseras",
    700000,
  ],
  ["Pulsera de eslabones", "Link Bracelet", "pulseras", 900000],
  ["Cadena Tennis · 4 mm", "Tennis Chain · 4 mm", "cadenas", 1100000],
  ["Pulsera Tennis · 3 mm", "Tennis Bracelet · 3 mm", "pulseras", 550000],
  ["Reloj Moissanita · I", "Moissanite Watch · I", "relojes", 2000000],
  ["Reloj Moissanita · II", "Moissanite Watch · II", "relojes", 2000000],
  ["Anillo Baguette · I", "Baguette Ring · I", "anillos", 1200000],
  ["Anillo Cruz", "Cross Ring", "anillos", 1200000],
  ["Anillo Estrella", "Star Ring", "anillos", 1200000],
  ["Anillo Baguette · II", "Baguette Ring · II", "anillos", 1200000],
  ["Pulsera Floral Roja", "Red Floral Bracelet", "pulseras", 1500000],
  ["Pulsera Cruz Gótica", "Gothic Cross Bracelet", "pulseras", 1900000],
  ["Pulsera Trébol y Cruz", "Clover and Cross Bracelet", "pulseras", 1350000],
  ["Cadena Trébol", "Clover Chain", "cadenas", 1900000],
  ["Set de joyería", "Jewelry Set", "sets", 450000],
];
const products = rows.map(([es, en, category, price], i) => ({
  sku: `MJ-${String(i + 1).padStart(3, "0")}`,
  slug: `mj-${String(i + 1).padStart(3, "0")}`,
  category,
  title: { es, en },
  description: {
    es: "Referencia del catálogo MOISAICE JM. Consulta los detalles y el precio final con tu asesor.",
    en: "A MOISAICE JM catalog reference. Confirm details and final pricing with your advisor.",
  },
  originalName: null,
  source: "https://joyeria-con-moissanita-s925-o-18k.shelfkat.store/",
  price,
  stock: null,
  status: category === "anillos" ? "made_to_order" : "unconfirmed",
  published: true,
  material: null,
  stone: null,
  measurements: null,
  variants:
    i === 2
      ? [
          { id: "3mm", label: "3 mm", price: 550000, stock: null },
          { id: "4mm", label: "4 mm", price: 700000, stock: null },
          { id: "5mm", label: "5 mm", price: 900000, stock: null },
        ]
      : i === 3
        ? [
            { id: "6mm", label: "6 mm", price: 750000, stock: null },
            { id: "8mm", label: "8 mm", price: 900000, stock: null },
          ]
        : [],
  images: [],
}));
writeFileSync("data/catalogo.json", JSON.stringify(products, null, 2) + "\n");
