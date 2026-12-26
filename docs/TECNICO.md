# Documentación técnica

Sitio estático (HTML, CSS y JavaScript sin compilación) con catálogo editable sobre Firebase.
No hay carrito ni pagos: toda venta termina en WhatsApp.

## Arquitectura

```
Visitante ──► GitHub Pages (HTML, CSS, JS, catálogo inicial, fotos, fuente)
                 │
                 ├─ Todas las páginas ──lee 1 vez cada 5 min──► Firestore  catalogo/principal (productos, categorías, destacados)
                 │                       (solo las visibles) ──► Firestore  fotos/<id>_m, fotos/<id>  (fotos subidas)
                 ├─ Con permiso de cookies ──► Google Analytics 4
                 └─ admin.html ──inicia sesión──► Firebase Auth ──escribe (transacción)──► Firestore
Botones «Cotizar» ──► wa.me/573018704924 con nombre, marca, referencia, precio y enlace del producto
```

- **Sin conexión con Firebase** el sitio usa la última copia guardada en el navegador o, si no hay, el catálogo inicial de `js/catalogo-productos.js` (1.531 artículos con precio) y avisa al visitante.
- **Catálogo inicial**: mientras el documento de Firestore no tenga `lineas` (el documento viejo del brochure o ninguno), el sitio muestra `js/catalogo-productos.js` completo y la fecha de esa lista. El primer guardado del panel escribe productos, categorías y destacados juntos y desde ahí manda Firestore (ver «Catálogo inicial y primer guardado»).
- En la primera visita (sin copia guardada) el catálogo muestra un esqueleto de carga hasta 6 s, para no mostrar «Precio por cotización» y luego cambiarlo.
- El SDK de Firebase 10.14.1 se carga desde `www.gstatic.com` como módulos ES; no hay `npm` ni compilación para el sitio.

## Archivos

