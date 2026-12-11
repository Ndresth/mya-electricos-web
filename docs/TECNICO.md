# Documentación técnica

Sitio estático (HTML, CSS y JavaScript sin compilación) con catálogo editable sobre Firebase.
No hay carrito ni pagos: toda venta termina en WhatsApp.

## Arquitectura

```
Visitante ──► GitHub Pages (HTML/CSS/JS/imágenes del brochure)
                 │
                 ├── productos.html ──lee──► Firestore  catalogo/principal  (precios, estados, productos)
                 │                                     fotos/{id}           (fotos subidas)
                 └── admin.html ──inicia sesión──► Firebase Auth ──escribe──► Firestore
Botones "WhatsApp" ──► wa.me/573018704924 con el mensaje del producto
```

- **Sin Firebase disponible**, el catálogo se muestra con la última copia guardada en el navegador o, si no hay, con los productos de `js/catalogo.js` sin precio.
- El SDK de Firebase se carga desde `www.gstatic.com/firebasejs/10.14.1/` como módulos ES; no hay `npm` ni compilación.

## Archivos

| Archivo | Contenido |
|---|---|
| `index.html` | Inicio: categorías, carruseles, tarjetas, líneas, marcas, nosotros, contacto. |
| `productos.html` | Catálogo con panel de categorías. Rutas: `#linea`, `#linea/<n.º subcategoría>`, `?q=búsqueda`. |
| `productos.html?p=<id>` | Abre la ficha de un producto (enlace para compartir). |
| `admin.html` | Panel de administración (`noindex`). |
| `404.html` | Página de error. Lleva `<base href="/mya-electricos-web/">` para cargar bien en rutas anidadas. |
| `robots.txt`, `sitemap.xml` | Buscadores. `robots.txt` solo surte efecto en la raíz de un dominio propio. |
| `manifest.webmanifest`, `img/iconos/` | Icono al agregar el sitio a la pantalla de inicio del celular. |
| `img/og-imagen.jpg` | Imagen 1200×630 que aparece al compartir el enlace por WhatsApp o redes. |
| `img/marca.svg`, `favicon.svg` | Símbolo del logo en vector (calcado del logo) y favicon. |
| `js/catalogo.js` | Datos fijos: empresa y WhatsApp, líneas y subcategorías (con marcas y referencias del brochure), productos iniciales, destacados, marcas por línea y logos. |
| `js/firebase-config.js` | Configuración web del proyecto `myaelectricos`. Si se pone en `null`, todo pasa a modo demostración (localStorage). |
| `js/datos.js` | Capa de datos: lectura/escritura en Firestore, fotos, sesión y formato de precio. |
| `js/app.js` | Inicio y catálogo público: menú, carruseles, buscador, filtros, orden, vistas, WhatsApp. |
| `js/admin.js`, `css/admin.css` | Panel. |
| `css/styles.css` | Estilos del sitio. Colores en variables de `:root` (`--navy`, `--azul`, `--cian`). |
| `img/prod/` | 175 fotos extraídas del brochure, nombradas por código (`016.jpg`). |
| `img/marcas/` | Logos de marcas y collage de marcas aliadas. |
| `img/logo.png`, `img/logo-blanco.png` | Logo en color (fondo transparente) y en blanco (pie y panel), 640×166. |
| `netlify.toml` | Sin uso en GitHub Pages; se deja por si se publica en Netlify. |

## Modelo de datos

Documento `catalogo/principal`:

```js
{
  actualizado: 1731283113132,          // milisegundos
  productos: [{
    id: "p133",                        // "p" + código de foto del brochure, o "n…" si se creó en el panel
    nombre: "Breaker de riel",
    linea: "breakers",                 // id de la línea en js/catalogo.js
    grupo: "Breakers",                 // nombre exacto de la subcategoría
    foto: "133",                       // código de img/prod/, o "fs:<id>" si es una foto subida
    precio: 10250,                     // entero en pesos, o null = "Precio por cotización"
    agotado: false,
    oculto: false,
    marca: "Schneider Electric",       // texto libre, puede ir vacío
    referencia: "A9F74120",
    unidad: "Unidad",                  // "Metro", "Rollo x 100 m"…; el precio se muestra "por unidad"
    descripcion: "Breaker monopolar…"  // hasta 600 caracteres
  }]
}
```

Documento `fotos/<id>`: `{ data: "data:image/jpeg;base64,…" }`, foto reducida a 600 px.

Claves en el navegador: `mya-cache-catalogo` (copia del catálogo), y en modo demostración `mya-demo-catalogo` y `mya-demo-foto-<id>`.

Los campos `marca`, `referencia`, `unidad` y `descripcion` se agregaron el 11 dic 2026; los productos guardados antes los reciben vacíos al leerse (`limpiar()` en `js/datos.js`).

