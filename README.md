[README.md](https://github.com/user-attachments/files/35843483/README.md)

<div align="center">

# MOISAICE JM

### URBAN LUXURY JEWELRY

**Experiencia digital de joyería urbana · Catálogo editorial · Administración comercial**

[![Next.js](https://img.shields.io/badge/Next.js-16.5.0-171717?logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.1-171717?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-171717?logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Integración-171717?logo=supabase)](https://supabase.com/)
[![Vercel](https://img.shields.io/badge/Vercel-Demo-171717?logo=vercel)](https://vercel.com/)

[**Explorar tienda**](https://moisaice-jm-premium.vercel.app) · [Acceso del propietario](https://moisaice-jm-premium.vercel.app/admin/login) · [Auditoría de imágenes](docs/ASSETS.md) · [Control de calidad](docs/QA.md)

</div>

---

## Descripción del proyecto

MOISAICE JM es una plataforma web independiente de joyería urbana con una dirección visual editorial en marfil y obsidiana. Combina descubrimiento de productos, personalización de la experiencia de navegación y preparación de cotizaciones con un panel privado de gestión del catálogo.

Construida con Next.js, React y TypeScript estricto, está preparada para Vercel y no depende del alojamiento ni de las sesiones de una plataforma de inteligencia artificial.

> **Estado del proyecto:** demo funcional publicada. La integración comercial con Supabase está implementada según la documentación original, pero requiere credenciales y pruebas de aceptación reales antes de operar en producción.

| Catálogo | Fotografía | Idiomas | Monedas |
| :---: | :---: | :---: | :---: |
| 17 referencias | 19 originales | ES / EN | COP / USD* |

*USD es una conversión orientativa; COP es la moneda de referencia.*

## Contenido

- [Funcionalidades](#funcionalidades)
- [Stack tecnológico](#stack-tecnológico)
- [Instalación y desarrollo local](#instalación-y-desarrollo-local)
- [Administración de la tienda](#administración-de-la-tienda)
- [Rutas y funciones](#rutas-y-funciones)
- [Arquitectura del repositorio](#arquitectura-del-repositorio)
- [Gestión del catálogo](#gestión-del-catálogo)
- [Configuración de producción con Supabase](#configuración-de-producción-con-supabase)
- [SEO y despliegue](#seo-y-despliegue)
- [Limitaciones y criterios de aceptación](#limitaciones-y-criterios-de-aceptación)

## Funcionalidades

| Módulo | Alcance |
|---|---|
| Escaparate editorial | Colecciones, looks, fichas de producto y fotografía original. |
| Catálogo | Búsqueda bilingüe, filtros, variantes, precios y disponibilidad. |
| Experiencia del visitante | Temas White/Dark, favoritos y bolsa persistentes en el navegador. |
| Cotizaciones | Preparación de enlaces WhatsApp, sin envío automático ni cobro. |
| Atelier y guía | Personalización de anillos, referencias de medidas y preguntas frecuentes. |
| Admin Studio | Edición, importación, exportación, archivo y configuración del catálogo. |
| Persistencia comercial | Integración Supabase pendiente de validación real. |

### Integridad del catálogo

El paquete `MOISAICE_JM_Catalogo_Fotos_Originales_Maxima_Calidad.zip` aporta las 17 referencias bilingües y 19 fotografías originales. La documentación original registra la verificación de los 19 hashes SHA-256 y la conservación de los JPG intactos. La editorial conceptual se mantiene separada e identificada. Véase [auditoría de assets](docs/ASSETS.md).

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Aplicación | Next.js 16.5.0 · React 19.3.1 |
| Lenguaje y validación | TypeScript estricto · Zod |
| Datos demo | JSON · LocalStorage |
| Datos comerciales | Supabase · PostgreSQL · RLS · Storage · Auth |
| Calidad | Scripts de lint, typecheck, tests y Playwright |
| Infraestructura | Node.js 22/24 · npm · Vercel |

### Modos de operación

| Característica | Demo | Producción comercial |
|---|---|---|
| Catálogo | Archivos JSON | Supabase |
| Administración | Credenciales privadas demo | Supabase Auth y rol admin |
| Cambios | Locales al navegador hasta exportar y desplegar | Persistencia compartida por validar |
| Indexación | Deshabilitada | Solo con aprobación explícita |

## Instalación y desarrollo local

Requisitos: Node.js 22 o 24, npm. Verificado con Node 24.19.0 y npm 11.17.0 en Windows.

```powershell
cd moisaice-jm-premium
npm ci
Copy-Item .env.example .env.local
# Completa DEMO_ADMIN_USERNAME, DEMO_ADMIN_PASSWORD
# y DEMO_ADMIN_SESSION_SECRET en .env.local.
npm run dev -- --port 3100
```

### Variables de entorno para demo

```dotenv
STORE_MODE=demo
SITE_URL=http://localhost:3100
INDEXING_APPROVED=false
DEMO_ADMIN_USERNAME=
DEMO_ADMIN_PASSWORD=
DEMO_ADMIN_SESSION_SECRET=
```

Completa los tres valores privados antes de iniciar sesión. No publiques `.env.local`.

Abre http://localhost:3100. Panel: http://localhost:3100/admin. En modo demo, el panel pide nombre de acceso y contraseña; la sesión expira en dos horas. Para una publicación de demostración en Vercel, configura esas variables como secretos del proyecto, mantén `STORE_MODE=demo` y `INDEXING_APPROVED=false`. El panel demo no se conecta a datos de clientes y sus cambios son locales al navegador. Para uso comercial, configura Supabase Auth y rol `admin`; no reutilices las claves demo.

### Verificación y pruebas

```powershell
npm run lint
npm run typecheck
npm test
npm run build
npm run test:ui
npm run start -- --port 3100
```

Las pruebas UI usan Chrome instalado y levantan su propio servidor de build en localhost:3107. Primero ejecuta build. En un entorno sin Chrome instala Chromium con `npx playwright install chromium` y cambia `channel: 'chrome'` en playwright.config.ts por el canal correspondiente o elimínalo. No uses un servidor de otra aplicación para las pruebas.

## Administración de la tienda

Entra a la tienda, baja al pie de página y pulsa **Acceso del propietario**. El demo configurable solicita nombre de acceso y contraseña, guardados en variables privadas del servidor; la sesión dura dos horas. No compartas esos valores ni los escribas en archivos versionados. En producción se solicita el correo y la contraseña de Supabase del administrador.

También puedes abrir directamente `/admin/login` y guardarlo en favoritos. Desde el panel, **Catálogo** permite editar productos y **Configuración** permite cambiar el contacto. Los cambios demo se guardan solo en ese navegador; no se publican para clientes hasta exportarlos y actualizar la tienda. El acceso demo es solo para presentación: no habilita escrituras cloud ni sustituye la autenticación Supabase de producción.

## Rutas y funciones

| Ruta | Función |
|---|---|
| `/` | Editorial, colecciones con recuento, selección, look y comunidad |
| `/collections/all` | 17 piezas, búsqueda ES/EN/SKU, categoría, material, piedra, estado, precios COP, orden |
| `/collections/cadenas` | También pulseras, anillos, relojes y sets |
| `/product/mj-003` | Detalles, variantes, favoritos, cotización, fotografía original y zoom; galería doble en MJ-016/MJ-017 |
| `/wishlist` | Favoritos persistentes del visitante |
| `/bag` | Cantidades, variantes, precios recalculados, nota, enlace WhatsApp codificado |
| `/look` | Tres looks con selección de piezas, total y bolsa |
| `/atelier?sku=MJ-010` | Anillo, metal deseado, talla y nota; prepara enlace sin enviar |
| `/guide` | Circunferencia/π, comparación 3/4/5 mm, comparación de referencias y FAQ |
| `/admin/login` | Login Supabase en producción / acceso explícito a demo local |
| `/admin` | Indicadores derivados del catálogo y datos pendientes |
| `/admin/products` | Crear, editar, archivar/publicar, variantes y galería JSON, importación validada y exportación |
| `/admin/settings` | Contacto, tasa, políticas, tema; exportar configuración |

La preferencia White/Dark, idioma, moneda, favoritos y bolsa se guarda en `moisaice-visitor-v1`. El panel usa `mj-admin-catalog` y `mj-admin-settings`, claves distintas. LocalStorage no es almacenamiento compartido ni sesión de administrador. Notas de cotización no se persisten. No hay cobro ni envío automático de mensajes.

COP es el valor de verdad. USD se calcula COP / 4000 por defecto, etiquetado como ilustrativo. Una tasa manual sigue siendo orientativa: no se conecta a un proveedor del día. Precios base, precio de variante, stock nullable y estado están separados. Las cantidades de bolsa se limitan al stock confirmado y a 99; una pieza archivada, agotada o variante inválida se retira al reconciliar. Las variantes MJ-003 y MJ-004 muestran `Desde` con su mínimo verificado.

## Arquitectura del repositorio

```text
moisaice-jm-premium/
├── app/api/admin/          # API administrativa
├── components/             # Escaparate y panel
├── data/                   # Catálogo y configuración demo
├── lib/                    # Dominio, validación y acceso a datos
├── scripts/                # Importación y seed
├── supabase/migrations/    # Esquema SQL y RLS
├── tests/                  # Pruebas
└── docs/                   # Auditoría y QA
```

- `data/catalogo.json`, `data/config.json`: fuente demo, validada con Zod.
- `lib/schema.ts`, `lib/commerce.ts`: contrato, precios, bolsa, CSV y WhatsApp.
- `lib/i18n.ts`: diccionario público y nombres de categorías.
- `lib/server.ts`: capa de lectura y autorización Supabase; nunca simula un backend conectado.
- `components/`: escaparate, panel, preferencias y componentes de producto.
- `app/api/admin/`: sesión, catálogo, configuración y subida autenticada.
- `supabase/migrations/001_store.sql`: tablas, RLS, importación transaccional y trazabilidad.
- `scripts/seed.mjs`: semilla idempotente; no sobrescribe ediciones existentes.
- `tests/`: pruebas de lógica y navegador.

## Gestión del catálogo

1. En `/admin/products`, editar campos comunes o la ficha JSON completa. Incluye ambos idiomas, categoría, descripción, medidas documentadas, fuente, variantes, imágenes y estado.
2. `images` contiene `{url, alt:{es,en}}`. URLs HTTPS o rutas `/catalog/foto.webp`, sin SVG subido. La lista controla el orden; hay preview, subir orden y quitar referencia con confirmación. El borrado no elimina originales.
3. Guardar valida el esquema. `stock: null` significa desconocido; nunca usar cero como sustituto. `available` exige stock positivo, `sold_out` exige cero. SKU y slug únicos. El SKU de una referencia existente no cambia.
4. Importar JSON o el CSV exportado por esta app. Máximo 1 MB. CSV usa columnas `sku,record` con la ficha JSON escapada, conservando estructuras bilingües y variantes. El CSV del ZIP original se conserva en `data/source-catalog/`; su estructura es diferente a la exportación del panel. La conversión inicial se realizó con `scripts/import-original-catalog.mjs`.
5. Se muestra resumen, SKU, recuento de imágenes y confirmación antes de aplicar. Las piezas ausentes se archivan. No hay borrado físico de productos.
6. Exportar `catalogo.json` y `config.json`. Sustituir archivos de `data/`, revisar diff, ejecutar pruebas/build y publicar mediante Git/Vercel. Guardar en demo por sí solo NO cambia el escaparate.

Los cambios de estado coherentes (p. ej. disponible con stock positivo) pueden hacerse juntos en la ficha JSON. La interfaz usa campos básicos y un editor estructurado completo; no pretende ser un sistema de gestión comercial externo.

## Configuración de producción con Supabase

No se han recibido credenciales ni ejecutado pruebas contra Supabase. La implementación es conectable, pero **RLS, subida y persistencia multiusuario requieren pruebas de aceptación en un proyecto real antes de usar datos comerciales**.

1. Crea un proyecto Supabase, aplica `supabase/migrations/001_store.sql` una vez desde SQL Editor o mediante `supabase db push` tras vincular el proyecto. La migración crea tablas `products`, `product_variants`, `product_images`, `categories`, `store_settings`, `admin_roles`, `quote_requests`, `inventory_movements`, bucket `catalog`, funciones y RLS.
2. Configura `.env.local` con `SUPABASE_URL`, `SUPABASE_ANON_KEY` y, solo para seed local, `SUPABASE_SERVICE_ROLE_KEY`. No las escribas en un chat ni en Git. No uses prefijos NEXT_PUBLIC para secretos.
3. Ejecuta `npm run seed`. Las referencias existentes y settings existentes se preservan; una segunda ejecución no duplica productos ni movimientos.
4. En Supabase Auth crea el usuario administrador con contraseña privada propia. Desactiva registro abierto si no es necesario. Copia su UUID y ejecuta en SQL Editor, sustituyendo el UUID:

```sql
insert into public.admin_roles(user_id, role)
values ('UUID-DEL-USUARIO-AUTH', 'admin')
on conflict(user_id) do nothing;
```

5. Establece `STORE_MODE=production`, `SITE_URL=https://tu-dominio.example` y reinicia. En Vercel configura solo URL y anon key para la app; el service role de seed no es necesario en runtime. Mantén `INDEXING_APPROVED=false` hasta validar datos, fotos, políticas y autorizar indexación.
6. El login real crea cookie HttpOnly, SameSite=Strict y Secure en build de producción. Sesión de duración limitada por Supabase, sin refresco automático: al caducar se vuelve a iniciar sesión. No hay credenciales predeterminadas. El servidor consulta usuario y rol en cada API; RLS protege operaciones directas. Las escrituras verifican Origin y payload. La autenticación usa los límites de intentos de Supabase Auth; configura sus límites y protección adicional del hosting según el tráfico real.
7. Una edición de stock registra cantidad anterior/nueva y actor; la tabla es de solo inserción/lectura para el administrador. El historial se consulta en Supabase: aún no hay una vista dedicada de movimientos en Admin Studio. Las referencias se archivan. Una importación inválida revierte toda la transacción.
8. Uploads de producción: PNG/JPEG/WebP, máximo 5 MB, MIME y firma verificados. Los originales quedan en Storage; no se sobrescriben ni se borran desde el panel. Las imágenes del bucket son públicas: sube solo material de catálogo autorizado. Las fotos locales entregadas se sirven mediante Next Image con tamaños responsivos y optimización, preservando sus originales. URLs externas del administrador se muestran sin optimización automática.
9. Prueba visitante anónimo denegado en escrituras/exportaciones; usuario autenticado sin rol denegado; administrador permitido; actualización visible desde dos navegadores; caducidad/logout; RLS directa con anon key; upload inválido y caída de red. Verifica ambas tablas normalizadas y documentos después de modificar variantes.

`quote_requests` prepara el esquema privado pero no se usa para simular recepción de WhatsApp. No hay pasarela, captura de datos de clientes, pedidos ficticios, AR ni probador. Cualquier integración de pagos necesitará proveedor, credenciales, idempotencia, webhooks verificados y pruebas separadas.

## SEO y despliegue

Demo siempre noindex, robots bloquea rastreo y sitemap no contiene URLs. Admin siempre noindex. Al activar `STORE_MODE=production`, `INDEXING_APPROVED=true` y `SITE_URL` HTTPS, las páginas públicas permiten indexación y sitemap publica rutas; bolsa/favoritos/admin quedan excluidos. Los metadatos son bilingües y los productos tienen título y descripción propios. No se generan Offers, ratings, disponibilidad estructurada ni hreflang ficticio; ambos idiomas usan la misma URL con preferencia local. Para SEO independiente por idioma hace falta extender a rutas locales antes de añadir hreflang.

El remoto Git está configurado, pero el proyecto Vercel publicado no está conectado al repositorio; los cambios futuros no se desplegarán automáticamente. Se publicó directamente con Vercel CLI. Tras revisar cambios:

```powershell
git status
git add README.md
git commit -m "docs: improve project README"
git push -u origin HEAD
```

Demo publicada en producción: https://moisaice-jm-premium.vercel.app. El proyecto Vercel `moisaice-jm-premium` usa Next.js, Node 24 y `npm ci`. Las variables privadas `DEMO_ADMIN_USERNAME`, `DEMO_ADMIN_PASSWORD` y `DEMO_ADMIN_SESSION_SECRET`, además de `STORE_MODE=demo`, `SITE_URL` e `INDEXING_APPROVED=false`, ya están configuradas en Vercel. Para desplegar actualizaciones desde este workspace, ejecuta `npx vercel deploy --prod`. La puerta demo es temporal, no reemplaza Supabase ni habilita persistencia compartida. Para producción comercial, configura las variables de Supabase indicadas y ejecuta pruebas reales antes de habilitar indexación.

Referencias oficiales consultadas: [Next.js](https://nextjs.org/docs/app/getting-started/installation), [Next.js en Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs), [RLS de Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security). Versiones existentes verificadas también con npm; package-lock.json fija la resolución instalada.

## Limitaciones y criterios de aceptación

- El catálogo de máxima calidad ya está integrado. Sigue pendiente el ZIP de código de la versión estática anterior, por lo que no se puede certificar su migración. [Inventario](docs/ASSETS.md).
- Sin credenciales: no se ha probado Supabase, políticas RLS, transacciones SQL, roles, uploads reales ni concurrencia. No se declara seguridad de producción certificada.
- Las fotos originales están integradas y la editorial conceptual se mantiene separada y etiquetada. Next Image genera las versiones optimizadas al servirlas; no modifica los originales.
- El panel está en español; el escaparate tiene ES/EN. No hay feed real de Instagram, tasas automáticas, cobros o estados de WhatsApp.
- No se han medido puntuaciones Lighthouse; no se afirman los objetivos 90+/95+.
- Estado de pruebas y capturas: [QA](docs/QA.md).
---

<div align="center">

**MOISAICE JM** · Urban Luxury Jewelry

[Volver al inicio](#moisaice-jm)

</div>