| Archivo | Contenido |
|---|---|
| `index.html` | Inicio: categorías, carrusel, «Cotice en tres pasos», tarjetas, destacados, líneas, marcas, servicios, nosotros, proveedores, preguntas frecuentes, contacto. |
| `productos.html` | Catálogo: categorías, búsqueda, filtros, orden, «Ver más» y ficha del producto. Rutas: `#linea`, `#linea/<n.º subcategoría>`, `?q=búsqueda`, `?p=<id>` (ficha). No trae enlace canónico escrito: lo pone `app.js` (ver «Buscadores»). |
| `privacidad.html`, `terminos.html` | Política de tratamiento de datos (Ley 1581 de 2012) y términos (garantía y retracto según la Ley 1480 de 2011, formulario de PQR que arma un mensaje de WhatsApp). **Borradores para revisar con un abogado.** |
| `404.html` | Página de error con `<base href="/mya-electricos-web/">` para cargar bien en rutas anidadas. |
| `admin.html` | Panel (`noindex`). |
| `parciales/` | Cabecera, pie y etiquetas comunes de `<head>`. **Se editan aquí** y se copian con `python3 herramientas/sincronizar.py`. |
| `js/catalogo.js` | Configuración de la empresa (WhatsApp, aviso de precios, NIT, horario, redes…), servicios, marcas por línea y logos. |
| `js/catalogo-productos.js` | Catálogo inicial: 1.531 artículos con precio en 13 categorías, destacados y fecha de la lista (`MYA.fechaCatalogo`). **Generado** por `herramientas/importar-tienda.py`; no se edita a mano. 146 KB (33 KB comprimido). |
| `js/firebase-config.js` | Configuración web de Firebase (`myaelectricos`) y el ID de Google Analytics (`MYA_GA4`). Con `MYA_FIREBASE = null` todo pasa a modo demostración. |
| `js/datos.js` | Capa de datos: lectura, guardado por partes con control de versión, fotos con caché (IndexedDB), respaldo, sesión. |
| `js/apodos.js` | Nombres populares para el buscador (`MYA.apodos`: 94 reglas con 260 nombres, p. ej. «taco» para los breakers). **Generado** por `herramientas/importar-fichas.py`. 7 KB. |
| `js/app.js` | Sitio público: menús, carruseles, buscador con sugerencias, catálogo, ficha (opciones de la familia, ficha técnica, lupa), formulario de PQR, eventos de analítica. |
| `js/analitica.js` | Aviso de cookies y Google Analytics 4 (solo con permiso). |
| `js/admin.js`, `js/fotos.js`, `js/excel.js` | Panel, preparación de fotos y Excel. |
| `js/vendor/exceljs.min.js` | ExcelJS 4.4.0 (MIT). Solo se descarga cuando se usan los botones de Excel. |
| `css/styles.css`, `css/admin.css` | Estilos. Colores, bordes, radios y sombras en `:root` (ver «Diseño»). `admin.css` reutiliza esas variables y las clases `.btn`, `.campo`, `.tarjeta` y `.cont`. |
| `fuentes/manrope-latin.woff2` | Manrope variable, pesos 200–800, solo latín (24,5 KB, licencia OFL en `fuentes/OFL-Manrope.txt`), servida desde el propio sitio. `open-sans-latin.woff2` y `OFL.txt` quedan para `herramientas/tarjeta-qr.html` y `manual-pdf.py`. |
| `img/prod/*.webp` | Fotos de productos: 175 del brochure y 533 de la tienda anterior (600 px). `img/prod/m/` tiene las miniaturas de 360 px que usan las tarjetas. Las claves `ref-…` y `generico-…` son fotos de referencia del tipo de producto (la ficha dice «Imagen de referencia»). `img/logo.webp` y `img/logo-blanco.webp` para el sitio; `img/logo.png` para Open Graph y datos estructurados. |
| `img/vitrina/*.webp` | 26 fotos de producto recortadas a su contenido (369 KB) para el banner principal, las tarjetas de líneas destacadas y los banners del inicio. Se generan con `herramientas/recortar-vitrina.py`. |
| `img/og-imagen.jpg`, `img/iconos/`, `manifest.webmanifest`, `favicon.svg`, `img/marca.svg` | Vista previa al compartir, iconos y manifiesto. |
| `fichas/<referencia>.json` | Ficha técnica de cada producto (1.531; mediana 1,1 KB, máximo 4,8 KB; 2,2 MB en total). **Generadas** por `herramientas/importar-fichas.py`. |
| `documentos/` | 42 fichas y catálogos de fabricantes (PDF e imágenes, 11,2 MB) que enlazan las fichas técnicas. El importador revisa que sean PDF o imágenes reales y que los PDF no tengan JavaScript ni acciones automáticas. |
| `robots.txt`, `sitemap.xml` | Buscadores. `sitemap.xml` (generado por `importar-fichas.py`) lista 4 páginas y los 1.531 productos. `robots.txt` solo surte efecto en la raíz de un dominio propio. |
| `herramientas/` | `sincronizar.py` (cabecera y pie), `recortar-vitrina.py` (fotos de `img/vitrina/`), `calibrar-fuente.py` (medidas de los respaldos de la fuente), `importar-tienda.py` (catálogo inicial y fotos desde la tienda anterior; ver `docs/CATALOGO-PRECIOS.md`), `cambiar-dominio.py`, `qr.py`, `tarjeta-qr.html`, `manual-pdf.py` (genera `docs/Manual-panel-MA.pdf` desde `MANUAL-ADMIN.md`; requiere `pip install markdown` y Chrome). |
| `tests/` | Pruebas de extremo a extremo y de accesibilidad, y `servidor.js` (imita GitHub Pages, con gzip). |
| `docs/` | Documentación, manual, material de lanzamiento (`docs/material/`). |
| `netlify.toml` | Sin uso en GitHub Pages; se deja por si se publica en Netlify. |

## Cabecera y pie compartidos

Las páginas públicas tienen zonas marcadas:

```html
<!-- parcial:cabeza -->   …   <!-- /parcial:cabeza -->
<!-- parcial:cabecera --> …   <!-- /parcial:cabecera -->
<!-- parcial:pie -->      …   <!-- /parcial:pie -->
```

