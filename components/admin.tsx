"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  catalogSchema,
  productSchema,
  settingsSchema,
  type Product,
  type Settings,
} from "@/lib/schema";
import { csvExport, csvImport } from "@/lib/commerce";
import { SettingsForm } from "./settings-form";
const productStatusLabel: Record<Product["status"], string> = {
  unconfirmed: "Por confirmar",
  made_to_order: "Bajo pedido",
  available: "Disponible",
  sold_out: "Agotada",
};

function download(name: string, text: string, type = "application/json") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function AdminStudio({
  initialProducts,
  initialSettings,
  demo,
  demoLoginEnabled,
  tab,
}: {
  initialProducts: Product[];
  initialSettings: Settings;
  demo: boolean;
  demoLoginEnabled: boolean;
  tab: string;
}) {
  const router = useRouter();
  const [products, setProducts] = useState(initialProducts);
  const [settings, setSettings] = useState(initialSettings);
  const [editor, setEditor] = useState("");
  const [editingSku, setEditingSku] = useState<string | null>(null);
  const [pending, setPending] = useState<Product[] | null>(null);
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(demo);
  useEffect(() => {
    if (demo) {
      try {
        const p = localStorage.getItem("mj-admin-catalog");
        const c = localStorage.getItem("mj-admin-settings");
        if (p) setProducts(catalogSchema.parse(JSON.parse(p)));
        if (c) {
          const value = settingsSchema.parse(JSON.parse(c));
          setSettings(value);
        }
      } catch {
        setMessage("Datos locales inválidos. Se cargó el catálogo base.");
      }
    } else if (tab !== "login") {
      fetch("/api/admin/catalog")
        .then(async (r) => {
          if (!r.ok) throw Error("No se pudo cargar el catálogo privado.");
          setProducts(catalogSchema.parse(await r.json()));
          setReady(true);
        })
        .catch((e) => setMessage(e.message));
    }
  }, [demo, tab]);
  async function saveCatalog(next: Product[]) {
    setBusy(true);
    try {
      const parsed = catalogSchema.parse(next);
      if (demo)
        localStorage.setItem("mj-admin-catalog", JSON.stringify(parsed));
      else {
        const r = await fetch("/api/admin/catalog", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed),
        });
        if (!r.ok) throw Error("No se pudo guardar. Revisa sesión y datos.");
      }
      setProducts(parsed);
      setMessage(
        demo
          ? "Guardado solo en este navegador. Exporta para publicar."
          : "Catálogo guardado en la base de datos.",
      );
      return true;
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Error");
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function importFile(file: File) {
    try {
      if (file.size > 1_000_000) throw Error("Máximo 1 MB");
      const text = await file.text();
      const parsed = catalogSchema.parse(
        file.name.endsWith(".csv") ? csvImport(text) : JSON.parse(text),
      );
      setPending(parsed);
      setMessage("Importación validada. Revisa el resumen antes de confirmar.");
    } catch (e) {
      setPending(null);
      setMessage(e instanceof Error ? e.message : "Importación inválida");
    }
  }
  const current = (() => {
    try {
      const p = JSON.parse(editor);
      return p &&
        p.title &&
        Array.isArray(p.images) &&
        Array.isArray(p.variants)
        ? (p as Product)
        : null;
    } catch {
      return null;
    }
  })();
  const visibleProducts = products.filter((p) =>
    (p.sku + " " + p.title.es + " " + p.title.en)
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  function change(patch: Partial<Product>) {
    if (current) setEditor(JSON.stringify({ ...current, ...patch }, null, 2));
  }
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="wordmark" href="/admin">
          MOISAICE <span>JM</span>
          <small>ADMIN STUDIO</small>
        </Link>
        {tab !== "login" && (
          <nav>
            <Link href="/admin">Resumen</Link>
            <Link href="/admin/products">Catálogo</Link>
            <Link href="/admin/settings">Configuración</Link>
            <Link href="/">Ver escaparate</Link>
          </nav>
        )}
        <small>
          {demo
            ? "DEMO LOCAL · Sin datos de clientes"
            : "SUPABASE · Sesión privada"}
        </small>
        {(!demo || demoLoginEnabled) && tab !== "login" && (
          <button
            onClick={async () => {
              await fetch("/api/admin/session", { method: "DELETE" });
              router.push("/admin/login");
              router.refresh();
            }}
          >
            Cerrar sesión
          </button>
        )}
      </aside>
      <main className="admin-main">
        <p className="eyebrow">WORKSPACE / {tab.toUpperCase()}</p>
        <h1>
          {tab === "login"
            ? "Un espacio para tu colección."
            : tab === "dashboard"
            ? "Tu colección, al día."
            : tab === "products"
              ? "Catálogo"
              : tab === "settings"
                ? "Configuración"
                : "Acceso privado"}
        </h1>
        {demo && tab !== "login" && (
          <div className="admin-notice">
            Modo demo: los cambios son locales a este navegador y no modifican
            el escaparate público. No hay pedidos, clientes ni almacenamiento
            cloud. Exporta catalogo.json y config.json para actualizar los
            archivos en Git.
          </div>
        )}
        {tab !== "login" && (
          <p role="status" className="admin-message">
            {message}
          </p>
        )}
        {tab === "login" ? (
          <section className="owner-login">
            <div className="owner-login-story">
              <span className="owner-login-mark">MJ</span>
              <p className="eyebrow">MOISAICE JM · OWNER STUDIO</p>
              <h2>Bienvenido, propietario</h2>
              <p>
                Un lugar sencillo para cuidar cada detalle de tu tienda:
                productos, imágenes y configuración.
              </p>
              <ul>
                <li>Organiza y actualiza las piezas del catálogo.</li>
                <li>Revisa cómo se presenta tu colección.</li>
                <li>
                  {demo
                    ? "Prueba el flujo con datos de demostración."
                    : "Guarda los cambios en tu tienda."}
                </li>
              </ul>
              {demo && (
                <div className="owner-demo-note">
                  Demostración visual: no hay clientes, pedidos ni conexión a
                  una base de datos. Los cambios se guardan en este navegador.
                </div>
              )}
            </div>
            <div className="owner-login-card">
              <span className="eyebrow">
                {demo ? "ACCESO DE DEMOSTRACIÓN" : "ACCESO PRIVADO"}
              </span>
              <h2>Entra a tu estudio</h2>
              {demo && !demoLoginEnabled ? (
                process.env.NODE_ENV === "production" ? (
                  <p role="alert">
                    El acceso demo no está configurado. Añade las variables
                    privadas del propietario para habilitarlo.
                  </p>
                ) : (
                  <Link className="button primary" href="/admin">
                    Entrar al panel demo
                  </Link>
                )
              ) : (
                <form
                  className="owner-login-form"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setBusy(true);
                    setMessage("");
                    try {
                      const f = new FormData(e.currentTarget);
                      const r = await fetch("/api/admin/session", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(
                          demo
                            ? {
                                username: f.get("username"),
                                password: f.get("password"),
                              }
                            : {
                                email: f.get("email"),
                                password: f.get("password"),
                              },
                        ),
                      });
                      if (!r.ok)
                        throw Error(
                          demo
                            ? "No pudimos validar el acceso. Revisa el nombre y la contraseña."
                            : "Acceso denegado. Revisa tus credenciales y rol.",
                        );
                      router.push("/admin");
                      router.refresh();
                    } catch (e) {
                      setMessage(e instanceof Error ? e.message : "Error de red");
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  {demo ? (
                    <>
                      <label>
                        Nombre de acceso
                        <input
                          type="text"
                          name="username"
                          autoComplete="username"
                          required
                        />
                      </label>
                      <label>
                        Contraseña
                        <input
                          type="password"
                          name="password"
                          autoComplete="current-password"
                          required
                        />
                      </label>
                      <p className="owner-login-hint">
                        La sesión de demostración dura 2 horas.
                      </p>
                    </>
                  ) : (
                    <>
                      <label>
                        Correo electrónico
                        <input
                          type="email"
                          name="email"
                          autoComplete="username"
                          required
                        />
                      </label>
                      <label>
                        Contraseña
                        <input
                          type="password"
                          name="password"
                          minLength={8}
                          autoComplete="current-password"
                          required
                        />
                      </label>
                    </>
                  )}
                  <button className="primary" disabled={busy}>
                    {busy
                      ? "Verificando…"
                      : demo
                        ? "Entrar a la demostración"
                        : "Iniciar sesión"}
                  </button>
                </form>
              )}
              <p role="status" className="admin-message">
                {message}
              </p>
              <Link className="owner-login-back" href="/">
                Volver a la tienda
              </Link>
            </div>
          </section>
        ) : tab === "dashboard" ? (
          <>
            <div className="stats">
              {[
                ["Referencias", products.length],
                ["Categorías", new Set(products.map((p) => p.category)).size],
                [
                  "Bajo pedido",
                  products.filter((p) => p.status === "made_to_order").length,
                ],
                [
                  "Agotado",
                  products.filter((p) => p.status === "sold_out").length,
                ],
                [
                  "Stock registrado",
                  products.reduce((n, p) => n + (p.stock ?? 0), 0),
                ],
                [
                  "Stock sin confirmar",
                  products.filter((p) => p.stock === null).length,
                ],
              ].map(([label, value]) => (
                <article key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </article>
              ))}
            </div>
            <section className="form-panel">
              <h2>Datos pendientes</h2>
              <p>
                {products.filter((p) => !p.images.length).length} referencias
                sin fotografías originales.
              </p>
              <p>
                {products.filter((p) => !p.material).length} referencias con
                material sin confirmar.
              </p>
              <p>
                Pedidos, ingresos y solicitudes: sin datos. WhatsApp es un canal
                externo; no se registra recepción del mensaje.
              </p>
              <p>
                Inventario:{" "}
                {demo
                  ? "sin movimientos en demo."
                  : "los cambios de stock se registran automáticamente con el usuario responsable."}
              </p>
            </section>
          </>
        ) : tab === "products" ? (
          <>
            <section className="catalog-overview">
              <div>
                <span className="eyebrow">TU SELECCIÓN</span>
                <p>Administra las piezas que aparecen en tu escaparate.</p>
              </div>
              <div className="catalog-counts" aria-label="Resumen del catálogo">
                <span>
                  <strong>{products.length}</strong> piezas
                </span>
                <span>
                  <strong>{products.filter((p) => p.published).length}</strong>{" "}
                  visibles
                </span>
                <span>
                  <strong>
                    {products.filter((p) => p.images.length > 0).length}
                  </strong>{" "}
                  con foto
                </span>
              </div>
            </section>
            <section className="catalog-tools" aria-label="Herramientas del catálogo">
              <div className="catalog-tools-main">
                <label className="catalog-search">
                  <span>Buscar una pieza</span>
                  <input
                    type="search"
                    aria-label="Buscar referencia"
                    placeholder="Nombre, SKU o nombre en inglés"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                <button
                  className="primary"
                  disabled={!ready}
                  onClick={() => {
                    const base = {
                      ...products[0],
                      sku: "MJ-018",
                      slug: "mj-018",
                      title: { es: "Nueva referencia", en: "New reference" },
                      price: 0,
                      stock: null,
                      status: "unconfirmed",
                      published: false,
                      variants: [],
                      images: [],
                      originalName: null,
                    };
                    setEditingSku(null);
                    setEditor(JSON.stringify(base, null, 2));
                  }}
                >
                  <span aria-hidden="true">＋</span> Nueva referencia
                </button>
              </div>
              <div className="catalog-tools-secondary">
                <div className="catalog-export">
                  <span>Respaldar catálogo</span>
                  <button
                    disabled={!ready}
                    onClick={() =>
                      download("catalogo.json", JSON.stringify(products, null, 2))
                    }
                  >
                    Descargar JSON
                  </button>
                  <button
                    disabled={!ready}
                    onClick={() =>
                      download(
                        "catalogo.csv",
                        csvExport(products),
                        "text/csv;charset=utf-8",
                      )
                    }
                  >
                    Descargar CSV
                  </button>
                </div>
                <label className="file-label">
                  <span>Actualizar desde un archivo</span>
                  <small>JSON o CSV · máximo 1 MB</small>
                  <input
                    aria-label="Importar JSON / CSV"
                    type="file"
                    accept=".json,.csv"
                    disabled={!ready}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void importFile(file);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </section>
            {pending && (
              <section className="form-panel">
                <h2>Vista previa de importación</h2>
                <p>
                  {pending.length} referencias ·{" "}
                  {pending.filter((p) => p.published).length} publicadas ·{" "}
                  {pending.reduce((n, p) => n + p.images.length, 0)} imágenes.
                </p>
                <p>
                  Se archivarán las referencias actuales ausentes del archivo.
                  No se borran filas vinculadas.
                </p>
                <p>{pending.map((p) => p.sku).join(", ")}</p>
                <button
                  disabled={busy}
                  onClick={async () => {
                    const merged = [
                      ...pending,
                      ...products
                        .filter((p) => !pending.some((n) => n.sku === p.sku))
                        .map((p) => ({ ...p, published: false })),
                    ];
                    if (await saveCatalog(merged)) setPending(null);
                  }}
                >
                  Confirmar importación
                </button>
                <button onClick={() => setPending(null)}>Cancelar</button>
              </section>
            )}
            <div className="table-scroll catalog-table">
              <table>
                <thead>
                  <tr>
                    <th colSpan={2}>Pieza</th>
                    <th>Precio</th>
                    <th>Stock</th>
                    <th>Disponibilidad</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleProducts.length ? (
                    visibleProducts.map((p) => (
                      <tr key={p.sku}>
                        <td className="catalog-image-cell">
                          {p.images[0] ? (
                            <img
                              className="catalog-thumb"
                              src={p.images[0].url}
                              alt={p.images[0].alt.es}
                              width={64}
                              height={76}
                            />
                          ) : (
                            <span className="catalog-thumb catalog-thumb-empty">
                              Sin foto
                            </span>
                          )}
                        </td>
                        <td className="catalog-product-cell">
                          <strong>{p.title.es}</strong>
                          <span>{p.sku}</span>
                          <span
                            className={`catalog-published ${p.published ? "is-published" : ""}`}
                          >
                            {p.published ? "Visible en tienda" : "Archivada"}
                          </span>
                        </td>
                        <td className="catalog-price-cell">
                          <strong>{p.price.toLocaleString("es-CO")}</strong>
                          <span>COP</span>
                        </td>
                        <td>
                          {p.stock === null
                            ? "Por confirmar"
                            : p.stock.toLocaleString("es-CO")}
                        </td>
                        <td>
                          <span
                            className={`catalog-status status-${p.status}`}
                          >
                            {productStatusLabel[p.status]}
                          </span>
                        </td>
                        <td className="catalog-actions-cell">
                          <button
                            className="catalog-edit"
                            disabled={!ready}
                            onClick={() => {
                              setEditingSku(p.sku);
                              setEditor(JSON.stringify(p, null, 2));
                            }}
                          >
                            Editar
                          </button>
                          <button
                            disabled={busy || !ready}
                            onClick={() => {
                              if (
                                window.confirm(
                                  p.published
                                    ? "¿Archivar esta referencia?"
                                    : "¿Publicar esta referencia?",
                                )
                              )
                                void saveCatalog(
                                  products.map((item) =>
                                    item.sku === p.sku
                                      ? { ...item, published: !item.published }
                                      : item,
                                  ),
                                );
                            }}
                          >
                            {p.published ? "Archivar" : "Publicar"}
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="catalog-empty">
                        No hay piezas que coincidan. Prueba con otro nombre o
                        SKU.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {editor && (
              <section className="form-panel editor">
                <h2>Editor de referencia</h2>
                {current && (
                  <div className="editor-fields">
                    <label>
                      SKU
                      <input
                        value={current.sku}
                        disabled={!!editingSku}
                        onChange={(e) => change({ sku: e.target.value })}
                      />
                    </label>
                    <label>
                      Slug
                      <input
                        value={current.slug}
                        onChange={(e) => change({ slug: e.target.value })}
                      />
                    </label>
                    <label>
                      Título ES
                      <input
                        value={current.title.es}
                        onChange={(e) =>
                          change({
                            title: { ...current.title, es: e.target.value },
                          })
                        }
                      />
                    </label>
                    <label>
                      Title EN
                      <input
                        value={current.title.en}
                        onChange={(e) =>
                          change({
                            title: { ...current.title, en: e.target.value },
                          })
                        }
                      />
                    </label>
                    <label>
                      Precio base COP
                      <input
                        type="number"
                        min="0"
                        value={current.price}
                        onChange={(e) =>
                          change({ price: Number(e.target.value) })
                        }
                      />
                    </label>
                    <label>
                      Stock (vacío = desconocido)
                      <input
                        type="number"
                        min="0"
                        value={current.stock ?? ""}
                        onChange={(e) =>
                          change({
                            stock:
                              e.target.value === ""
                                ? null
                                : Number(e.target.value),
                          })
                        }
                      />
                    </label>
                  </div>
                )}
                <label>
                  Ficha completa JSON · materiales, variantes, galería, orden,
                  textos y trazabilidad
                  <textarea
                    spellCheck={false}
                    rows={24}
                    value={editor}
                    onChange={(e) => setEditor(e.target.value)}
                  />
                </label>
                <p>
                  Imágenes: rutas de /public o URL HTTPS. El orden del arreglo
                  images determina la galería. Conserva originales fuera de los
                  archivos optimizados. En demo no hay subida cloud.
                </p>
                {current && (
                  <div className="image-previews">
                    {current.images.map((image, i) => (
                      <figure key={i}>
                        <img
                          src={image.url}
                          alt={image.alt.es}
                          width={120}
                          height={150}
                        />
                        <figcaption>{image.alt.es}</figcaption>
                        <button
                          disabled={i === 0}
                          onClick={() => {
                            const images = [...current.images];
                            [images[i - 1], images[i]] = [
                              images[i],
                              images[i - 1],
                            ];
                            change({ images });
                          }}
                        >
                          Subir orden
                        </button>
                        <button
                          onClick={() => {
                            if (
                              window.confirm(
                                "¿Quitar esta imagen de la ficha? El original no se borra.",
                              )
                            )
                              change({
                                images: current.images.filter(
                                  (_, j) => j !== i,
                                ),
                              });
                          }}
                        >
                          Quitar
                        </button>
                      </figure>
                    ))}
                  </div>
                )}
                {!demo && (
                  <label>
                    Subir imagen autorizada · JPEG/PNG/WebP, máximo 5 MB
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file || !current) return;
                        try {
                          if (file.size > 5_000_000) throw Error("Máximo 5 MB");
                          const form = new FormData();
                          form.set("image", file);
                          const r = await fetch("/api/admin/upload", {
                            method: "POST",
                            body: form,
                          });
                          if (!r.ok) throw Error("No se pudo subir la imagen");
                          const data = await r.json();
                          change({
                            images: [
                              ...current.images,
                              { url: data.url, alt: current.title },
                            ],
                          });
                        } catch (e) {
                          setMessage(e instanceof Error ? e.message : "Error");
                        }
                      }}
                    />
                  </label>
                )}
                <button
                  className="primary"
                  disabled={busy || !ready}
                  onClick={async () => {
                    try {
                      const p = productSchema.parse(JSON.parse(editor));
                      if (editingSku && p.sku !== editingSku)
                        throw Error("El SKU existente es inmutable");
                      const next = editingSku
                        ? products.map((item) =>
                            item.sku === editingSku ? p : item,
                          )
                        : [...products, p];
                      if (await saveCatalog(next)) setEditor("");
                    } catch (e) {
                      setMessage(
                        e instanceof Error ? e.message : "Datos inválidos",
                      );
                    }
                  }}
                >
                  Validar y guardar
                </button>
                <button onClick={() => setEditor("")}>Cerrar editor</button>
              </section>
            )}
          </>
        ) : (
          <SettingsForm
            value={settings}
            products={products}
            demo={demo}
            busy={busy}
            onExport={() =>
              download("config.json", JSON.stringify(settings, null, 2))
            }
            onSave={async (next) => {
              setBusy(true);
              setMessage("");
              try {
                const parsed = settingsSchema.parse(next);
                if (demo)
                  localStorage.setItem(
                    "mj-admin-settings",
                    JSON.stringify(parsed),
                  );
                else {
                  const r = await fetch("/api/admin/settings", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(parsed),
                  });
                  if (!r.ok)
                    throw Error(
                      "No se pudo guardar. Revisa la conexión y vuelve a intentarlo.",
                    );
                }
                setSettings(parsed);
                setMessage(
                  demo
                    ? "Configuración guardada solo en este navegador."
                    : "Configuración guardada en tu tienda.",
                );
                return true;
              } catch (e) {
                setMessage(
                  e instanceof Error ? e.message : "No se pudo guardar.",
                );
                return false;
              } finally {
                setBusy(false);
              }
            }}
          />
        )}
      </main>
    </div>
  );
}