El aviso que acompaña los precios ("con IVA incluido…") está en `js/catalogo.js` → `empresa.avisoPrecio`.

Un producto cuya `linea|grupo` no exista en `js/catalogo.js` no se muestra. Por eso renombrar una subcategoría en código exige actualizar los productos (hasta que S3 lleve las categorías a Firestore).

## Firebase

- Proyecto: `myaelectricos`, plan gratuito Spark.
- Autenticación: correo y contraseña, una sola cuenta de administración.
- Reglas de Firestore (el correo va **en minúsculas**, como lo guarda Firebase):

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

- **Dominios autorizados** (Authentication → Configuración): `ndresth.github.io` y el dominio propio cuando exista. Sin esto el inicio de sesión falla en ese dominio.
- La `apiKey` es pública por diseño; la protección son las reglas.

### Cuotas del plan gratuito

| Recurso | Límite diario | Uso actual por visita al catálogo |
|---|---|---|
| Lecturas Firestore | 50.000 | 1 (catálogo) + 1 por cada foto subida que se muestre |
| Escrituras | 20.000 | 0 para visitantes; 1 por cambio en el panel |

Con muchas fotos subidas, abrir "Todos los productos" puede costar más de 100 lecturas. Está previsto corregirlo en S5 (ver `ROADMAP.md`).

## Publicación

GitHub Pages desde la rama `master`, carpeta raíz. Cada `git push` publica en 1–2 minutos.

### Respaldo
En el panel, **Descargar respaldo** genera `respaldo-catalogo-mya-AAAA-MM-DD.json` con todos los productos y las fotos subidas (en base64).
**Restaurar respaldo…** reemplaza el catálogo por el del archivo; antes descarga automáticamente `respaldo-antes-de-restaurar-….json` con el estado actual.

### Recuperar la contraseña
"¿Olvidó su contraseña?" usa `sendPasswordResetEmail` de Firebase en español (`auth.languageCode = 'es'`). El correo sale de `noreply@myaelectricos.firebaseapp.com` y puede llegar a spam; el texto se edita en Firebase → Authentication → Plantillas.

### Conectar un dominio propio
1. En el repositorio: **Settings → Pages → Custom domain**, escribir el dominio y guardar (crea el archivo `CNAME`).
2. En el proveedor del dominio (DNS):
   - `www` → registro **CNAME** a `ndresth.github.io`.
   - Dominio raíz → registros **A** a las IP que indique GitHub en esa pantalla.
3. Esperar la propagación y activar **Enforce HTTPS**.
4. Agregar el dominio en Firebase → Authentication → Dominios autorizados.
5. Reemplazar `https://ndresth.github.io/mya-electricos-web/` por el dominio nuevo en: `index.html` y `productos.html` (canonical, `og:url`, `og:image`), `sitemap.xml` y `robots.txt`.
6. En `404.html` cambiar `<base href="/mya-electricos-web/">` por `<base href="/">`.
7. Volver a pegar el enlace en WhatsApp para comprobar la vista previa (WhatsApp guarda la vista previa en caché por un tiempo).

## Tareas comunes

| Tarea | Dónde |
|---|---|
| Cambiar el número de WhatsApp | `js/catalogo.js` (`empresa.whatsapp` con 57 adelante, y `whatsappVisible`) y el texto visible en `index.html` (4 lugares) y `productos.html` (2 lugares). |
| Agregar o renombrar una línea o subcategoría | `js/catalogo.js` → `lineas`. Ver la nota del modelo de datos. |
| Cambiar destacados del inicio | `js/catalogo.js` → `destacados` y `marcasPorLinea`. |
| Agregar un logo de marca | Guardar PNG en `img/marcas/` y añadir el nombre en `marcasLogos`. |
| Cambiar colores | Variables de `:root` en `css/styles.css`. |
| Recuperar el catálogo original | Borrar el documento `catalogo/principal` en Firestore: el sitio vuelve a los productos del brochure sin precios. **Se pierden precios y cambios.** |

## Probar en local

```bash
python3 -m http.server 8000   # en la carpeta del proyecto
```

Abrir `http://localhost:8000`. El panel funciona con Firebase real si `localhost` está en los dominios autorizados (viene por defecto).

## Limitaciones conocidas

- Fotos subidas guardadas en Firestore (ver cuotas). Plan: S5.
- Categorías solo editables en código. Plan: S3.
- El contenido del catálogo se genera con JavaScript; Google lo indexa, pero más lento que HTML estático.
- Una sola cuenta de administración, sin doble factor (no disponible en el plan gratuito).
- Sin respaldo automático: el respaldo se descarga a mano desde el panel (recomendado cada semana).
- La vista previa al compartir es la misma para todo el sitio; un enlace de producto no muestra la foto del producto porque las páginas no se generan en el servidor.