Para cambiar el menú, el pie o los scripts: editar `parciales/*.html` y ejecutar `python3 herramientas/sincronizar.py`. El script marca la página actual en el menú, en `index.html` deja los enlaces internos como `#contacto` (sin recargar) y en `index.html` y `productos.html` agrega `js/apodos.js` (nombres populares del buscador) después de `js/catalogo-productos.js`. No agregar scripts a mano en esas zonas: la siguiente sincronización los borra.

## Diseño

- **Variables** (`:root` en `css/styles.css`): `--navy` (color del logo), `--tinta` (títulos y fondos oscuros), `--azul`, `--azul-osc` (textos pequeños y enlaces en azul, contraste ≥ 5:1), `--cian`, `--cian-claro`, `--wa` (verde de WhatsApp oscurecido para que el texto blanco tenga contraste 4,9:1), `--texto`, `--texto-suave`, `--borde`, `--superficie`, `--radio` (16 px), `--sombra-sm`, `--sombra`, `--sombra-alta` y `--ancho` (1.280 px).
- **Fotos de producto**: todas tienen fondo blanco. Se muestran sobre superficies claras con `mix-blend-mode: multiply`, que funde el blanco con el fondo sin recortarlas; sobre fondos oscuros van en placas blancas.
- **Banner principal** (`.vitrina`): cada escena ubica 3 fotos de `img/vitrina/` con porcentajes (`.v-a`, `.v-b`, `.v-c`; ajustes por escena en `.e2` y `.e3`). La cifra de productos (`data-cuenta-linea`) la llena `app.js` con el conteo real de la línea. Para cambiar una foto: recortarla con `python3 herramientas/recortar-vitrina.py <clave>` y cambiar el `src` en `index.html`.
- **Íconos**: SVG en línea; las flechas y el más/menos se dibujan con CSS (Manrope no trae «→» ni «✓»).

### Fuente

Manrope se precarga en `parciales/cabeza.html` y usa `font-display: swap`. Mientras llega, el texto se pinta con «Manrope Respaldo» (Arial o Liberation Sans; en Android, «Manrope Respaldo Roboto»), ajustada para que cada peso ocupe el mismo ancho medio y alto que Manrope: una cara regular para el texto (peso 500) y una negrita por cada peso (600, 700, 800). Sin esto, los títulos en negrita cambiaban de 2 a 3 líneas al llegar la fuente y la página saltaba. Si se cambia la fuente o los textos cambian mucho, recalcular con `python3 herramientas/calibrar-fuente.py` (instrucciones dentro del archivo) y comprobar con la fuente bloqueada que los bloques miden lo mismo.

## Modelo de datos

Documento `catalogo/principal`:

```js
{
  actualizado: 1766253000000,            // milisegundos del último guardado; sirve como versión
  productos: [{
    id: "p00368",                        // "p" + código de la lista de precios, o "n…" si se creó en el panel o por Excel
    nombre: "Breaker 1X20 enchufables Lumek", linea: "proteccion-tableros", grupo: "Breakers enchufables",
    foto: "lumek-5736e6d5",              // clave de img/prod/, "fs:<id>" si es una foto subida, o "" sin foto
    precio: 13600,                       // entero en pesos (precio de lista), o null = «Precio por cotización»
    agotado: false, oculto: false,
    marca: "Lumek", referencia: "00368", unidad: "", descripcion: ""   // unidad "Metro" = precio por metro
  }],
  lineas: [{                             // sin lineas = documento viejo: el sitio usa el catálogo inicial completo
    id: "proteccion-tableros",           // fijo: se usa en las direcciones (#proteccion-tableros)
    nombre: "Protección y tableros", resumen: "…", portada: "lumek-d007373a", oculta: false,
    grupos: [{ nombre: "Breakers enchufables", oculta: false }]   // también acepta marcas: [] e items: [] (recuadro de referencias)
  }],
  destacados: ["p00808", "p02538"]       // carrusel del inicio (máx. 24)
}
```

Tamaño con el catálogo inicial: unos 300 KB de 1 MiB que permite un documento de Firestore (≈200 bytes por producto), o sea que caben unos 4.500–5.000 productos con descripciones cortas. Las descripciones largas reducen ese número.

