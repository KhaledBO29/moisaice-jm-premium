# Verificación

Resultado final local y en Vercel, 3 de diciembre de 2026:

| Comprobación | Resultado |
|---|---|
| ESLint | Sin errores ni advertencias |
| TypeScript estricto | Correcto |
| Pruebas unitarias | 10/10 correctas |
| Build de producción Next.js | Correcto |
| Playwright con Chrome | 18/18 correctas |
| Acceso temporal demo | Formulario nombre de acceso + contraseña; contraseña incorrecta rechazada, login válido y cierre de sesión verificados |
| Despliegue Vercel Production | Publicado; tienda 200, login demo 200, sesión admin autorizada y `robots.txt` mantiene `Disallow: /` |
| Panel admin responsive | Login y catálogo sin desbordamiento entre 320 y 1440 px |
| Revisión visual de capturas | Inicio, acceso demo y catálogo admin en escritorio y móvil revisados |
| git diff --check | Sin errores de whitespace |

También se probó importación duplicada rechazada, importación válida con confirmación antes de archivar referencias ausentes, menú móvil con teclado y noindex/robots demo. Los 28 tests pasaron; no sustituyen las pruebas pendientes de producción.

Las pruebas usan datos demo, no envían mensajes ni ejecutan compras. El navegador es Chrome local en modo headless. Las capturas se guardan en artifacts/ (ignorado en Git).

Comandos reproducibles: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:ui`.

Cobertura unitaria: 17 SKU/precios/categorías; stock desconocido; variantes MJ-003/MJ-004; bolsa y recálculo; exclusión por stock cero; encoding de WhatsApp; USD indicativo; circunferencia/π; búsqueda con tildes; duplicados/negativos/URLs inválidas; CSV reversible.

Cobertura navegador: ES→EN→ES, White→Dark→White, COP→USD→COP y recarga; búsqueda bilingüe; filtros de precio y estado; favoritos; variantes y cantidades de bolsa; texto de WhatsApp; looks; atelier preseleccionado; guía; login demo con nombre de acceso y contraseña, contraseña incorrecta rechazada y logout; edición local de admin aislada del escaparate; denegación API demo; importación inválida; rutas públicas y admin sin desbordamiento a 320, 375, 768, 1024 y 1440 px.

Durante la primera ejecución se detectó y corrigió la preselección del atelier: ahora la referencia llega desde searchParams del servidor y no desde window durante hidratación. Se añadió nombre accesible explícito al filtro de disponibilidad.

No probado: fotos/galería con originales, Supabase y RLS contra un entorno real, sesiones de distintos roles, persistencia compartida, uploads reales, métricas Lighthouse ni despliegue automático de GitHub. La demo Vercel no se conecta a Supabase y no debe usarse con datos comerciales.

Cat?logo original integrado: 19 hashes SHA-256 comprobados, textos biling?es y enlaces individuales reconciliados, 17 fotos principales cargadas en navegador, galer?as secundarias y zoom de MJ-016/MJ-017 verificados. Acceso del propietario desde el footer a login y panel demo verificado; etiqueta disponible tambi?n en ingl?s.
