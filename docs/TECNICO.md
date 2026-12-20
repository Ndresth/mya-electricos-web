# Documentación técnica

Sitio estático (HTML, CSS y JavaScript sin compilación) con catálogo editable sobre Firebase.
No hay carrito ni pagos: toda venta termina en WhatsApp.

## Arquitectura

```
Visitante ──► GitHub Pages (HTML, CSS, JS, fotos del brochure, fuente)
                 │
                 ├─ Todas las páginas ──lee 1 vez──► Firestore  catalogo/principal (productos, categorías, destacados)
                 │                       (solo las visibles) ──► Firestore  fotos/<id>_m, fotos/<id>  (fotos subidas)
                 ├─ Con permiso de cookies ──► Google Analytics 4
                 └─ admin.html ──inicia sesión──► Firebase Auth ──escribe (transacción)──► Firestore
Botones «Cotizar» ──► wa.me/573018704924 con nombre, marca, referencia, precio y enlace del producto
```

- **Sin conexión con Firebase** el sitio usa la última copia guardada en el navegador o, si no hay, los productos del brochure de `js/catalogo.js` (sin precios) y avisa al visitante.
- En la primera visita (sin copia guardada) el catálogo muestra un esqueleto de carga hasta 6 s, para no mostrar «Precio por cotización» y luego cambiarlo.
- El SDK de Firebase 10.14.1 se carga desde `www.gstatic.com` como módulos ES; no hay `npm` ni compilación para el sitio.

## Archivos

| Archivo | Contenido |
|---|---|
| `index.html` | Inicio: categorías, carrusel, «Cotice en tres pasos», tarjetas, destacados, líneas, marcas, servicios, nosotros, proveedores, preguntas frecuentes, contacto. |
| `productos.html` | Catálogo: categorías, búsqueda, filtros, orden, «Ver más» y ficha del producto. Rutas: `#linea`, `#linea/<n.º subcategoría>`, `?q=búsqueda`, `?p=<id>` (ficha). |
| `privacidad.html`, `terminos.html` | Política de tratamiento de datos (Ley 1581 de 2012) y términos. **Borradores para revisar con un abogado.** |
| `404.html` | Página de error con `<base href="/mya-electricos-web/">` para cargar bien en rutas anidadas. |
| `admin.html` | Panel (`noindex`). |
| `parciales/` | Cabecera, pie y etiquetas comunes de `<head>`. **Se editan aquí** y se copian con `python3 herramientas/sincronizar.py`. |
| `js/catalogo.js` | Configuración de la empresa (WhatsApp, aviso de precios, NIT, horario, redes…), servicios y datos iniciales del brochure. |
| `js/firebase-config.js` | Configuración web de Firebase (`myaelectricos`) y el ID de Google Analytics (`MYA_GA4`). Con `MYA_FIREBASE = null` todo pasa a modo demostración. |
| `js/datos.js` | Capa de datos: lectura, guardado por partes con control de versión, fotos con caché (IndexedDB), respaldo, sesión. |
| `js/app.js` | Sitio público: menús, carruseles, buscador con sugerencias, catálogo, ficha, eventos de analítica. |
| `js/analitica.js` | Aviso de cookies y Google Analytics 4 (solo con permiso). |
| `js/admin.js`, `js/fotos.js`, `js/excel.js` | Panel, preparación de fotos y Excel. |
| `js/vendor/exceljs.min.js` | ExcelJS 4.4.0 (MIT). Solo se descarga cuando se usan los botones de Excel. |
| `css/styles.css`, `css/admin.css` | Estilos. Colores en `:root` (`--navy`, `--azul`, `--azul-osc`, `--cian`, `--wa`). |
| `fuentes/open-sans-latin.woff2` | Open Sans variable (licencia OFL), servida desde el propio sitio. |
| `img/prod/*.webp` | 175 fotos del brochure. `img/logo.webp` y `img/logo-blanco.webp` para el sitio; `img/logo.png` para Open Graph y datos estructurados. |
| `img/og-imagen.jpg`, `img/iconos/`, `manifest.webmanifest`, `favicon.svg`, `img/marca.svg` | Vista previa al compartir, iconos y manifiesto. |
| `robots.txt`, `sitemap.xml` | Buscadores. `robots.txt` solo surte efecto en la raíz de un dominio propio. |
| `herramientas/` | `sincronizar.py` (cabecera y pie), `cambiar-dominio.py`, `qr.py`, `tarjeta-qr.html`, `manual-pdf.py` (genera `docs/Manual-panel-MA.pdf` desde `MANUAL-ADMIN.md`; requiere `pip install markdown` y Chrome). |
| `tests/` | Pruebas de extremo a extremo y de accesibilidad. |
| `docs/` | Documentación, manual, material de lanzamiento (`docs/material/`). |
| `netlify.toml` | Sin uso en GitHub Pages; se deja por si se publica en Netlify. |

## Cabecera y pie compartidos

Las páginas públicas tienen zonas marcadas:

```html
<!-- parcial:cabeza -->   …   <!-- /parcial:cabeza -->
<!-- parcial:cabecera --> …   <!-- /parcial:cabecera -->
<!-- parcial:pie -->      …   <!-- /parcial:pie -->
```

Para cambiar el menú, el pie o los scripts: editar `parciales/*.html` y ejecutar `python3 herramientas/sincronizar.py`. El script marca la página actual en el menú y en `index.html` deja los enlaces internos como `#contacto` (sin recargar).

## Modelo de datos

Documento `catalogo/principal`:

```js
{
  actualizado: 1766253000000,            // milisegundos del último guardado; sirve como versión
  productos: [{
    id: "p133",                          // "p" + código de foto del brochure, o "n…" si se creó en el panel o por Excel
    nombre: "Breaker de riel", linea: "breakers", grupo: "Breakers",
    foto: "133",                         // código de img/prod/, "fs:<id>" si es una foto subida, o "" sin foto
    precio: 10250,                       // entero en pesos con IVA, o null = «Precio por cotización»
    agotado: false, oculto: false,
    marca: "", referencia: "", unidad: "", descripcion: ""
  }],
  lineas: [{                             // opcional: si no existe se usan las de js/catalogo.js
    id: "breakers",                      // fijo: se usa en las direcciones (#breakers)
    nombre: "Breakers", resumen: "…", portada: "133", oculta: false,
    grupos: [{ nombre: "Breakers", marcas: ["Siemens"], items: ["Breaker atornillable…"], oculta: false }]
  }],
  destacados: ["p146", "p059"]           // opcional: carrusel del inicio
}
```

- Los productos se relacionan con su subcategoría por **nombre** (`linea` + `grupo`). El panel actualiza los productos al renombrar una subcategoría; un producto cuya subcategoría no existe no se muestra (el panel lo marca como «Sin categoría válida»).
- Fotos subidas: `fotos/<id>` = `{ data: "data:image/jpeg;base64,…" }` (800 px) y `fotos/<id>_m` (320 px). Una foto puede estar en uso por varios productos (Duplicar): se borra solo cuando ya nadie la usa.

### Lo que se guarda en el navegador

| Dónde | Clave | Contenido |
|---|---|---|
| localStorage | `mya-cache-v2` | Copia del catálogo (la clave anterior `mya-cache-catalogo` se migra sola). |
| localStorage | `mya-demo-v2`, `mya-demo-foto-<id>` | Solo en modo demostración. |
| localStorage | `mya-cookies`, `mya-vista` | Respuesta al aviso de cookies y vista del catálogo. |
| IndexedDB | `mya-fotos` | Fotos subidas ya descargadas (no cambian: una foto nueva tiene otro id). |
| sessionStorage | `mya-pestana` | Última pestaña del panel. |

## Guardado y conflictos

`MYA.datos.guardar({ productos?, lineas?, destacados? })` hace una transacción: lee `actualizado` en el servidor y, si no coincide con la versión que cargó el panel, no guarda y devuelve `code: 'conflicto'`. El panel bloquea los guardados y pide recargar. Así dos equipos no se borran cambios entre sí.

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
| Lecturas | 50.000 | 1 por página vista + 1 por cada foto subida que el visitante ve por primera vez (luego queda en su navegador). |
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
| Aviso de precios / IVA | `js/catalogo.js` → `empresa.avisoPrecio` (aparece en catálogo, ficha, términos y preguntas frecuentes). |
| Productos, categorías, destacados | En el panel (no en código). |
| Tarjetas fijas del inicio (Cables, Luminarias…) | `index.html`, sección «Líneas destacadas». |
| Logos de marcas | `img/marcas/*.png` y la lista `marcasLogos` de `js/catalogo.js`. |
| Colores | Variables de `:root` en `css/styles.css`. |
| Volver al catálogo del brochure | Borrar el documento `catalogo/principal` en Firestore. **Se pierden precios y cambios**: descargue antes un respaldo. |

## Pruebas

```bash
npm install                 # instala playwright y axe-core (solo para pruebas)
npx playwright install chromium
node tests/servidor.js &    # imita GitHub Pages en http://localhost:8766/mya-electricos-web/
node tests/e2e.js           # 55 comprobaciones: sitio, panel, Excel, respaldo, conflicto, migración, Firebase real
node tests/accesibilidad.js # axe-core, WCAG 2.2 AA, escritorio y celular
```

Resultados del 20 dic 2026: 55/55 pruebas correctas; axe sin problemas en las 6 páginas; Lighthouse (celular) inicio 97/100/100/100 y productos 98/100/100/100 (rendimiento, accesibilidad, buenas prácticas, SEO).

## Limitaciones conocidas

- El catálogo se genera con JavaScript; Google lo indexa, pero más lento que HTML estático.
- La vista previa al compartir es la misma para todo el sitio (las fichas no se generan en un servidor).
- Una sola cuenta de administración, sin doble factor (no disponible en el plan gratuito).
- Sin respaldo automático: se descarga desde el panel.
- Las páginas legales son una base razonable, no asesoría legal.