- Los productos se relacionan con su subcategoría por **nombre** (`linea` + `grupo`). El panel actualiza los productos al renombrar una subcategoría; un producto cuya subcategoría no existe no se muestra (el panel lo marca como «Sin categoría válida»).
- Fotos subidas: `fotos/<id>` = `{ data: "data:image/jpeg;base64,…" }` (800 px) y `fotos/<id>_m` (320 px). Una foto puede estar en uso por varios productos (Duplicar): se borra solo cuando ya nadie la usa.

### Lo que se guarda en el navegador

| Dónde | Clave | Contenido |
|---|---|---|
| localStorage | `mya-cache-v3` | Copia del catálogo con la hora de lectura (`leido`). Si en línea sigue el documento viejo, guarda solo una marca `{actualizado, incompleto: true}` y el catálogo sale de `js/catalogo-productos.js`. Las claves anteriores `mya-cache-v2` y `mya-cache-catalogo` se borran solas. |
| localStorage | `mya-demo-v2`, `mya-demo-foto-<id>` | Solo en modo demostración. |
| localStorage | `mya-cookies`, `mya-vista` | Respuesta al aviso de cookies y vista del catálogo. |
| IndexedDB | `mya-fotos` | Fotos subidas ya descargadas (no cambian: una foto nueva tiene otro id). |
| sessionStorage | `mya-pestana` | Última pestaña del panel. |

## Guardado y conflictos

`MYA.datos.guardar({ productos?, lineas?, destacados? })` hace una transacción: lee `actualizado` en el servidor y, si no coincide con la versión que cargó el panel, no guarda y devuelve `code: 'conflicto'`. El panel bloquea los guardados y pide recargar. Así dos equipos no se borran cambios entre sí.

### Catálogo inicial y primer guardado

- `MYA.datos.cargar()` devuelve `completo: false` cuando el documento en línea no tiene `lineas`. En ese caso productos, categorías y destacados salen enteros de `js/catalogo-productos.js` y `fechaPrecios` es la fecha de esa lista (20 dic 2026).
- El panel muestra el aviso «El catálogo con precios aún no está guardado en línea» con el botón **Guardar catálogo en línea**. El primer guardado (ese botón o cualquier cambio) envía las tres partes; si alguien intentara guardar solo una parte sobre el documento viejo, la transacción falla con `code: 'incompleto'`.
- Después del primer guardado, Firestore manda: `js/catalogo-productos.js` solo se usa si el documento desaparece o no hay conexión ni copia guardada.

### Lecturas y caché

- El sitio público reutiliza la copia del navegador si se leyó hace menos de 5 min (`D.cargar({ maxEdad: 5 * 60 * 1000 })`): una visita de varias páginas cuesta 1 lectura. El panel siempre lee en línea.
- Una lectura del catálogo completo transfiere unos 64 KB comprimidos (≈2 MB de JSON sin comprimir). El plan Spark incluye 10 GiB al mes de salida de red; aunque Google la contara sin comprimir, alcanza para unas 5.000 visitas al mes. Revisar **Firebase → Firestore → Uso** el primer mes y, si se acerca al límite, subir `maxEdad` o publicar el catálogo como archivo estático.

## Firebase

- Proyecto `myaelectricos`, plan gratuito Spark. Autenticación por correo y contraseña, una sola cuenta.
- **Reglas actuales** (el correo va en minúsculas):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    function esAdmin() {
      return request.auth != null && request.auth.token.email == 'correo-del-admin@ejemplo.com';
    }
    match /catalogo/{doc} { allow read: if true; allow write: if esAdmin(); }
    match /fotos/{doc}    { allow read: if true; allow write: if esAdmin(); }
  }
}
```

- **Reglas recomendadas** (más estrictas; probar en el simulador de reglas antes de publicar):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    function esAdmin() {
      return request.auth != null && request.auth.token.email == 'correo-del-admin@ejemplo.com';
    }
    match /catalogo/{doc} {
      allow read: if true;
      allow create, update: if esAdmin() && doc == 'principal'
        && request.resource.data.keys().hasOnly(['productos', 'lineas', 'destacados', 'actualizado'])
        && request.resource.data.actualizado is number;
      allow delete: if esAdmin();
    }
    match /fotos/{doc} {
      allow read: if true;
      allow create, update: if esAdmin() && request.resource.data.keys().hasOnly(['data'])
        && request.resource.data.data is string && request.resource.data.data.size() < 900000;
      allow delete: if esAdmin();
    }
  }
}
```

