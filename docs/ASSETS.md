# Cat?logo y fotograf?as integrados

Paquete entregado por el propietario: MOISAICE_JM_Catalogo_Fotos_Originales_Maxima_Calidad.zip.

| Recurso | Cantidad | Destino |
|---|---:|---|
| Referencias biling?es con precio y fuente individual | 17 | data/catalogo.json |
| JPG originales sin recompresi?n ni cambios | 19 | public/originals/Fotos/ |
| Editorial conceptual separada de producto | 1 | public/editorial/ |
| JSON, CSV, manifiesto y LEEME originales | 4 | data/source-catalog/ |

Los 19 hashes SHA-256 coinciden con manifest_fotos.json. Las im?genes se vinculan por SKU y orden: MJ-016 y MJ-017 tienen dos fotograf?as; el resto, una. Las pruebas comprueban hash, dimensiones y v?nculo SKU/imagen, adem?s de t?tulos, precios y fuentes.

El cat?logo usa los nombres ES/EN entregados y conserva el nombre original para trazabilidad. Los detalles describen lo publicado por referencia, con condiciones por confirmar; no se generalizan materiales, garant?as ni certificaciones. Stock permanece null. Se mantienen las variantes verificadas de MJ-003 y MJ-004.

Next Image entrega tama?os responsivos y versiones optimizadas sin alterar los originales. La editorial conceptual se muestra en portada con su etiqueta; no se utiliza como fotograf?a de producto. Looks y comunidad muestran originales del cat?logo, sin afirmar que la comunidad sea un feed real.

Importaci?n reproducible desde la carpeta extra?da: node scripts/import-original-catalog.mjs artifacts/catalog-source. Este script reemplaza el cat?logo desde la fuente original; ?salo solo para reconciliar la entrega, no sobre cambios comerciales sin revisar el diff. No ejecutar scripts/create-catalog.mjs: era la reconstrucci?n provisional sin fotograf?as.

Historial: inicialmente solo se hab?a recibido el prompt; esta entrega reemplaza los marcadores pendientes y las traducciones provisionales. Sigue sin recibirse el ZIP del c?digo est?tico anterior. El ZIP del propietario se mantiene intacto fuera del repositorio. No se han enviado cambios a GitHub ni desplegado en Vercel.
