"use client";
import { useEffect, useState } from "react";
import { settingsSchema, type Product, type Settings } from "@/lib/schema";
import { categories } from "@/lib/i18n";

export function SettingsForm({
  value,
  products,
  demo,
  busy,
  onSave,
  onExport,
}: {
  value: Settings;
  products: Product[];
  demo: boolean;
  busy: boolean;
  onSave: (settings: Settings) => Promise<boolean>;
  onExport: () => void;
}) {
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState("");
  const [imported, setImported] = useState<Settings | null>(null);
  const [uploading, setUploading] = useState(false);
  useEffect(() => setDraft(value), [value]);
  const dirty = JSON.stringify(draft) !== JSON.stringify(value);
  function field<K extends keyof Settings>(key: K, next: Settings[K]) {
    setDraft((d) => ({ ...d, [key]: next }));
    setError("");
  }
  function cover(key: keyof typeof categories, url: string) {
    setDraft((d) => ({
      ...d,
      collectionCovers: { ...d.collectionCovers, [key]: url || undefined },
    }));
    setError("");
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const parsed = settingsSchema.safeParse(draft);
    if (!parsed.success) {
      const names: Record<string, string> = {
        whatsapp:
          "WhatsApp: escribe entre 10 y 15 dígitos con indicativo del país.",
        instagram:
          "Instagram: usa un enlace https://www.instagram.com/usuario/.",
        usdRate: "La tasa COP por USD debe ser mayor que cero.",
        policies: "Completa las condiciones tanto en español como en inglés.",
        collectionCovers:
          "Las imágenes deben usar rutas locales o enlaces HTTPS.",
      };
      setError(
        names[String(parsed.error.issues[0].path[0])] ??
          "Revisa los campos antes de guardar.",
      );
      return;
    }
    await onSave(parsed.data);
  }
  return (
    <form className="settings-form" onSubmit={submit}>
      <div className="settings-intro">
        <h2>Tu tienda, a tu manera</h2>
        <p>
          Cambia los datos de contacto, las fotos de las colecciones y las
          condiciones que ven tus clientes. No necesitas editar código.
        </p>
      </div>
      <section className="form-panel">
        <h2>Contacto de la joyería</h2>
        <div className="settings-fields">
          <label>
            WhatsApp
            <input
              type="tel"
              aria-label="WhatsApp"
              inputMode="tel"
              autoComplete="tel"
              required
              value={draft.whatsapp}
              onChange={(e) =>
                field("whatsapp", e.target.value.replace(/[^0-9]/g, ""))
              }
            />
            <small>
              Incluye el país. Ejemplo: 573226027394. Aquí llegarán las
              solicitudes de cotización.
            </small>
          </label>
          <label>
            Perfil de Instagram
            <input
              type="url"
              aria-label="Perfil de Instagram"
              required
              value={draft.instagram}
              onChange={(e) => field("instagram", e.target.value)}
            />
            <small>Enlace completo al perfil de la joyería.</small>
          </label>
        </div>
      </section>
      <section className="form-panel">
        <h2>Apariencia de la tienda</h2>
        <label>
          Tema inicial
          <select
            value={draft.defaultTheme}
            aria-label="Tema inicial"
            onChange={(e) =>
              field("defaultTheme", e.target.value as Settings["defaultTheme"])
            }
          >
            <option value="light">Claro · marfil</option>
            <option value="dark">Oscuro · obsidiana</option>
          </select>
          <small>
            Se aplica a visitantes nuevos. Cada cliente puede elegir su propio
            tema.
          </small>
        </label>
        <h3>Fotos de las colecciones</h3>
        <p>
          Elige una fotografía del catálogo para cada portada. Verás la vista
          previa antes de guardar.
        </p>
        <div className="cover-editors">
          {Object.entries(categories).map(([key, title]) => {
            const category = key as keyof typeof categories;
            const selected = draft.collectionCovers?.[category] ?? "";
            const options = products
              .filter((p) => p.category === key)
              .flatMap((p) =>
                p.images.map((image, i) => ({
                  url: image.url,
                  label: p.title.es + (i ? " · foto " + (i + 1) : ""),
                })),
              );
            const photo = selected || options[0]?.url;
            return (
              <article className="cover-editor" key={key}>
                {photo ? (
                  <img
                    src={photo}
                    alt={"Portada de " + title.es}
                    width={300}
                    height={240}
                  />
                ) : (
                  <p>Sin foto de catálogo</p>
                )}
                <label>
                  {"Portada de " + title.es}
                  <select
                    aria-label={"Portada de " + title.es}
                    value={
                      options.some((o) => o.url === selected) || !selected
                        ? selected
                        : "custom"
                    }
                    onChange={(e) => {
                      if (e.target.value !== "custom")
                        cover(category, e.target.value);
                    }}
                  >
                    <option value="">
                      Automática · primera foto de la colección
                    </option>
                    {options.map((o, i) => (
                      <option key={i} value={o.url}>
                        {o.label}
                      </option>
                    ))}
                    {selected && !options.some((o) => o.url === selected) && (
                      <option value="custom">Imagen personalizada</option>
                    )}
                  </select>
                </label>
                <details>
                  <summary>Usar otra imagen</summary>
                  <label>
                    Enlace de imagen HTTPS
                    <input
                      type="url"
                      placeholder="https://..."
                      value={selected.startsWith("https://") ? selected : ""}
                      onChange={(e) => cover(category, e.target.value)}
                    />
                  </label>
                  {demo ? (
                    <small>
                      En demo puedes elegir fotos del catálogo o pegar un enlace
                      HTTPS. La subida desde tu equipo se habilita al conectar
                      el almacenamiento de la tienda.
                    </small>
                  ) : (
                    <label>
                      Cargar foto desde tu equipo
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={uploading}
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          setUploading(true);
                          try {
                            if (
                              f.size > 5_000_000 ||
                              ![
                                "image/jpeg",
                                "image/png",
                                "image/webp",
                              ].includes(f.type)
                            )
                              throw Error(
                                "Usa JPG, PNG o WebP de máximo 5 MB.",
                              );
                            const form = new FormData();
                            form.set("image", f);
                            const response = await fetch("/api/admin/upload", {
                              method: "POST",
                              body: form,
                            });
                            if (!response.ok)
                              throw Error(
                                "No se pudo subir la foto. Revisa tu sesión y conexión.",
                              );
                            const result = await response.json();
                            cover(category, result.url);
                          } catch (e) {
                            setError(
                              e instanceof Error
                                ? e.message
                                : "No se pudo cargar la imagen.",
                            );
                          } finally {
                            setUploading(false);
                            e.target.value = "";
                          }
                        }}
                      />
                    </label>
                  )}
                </details>
              </article>
            );
          })}
        </div>
      </section>
      <section className="form-panel">
        <h2>Precios en dólares</h2>
        <p>
          Los precios originales siguen en pesos colombianos. El dólar es una
          referencia para orientar al cliente.
        </p>
        <div className="settings-fields">
          <label>
            Pesos colombianos por 1 USD
            <input
              type="number"
              min="0.01"
              max="100000"
              step="0.01"
              required
              value={Number.isNaN(draft.usdRate) ? "" : draft.usdRate}
              onChange={(e) =>
                field(
                  "usdRate",
                  e.target.value === "" ? NaN : Number(e.target.value),
                )
              }
            />
          </label>
          <label>
            Tipo de tasa
            <select
              value={draft.rateKind}
              onChange={(e) =>
                field("rateKind", e.target.value as Settings["rateKind"])
              }
            >
              <option value="illustrative">Ilustrativa · demostración</option>
              <option value="manual">
                Manual · ingresada por el propietario
              </option>
            </select>
          </label>
          <label>
            Fuente de la tasa
            <input
              maxLength={200}
              value={draft.rateSource}
              onChange={(e) => field("rateSource", e.target.value)}
            />
          </label>
          <label>
            Fecha de referencia
            <input
              type="date"
              value={draft.rateDate}
              onChange={(e) => field("rateDate", e.target.value)}
            />
          </label>
        </div>
        <small>No se consulta una tasa bancaria automáticamente.</small>
      </section>
      <section className="form-panel">
        <h2>Condiciones para tus clientes</h2>
        <p>
          Escribe solo las condiciones reales de disponibilidad, entrega y
          garantía que la joyería pueda confirmar.
        </p>
        <div className="settings-fields">
          <label>
            Condiciones en español
            <textarea
              rows={6}
              required
              maxLength={4000}
              value={draft.policies.es}
              onChange={(e) =>
                field("policies", { ...draft.policies, es: e.target.value })
              }
            />
          </label>
          <label>
            Condiciones en inglés
            <textarea
              rows={6}
              required
              maxLength={4000}
              value={draft.policies.en}
              onChange={(e) =>
                field("policies", { ...draft.policies, en: e.target.value })
              }
            />
          </label>
        </div>
      </section>
      <section className="form-panel">
        <h2>Respaldo de configuración</h2>
        <p>
          Descarga una copia de lo que has guardado o carga un respaldo
          anterior. Cargar un archivo no publica cambios automáticamente.
        </p>
        <div className="settings-backups">
          <button type="button" onClick={onExport}>
            Descargar respaldo guardado
          </button>
          <label>
            Cargar respaldo de configuración
            <input
              type="file"
              accept=".json,application/json"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                try {
                  if (f.size > 1_000_000) throw Error();
                  const loaded = settingsSchema.parse(
                    JSON.parse(await f.text()),
                  );
                  setImported(loaded);
                  setError("");
                } catch {
                  setImported(null);
                  setError(
                    "El archivo no es un respaldo válido de configuración. Selecciona el archivo config.json descargado del panel.",
                  );
                }
                e.target.value = "";
              }}
            />
          </label>
        </div>
        {imported && (
          <div className="import-preview">
            <h3>Revisar respaldo</h3>
            <p>
              WhatsApp: {imported.whatsapp}
              <br />
              Instagram: {imported.instagram}
              <br />
              Tasa: {imported.usdRate} COP por USD
              <br />
              Tema: {imported.defaultTheme === "light" ? "Claro" : "Oscuro"}
            </p>
            <button
              type="button"
              onClick={() => {
                setDraft(imported);
                setImported(null);
              }}
            >
              Usar estos datos en el formulario
            </button>
            <button type="button" onClick={() => setImported(null)}>
              Cancelar carga
            </button>
            <small>
              Después pulsa Guardar configuración para confirmar los cambios.
            </small>
          </div>
        )}
      </section>
      <div className="settings-save">
        <div>
          <strong>
            {dirty ? "Tienes cambios sin guardar" : "Configuración al día"}
          </strong>
          <p>
            {demo
              ? "Se guarda solo en este navegador. Descarga el respaldo para actualizar la tienda pública."
              : "Los cambios guardados se aplicarán en la tienda."}
          </p>
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
        </div>
        <button className="primary" type="submit" disabled={busy || uploading}>
          {busy ? "Guardando…" : "Guardar configuración"}
        </button>
        <button
          type="button"
          disabled={!dirty || busy}
          onClick={() => {
            if (window.confirm("¿Descartar los cambios sin guardar?")) {
              setDraft(value);
              setError("");
            }
          }}
        >
          Descartar cambios
        </button>
      </div>
    </form>
  );
}