- **Dominios autorizados** (Authentication → Configuración): `ndresth.github.io` y el dominio propio cuando exista.
- La `apiKey` es pública por diseño; la protección son las reglas.

### Cuotas del plan gratuito

| Recurso | Límite diario | Consumo |
|---|---|---|
| Lecturas | 50.000 | 1 por visita (la copia del navegador sirve 5 min) + 1 por cada foto subida que el visitante ve por primera vez (luego queda en su navegador). |
| Salida de red | 10 GiB al mes | Unos 64 KB comprimidos por lectura del catálogo completo (ver «Lecturas y caché»). |
| Escrituras | 20.000 | Solo el panel: 1 por guardado (2 por foto subida). |
| Almacenamiento | 1 GiB | Cada foto subida ocupa unos 100–150 KB (grande + miniatura). |

Con 24 productos por página y fotos guardadas en el navegador, el catálogo no pasa de ~25 lecturas por visita aunque todas las fotos sean subidas.

## Analítica (Google Analytics 4)

- ID `G-V3SZSBFGVG` en `js/firebase-config.js` (`MYA_GA4`). Vacío = sin aviso de cookies ni analítica.
- Nada de Google se carga hasta que el visitante pulsa «Aceptar». Al retirar el permiso se borran las cookies `_ga`.
- Eventos: `generate_lead` (clic a WhatsApp; parámetros `ubicacion`, `item_id`, `item_name`, `item_category`), `view_item` (ficha), `view_item_list` (categoría), `search`, `share`.
- En GA4: Administrar → Eventos → marcar `generate_lead` como **evento clave** para ver las cotizaciones como conversiones.

## Buscadores

- URL canónica, Open Graph y `twitter:card` en las páginas públicas.
- **Ficha abierta**: `metaProducto()` pone título, descripción, canónica y Open Graph del producto; al cerrar se restauran. `productos.html` no trae la canónica escrita y `app.js` la agrega, porque Google pide no cambiar una canónica que ya viene en el HTML.
- **Vista previa en WhatsApp**: WhatsApp no ejecuta JavaScript, así que un enlace de producto muestra la vista previa del catálogo. Para tener una por producto habría que generar una página estática por producto en cada cambio de precio.
- Datos estructurados: `Organization` en el inicio y `Product` (con precio, marca, referencia y disponibilidad) que se agrega al abrir una ficha.
- **Google Search Console**: Agregar propiedad → «Prefijo de URL» con la dirección del sitio → verificación «Etiqueta HTML»: pegar la etiqueta `<meta name="google-site-verification" …>` en `parciales/cabeza.html`, ejecutar `sincronizar.py`, publicar y pulsar «Verificar». Luego enviar `sitemap.xml` en «Sitemaps». Con dominio propio es mejor la verificación por DNS.

## Publicación

GitHub Pages desde `master`, carpeta raíz. Cada `git push` publica en 1–2 minutos.

### Conectar un dominio propio
1. `python3 herramientas/cambiar-dominio.py https://www.dominio.com/` — cambia la dirección en canonical, Open Graph, datos estructurados, sitemap, robots, QR, tarjeta y portada del manual, y pone `<base href="/">` en `404.html`.
2. En el repositorio: **Settings → Pages → Custom domain** y luego **Enforce HTTPS**.
3. DNS: `www` → CNAME a `ndresth.github.io`; dominio raíz → registros A que indique GitHub.
4. Firebase → Authentication → Dominios autorizados: agregar el dominio.
5. Imprimir de nuevo la tarjeta (`herramientas/tarjeta-qr.html` → PDF), regenerar el manual (`python3 herramientas/manual-pdf.py`) y publicar (`git push`).

## Tareas comunes

| Tarea | Dónde |
|---|---|
| Cambiar el número de WhatsApp | `js/catalogo.js` (`whatsapp` con 57 adelante y `whatsappVisible`); texto visible en `parciales/cabecera.html` y `parciales/pie.html` (luego `sincronizar.py`); `index.html` (diapositiva, preguntas y contacto tienen el número de respaldo), páginas legales, datos estructurados del inicio, `herramientas/tarjeta-qr.html` e `img/og-imagen.jpg`. |
| Datos de la empresa (NIT, horario, redes, razón social) | `js/catalogo.js` → `empresa`. Se muestran solos cuando tienen valor. |
| Servicios de ingeniería concretos | `js/catalogo.js` → `servicios: ['Diseños eléctricos', …]`. |
| Aviso de precios / IVA | `js/catalogo.js` → `empresa.avisoPrecio` (aparece en catálogo, ficha, términos y preguntas frecuentes) y `empresa.ivaIncluido` (datos estructurados). Desde el 26 dic 2026 dice «con IVA incluido». |
| Fichas técnicas, documentos, nombres populares y sitemap | `python3 -I herramientas/importar-fichas.py <carpeta de tienda-mya>` (lee `fichas.js`, `textos.js` y `sinonimos.js` como datos, sin ejecutarlos). Quita las filas de certificados vencidos. La ficha se busca por la **referencia**: si en el panel se cambia la referencia, la ficha deja de mostrarse; si se reutiliza una referencia para otro producto, mostraría la ficha del anterior. |
| Opciones de la ficha (calibre, color…) | Se calculan solas a partir de los nombres (`variante()` y `ATRIBUTOS` en `app.js`): productos con el mismo nombre salvo calibre, color, potencia, capacidad, tensión, corriente o medida forman una familia. |
| Volver a importar la lista de la tienda anterior | `python3 herramientas/importar-tienda.py <carpeta de tienda-mya>`. Solo cambia el catálogo inicial: lo que ya esté guardado en Firestore no se toca. Antes de publicar, revisar las fotos nuevas y agregar a `EXCLUIR_FOTOS` las que traigan marcas de agua, logos de otras tiendas u otra marca. El importador no borra fotos viejas sin uso: podrían estar en el catálogo guardado en Firestore. Ver `docs/CATALOGO-PRECIOS.md`. |
| Productos, categorías, destacados | En el panel (no en código). |
| Tarjetas fijas del inicio (Cables, Luminarias…) | `index.html`, sección «Líneas destacadas». |
| Logos de marcas | `img/marcas/*.png` y la lista `marcasLogos` de `js/catalogo.js`. |
| Colores | Variables de `:root` en `css/styles.css`. |
| Volver al catálogo inicial (lista del 20 dic 2026) | Borrar el documento `catalogo/principal` en Firestore. **Se pierden los cambios hechos en el panel**: descargue antes un respaldo. |

## Pruebas

```bash
npm install                 # instala playwright y axe-core (solo para pruebas)
npx playwright install chromium
node tests/servidor.js &    # imita GitHub Pages en http://localhost:8766/mya-electricos-web/
node tests/e2e.js           # 92 comprobaciones: sitio, buscador, ficha técnica, opciones, PQR, panel, Excel, respaldo, conflicto, migración, Firebase real
node tests/accesibilidad.js # axe-core, WCAG 2.2 AA, escritorio y celular
```

Resultados del 20 dic 2026 (catálogo de 1.531 productos): 73/73 pruebas correctas; axe sin problemas en las 6 páginas (escritorio y celular); Lighthouse (celular, con gzip como GitHub Pages) inicio 98–99/100/100/100 y productos 99/100/100/100 (rendimiento, accesibilidad, buenas prácticas, SEO), CLS 0.

Revisión de fotos del 26 dic 2026 (sitio publicado, escritorio y celular): las 1.066 direcciones de fotos y miniaturas responden 200; de las 1.531 tarjetas, 1.269 muestran su foto, 262 «Foto no disponible» y 0 quedan rotas. 76/76 pruebas correctas.

Actualización del 26 dic 2026 (versión del 25-dic de la tienda anterior, en el servidor local que imita GitHub Pages): 76/76 pruebas correctas; axe sin problemas en las 12 revisiones; recorrido completo del catálogo en escritorio y celular: 1.531 tarjetas, 1.517 fotos cargadas, 14 «Foto no disponible», 0 rotas y 0 errores.

IVA, NIT y ficha técnica, 26 dic 2026 (servidor local que imita GitHub Pages): 92/92 pruebas correctas; axe sin problemas en las 16 revisiones (8 páginas × escritorio y celular, con los desplegables de la ficha abiertos); Lighthouse celular: inicio 99/100/100/100, catálogo 99/100/100/100, ficha de producto 90–91/100/100/100 con CLS 0 (antes 78 y CLS 0,27). Comparación con la tienda anterior en las mismas condiciones: su inicio 68 (7,7 MB) y su ficha 73 (3,5 MB), contra 369 KB y 380 KB aquí.

Rediseño y correo, 26 dic 2026 (servidor local que imita GitHub Pages): 92/92 pruebas correctas; axe sin problemas en las 16 revisiones; Lighthouse celular: inicio 98/100/100/100 (541 KB), catálogo 100/100/100/100, ficha de producto 91–92/100/100/100, términos 100/100/100/100, todas con CLS 0. Con la fuente demorada 2,5 s: CLS 0 en el inicio y 0,0004 en la ficha (antes del ajuste de los respaldos, 0,018 y 0,063).

Detalles de rendimiento que no conviene deshacer:

- **`.resultados:not(.listo)`** (styles.css): el catálogo reserva el alto y oculta sus controles hasta que `app.js` lo pinta. Sin eso, el navegador a veces pinta el HTML vacío y luego todo salta (CLS 0,21).
- **`.snap .pista`**: el ajuste por tarjetas de los carruseles (`scroll-snap`) se activa después del evento `load`. Si está desde el inicio, Chrome a veces deja de medir el LCP y Lighthouse marca «NO_LCP» (rendimiento 0).
- **Respaldos de la fuente** (ver «Fuente»): si se quitan las caras negritas, el cambio de fuente vuelve a mover la página.
- **`#cat-lista:empty`**: la lista de categorías no tiene relleno mientras está vacía; en celular `app.js` la oculta al cargar y, con relleno, el catálogo subía 16 px.
- **Alto reservado antes de `app.js`**: `#circulos` reserva el alto de la fila ya llena (162 px; 150 px en celular) y los botones con ícono de WhatsApp reservan el lugar del ícono (`.btn.ico-wa:not(:has(svg))::before`, igual en `.llamar`), que `app.js` agrega al cargar. Así la cabecera y el banner miden lo mismo con y sin JavaScript.
- **Ficha sin saltos**: la foto de la ficha tiene alto fijo (`.ficha-img img`, 380 px; 240 px en celular) y la ficha técnica y los relacionados aparecen juntos cuando llega `fichas/<ref>.json`. Los nombres populares y las familias de opciones se calculan la primera vez que se busca o se abre una ficha (`prepararApodos()`, `familias()`), no al cargar cada página.

Productos sin foto (`SIN_FOTO` en app.js y admin.js): recuadro con una cámara y «Foto no disponible» (en el panel, solo la cámara). No volver a un ícono genérico de «imagen»: los visitantes lo confunden con una foto que no cargó. En el orden del catálogo, `resultados()` pone dentro de cada subcategoría primero los productos con foto; los órdenes por nombre y por precio no se tocan.

## Limitaciones conocidas

- El catálogo se genera con JavaScript; Google lo indexa, pero más lento que HTML estático.
- La vista previa al compartir en WhatsApp es la misma para todo el sitio (las fichas no se generan en un servidor). Google sí ve título y descripción por producto.
- Una sola cuenta de administración, sin doble factor (no disponible en el plan gratuito).
- Sin respaldo automático: se descarga desde el panel.
- Las páginas legales son una base razonable, no asesoría legal.
