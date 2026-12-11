# Ruta de trabajo: noviembre 2026 – enero 2027

Plan semanal para dejar completo el sitio de **M&A Eléctricos e Ingeniería S.A.S.**
Fecha de corte del plan: **viernes 29 de enero de 2027** (lanzamiento oficial y entrega).

- Responsable de desarrollo: Yamith Lobo.
- Responsable por parte de la empresa: _(por definir: una sola persona que entregue información y apruebe)._
- Este archivo es la fuente de verdad del plan: se marca `[x]` lo que se termina y se ajustan fechas aquí.

## 1. Estado actual (26 nov 2026)

| Área | Estado | Comentario |
|---|---|---|
| Inicio (`index.html`) | Listo | Carruseles, líneas, marcas, nosotros, contacto por WhatsApp. |
| Catálogo (`productos.html`) | Listo | 13 categorías, 175 productos, búsqueda, orden, vista lista/cuadrícula. |
| Panel admin (`admin.html`) | Listo | Precio, agotado, oculto, crear, editar, eliminar, foto. Conectado a Firebase. |
| Precios cargados | **0 de 175** | Sin cambios desde el 10 nov. Es el mayor bloqueo del proyecto. |
| Fotos de producto | Baja calidad | Tomadas del brochure: ancho mediano **122 px** (mínimo 61 px). |
| Logo | Listo | Versión en alta resolución (falta vectorial). |
| Publicación | GitHub Pages | `ndresth.github.io/mya-electricos-web`, sin dominio propio. |
| Difusión | Falta | Sin imagen al compartir por WhatsApp, sin `robots.txt`, `sitemap.xml`, página 404 ni datos estructurados. |
| Legal | Falta | Sin política de tratamiento de datos ni términos (precios, IVA, imágenes de referencia). |
| Medición | Falta | Sin analítica: no se sabe cuántas visitas ni cuántos clics a WhatsApp. |
| Contenido | Incompleto | Falta sección de **servicios de ingeniería** (la empresa los ofrece), horario, redes, formas de pago y envíos. |

## 2. Qué le falta al sitio para estar completo

Prioridad: **A** = necesario para lanzar, **B** = muy recomendable, **C** = mejora.

| # | Mejora | Prioridad | Por qué | Semana |
|---|---|---|---|---|
| 1 | ✅ Imagen y textos al compartir el enlace (Open Graph) | A | Casi todo el tráfico llegará por WhatsApp; hoy el enlace se comparte sin vista previa. | S1 |
| 2 | ✅ `robots.txt`, `sitemap.xml`, URL canónica, página 404, favicon para celular | A | Base técnica para Google y para enlaces rotos. | S1 |
| 3 | ✅ Respaldo descargable del catálogo y "¿Olvidó su contraseña?" en el panel | A | Hoy no hay forma de recuperar datos borrados por error ni la clave. | S1 |
| 4 | ✅ Ficha de producto con marca, referencia, unidad de venta y descripción | A | "Cable #12" sin unidad (metro/rollo) y sin marca genera cotizaciones confusas. | S2 |
| 5 | ✅ Enlace propio por producto (para compartir) | B | El vendedor puede mandar el link exacto de un producto por WhatsApp. | S2 |
| 6 | Carga y descarga de precios en Excel | A | Cargar 175 precios uno a uno no ha funcionado (0 cargados). Con Excel se hace en una sentada. | S3 |
| 7 | Editar categorías y subcategorías desde el panel | B | Hoy solo se cambian tocando código. | S3 |
| 8 | Sección de servicios de ingeniería | A | Es la mitad del nombre de la empresa y no tiene presencia en el sitio. | S4 |
| 9 | Preguntas frecuentes: pagos, envíos, tiempos, facturación electrónica, mayoristas | B | Reduce preguntas repetidas por WhatsApp. | S4 |
| 10 | Horario, redes sociales y NIT en el pie | B | Da confianza; Inter Eléctricas lo muestra. | S4 |
| 11 | Política de tratamiento de datos (Ley 1581 de 2012) y términos | A | El formulario recoge nombre y ciudad; los precios necesitan condiciones claras. | S4 |
| 12 | ✅ Aviso "Precios con IVA incluido" (pendiente confirmación del contador) | A | El Estatuto del Consumidor (Ley 1480 de 2011) pide informar el precio total con impuestos. Confirmar con el contador de la empresa. | S2 |
| 13 | Imágenes en WebP y catálogo por páginas ("Ver más") | B | 175 productos en una sola página pesan en celulares de gama baja. | S5 |
| 14 | Cambiar dónde se guardan las fotos subidas | A | Hoy cada foto subida es 1 lectura de Firestore por visita; con todas las fotos nuevas el plan gratuito (50.000 lecturas/día) alcanzaría para unas 280 visitas diarias al catálogo completo. | S5 |
| 15 | Fotos reales de producto | A | Las actuales no sirven para vender a precio publicado. | S6 |
| 16 | Destacados y banners del inicio editables desde el panel | C | Hoy están fijos en código. | S6 |
| 17 | Google Analytics 4 con conteo de clics a WhatsApp | B | Saber qué productos generan cotizaciones. | S7 |
| 18 | Google Search Console y datos estructurados (empresa y productos) | B | Aparecer en búsquedas como "breaker de riel precio". | S7 |
| 19 | Dominio propio con HTTPS | A | `ndresth.github.io` no transmite confianza a clientes de la empresa. | S1 decisión / S7–S9 instalación |
| 20 | Pruebas en celulares reales y puntaje Lighthouse ≥ 90 | A | Calidad mínima antes de anunciar. | S8 |
| 21 | Capacitación del cliente y documento de accesos | A | La empresa debe poder operar sola. | S8–S9 |
| 22 | QR impreso del sitio para mostrador y brochure | C | Se puede generar con el proyecto LinkToQR. | S9 |

## 3. Calendario semana a semana

Festivos en Colombia dentro del plan: **martes 8 dic**, **viernes 25 dic**, **viernes 1 ene**, **lunes 11 ene**.
Horas = estimado de desarrollo; no incluye esperas por información del cliente.

### S0 · 26–27 nov · Diagnóstico y plan (≈ 4 h)
- [x] Auditoría del sitio y del catálogo en Firebase.
- [x] Este plan, manual del panel, documentación técnica, checklist de lanzamiento.
- [ ] Enviar a la empresa `docs/INSUMOS-CLIENTE.md` y acordar quién es su responsable.

**Listo cuando:** la empresa recibe la lista de insumos con fechas.

### S1 · 30 nov – 4 dic · Base técnica y difusión (≈ 8 h)
- [x] Imagen de vista previa 1200×630 y metadatos Open Graph en todas las páginas. _(11 dic)_
- [x] Favicon PNG, `apple-touch-icon`, `manifest.webmanifest`. _(11 dic)_
- [x] `robots.txt` (bloquea `admin.html`), `sitemap.xml`, URL canónica. _(11 dic)_
- [x] Página `404.html` con buscador y botón de WhatsApp. _(11 dic)_
- [x] Panel: "Descargar respaldo", "Restaurar respaldo" y "¿Olvidó su contraseña?". _(11 dic)_
- [ ] Decidir dominio con la empresa (comprarlo a nombre de la empresa).

**Cliente entrega (vence 4 dic):** horario, redes, NIT, formas de pago, envíos, texto de servicios, decisión de dominio.
**Listo cuando:** al pegar el enlace en WhatsApp aparece imagen, título y descripción.

### S2 · 7–11 dic (4 días) · Ficha de producto (≈ 10 h)
- [x] Campos nuevos por producto: marca, referencia, unidad de venta (unidad, metro, rollo, caja), descripción corta. _(11 dic)_
- [x] Editor del panel con esos campos. _(11 dic)_
- [x] Ficha del producto con enlace propio (`productos.html?p=<id>`) y botón de WhatsApp que incluye el enlace. _(11 dic)_
- [x] Texto "Precios con IVA incluido" y condiciones bajo el precio. _(11 dic; falta que el contador confirme el IVA)_

**Cliente entrega (vence 11 dic):** revisión de nombres de los 175 productos (se envía una lista para marcar correcciones).
**Listo cuando:** un producto muestra marca, unidad y precio, y su enlace abre directo ese producto.

### S3 · 14–18 dic · Carga masiva y categorías (≈ 12 h)
- [ ] Panel: "Descargar Excel" con todos los productos y "Subir Excel" para actualizar precios y estados.
- [ ] Vista previa de cambios antes de guardar (qué sube, qué baja, qué es nuevo) y validación de filas con error.
- [ ] Plantilla de Excel con instrucciones.
- [ ] Panel: crear, renombrar, reordenar y ocultar categorías y subcategorías.

**Cliente entrega (vence 23 dic):** plantilla de precios llena. Meta: 100 % de productos con precio o marcados "por cotización" a propósito.
**Listo cuando:** se actualizan 175 precios en menos de 10 minutos desde un Excel.

### S4 · 21–24 dic (4 días) · Contenido y legal (≈ 8 h)
- [ ] Sección o página "Servicios de ingeniería" con botón de WhatsApp propio.
- [ ] Preguntas frecuentes.
- [ ] Horario, redes sociales y NIT en el pie; "Nosotros" ampliado.
- [ ] Política de tratamiento de datos personales y términos de uso; casilla de aceptación en el formulario.

**Listo cuando:** no queda ningún texto provisional; se usan los textos que haya entregado la empresa y lo que falte queda marcado para S8.

### S5 · 28–31 dic (4 días, temporada baja) · Rendimiento y almacenamiento de fotos (≈ 6 h)
- [ ] Decidir y montar dónde se guardan las fotos subidas (ver punto 14). Opciones: Cloudinary gratis, o Firebase plan Blaze con Storage (requiere tarjeta, costo casi nulo a este volumen).
- [ ] Fotos con carga diferida real (solo las visibles) y caché en el navegador.
- [ ] Catálogo por páginas de 24 con "Ver más".
- [ ] Imágenes del sitio en WebP.
- [ ] Semana de colchón: absorber retrasos de S1–S4.

**Listo cuando:** abrir "Todos los productos" no dispara más de 30 lecturas a Firebase.

### S6 · 4–8 ene · Fotos reales e inicio editable (≈ 10 h)
- [ ] Recibir y procesar fotos (fondo blanco, recorte cuadrado, 800 px, WebP).
- [ ] Reemplazar primero los productos más consultados y los de las tarjetas del inicio.
- [ ] Panel: elegir productos destacados del carrusel del inicio.

**Cliente entrega (vence 5 ene):** fotos de producto (mínimo los 40 principales).
**Listo cuando:** ninguna foto visible en el inicio ni en la primera página del catálogo viene del brochure.

### S7 · 12–15 ene (4 días) · Medición y buscadores (≈ 8 h)
- [ ] Google Analytics 4 con eventos: clic a WhatsApp (por producto y categoría), búsquedas, categorías abiertas.
- [ ] Aviso de cookies acorde a la política de datos.
- [ ] Google Search Console: verificación y envío del sitemap.
- [ ] Datos estructurados `Organization` y `Product` con precio.
- [ ] Dominio propio conectado (si ya está comprado): DNS, HTTPS, Firebase dominios autorizados.

**Listo cuando:** el panel de Analytics registra un clic de prueba a WhatsApp.

### S8 · 18–22 ene · Pruebas y capacitación (≈ 10 h)
- [ ] Pruebas en iPhone (Safari), Android (Chrome) y computador.
- [ ] Lighthouse ≥ 90 en rendimiento, accesibilidad, buenas prácticas y SEO.
- [ ] Revisión completa de textos con la empresa y corrección de hallazgos.
- [ ] Capacitación de 1 hora con el responsable de la empresa usando `docs/MANUAL-ADMIN.md`.

**Listo cuando:** la empresa cambia un precio, sube una foto y marca un agotado sin ayuda.

### S9 · 25–29 ene · Lanzamiento y entrega (≈ 6 h)
- [ ] Checklist completo de `docs/LANZAMIENTO.md`.
- [ ] Dominio definitivo, sitemap y URL canónica actualizados.
- [ ] Documento de accesos entregado (Firebase, GitHub, dominio, Analytics).
- [ ] QR del sitio para mostrador y brochure.
- [ ] Anuncio: estado de WhatsApp, redes, firma de correo.
- [ ] Acordar soporte y mantenimiento después del lanzamiento.

**Listo cuando:** el sitio está en el dominio de la empresa y la empresa tiene todos los accesos.

**Total estimado:** ≈ 82 horas de desarrollo en 9 semanas.

## 4. Riesgos y cómo se manejan

| Riesgo | Señal | Plan |
|---|---|---|
| La empresa no entrega precios | Sigue en 0 de 175 al 23 dic | Se lanza con "Precio por cotización" en lo que falte; el Excel de S3 baja el esfuerzo a una sentada. |
| No llegan fotos | Nada al 5 ene | Se lanza con las del brochure y se cambian después; se prioriza fotografiar los 40 principales. |
| Información de la empresa incompleta | Faltan datos al 4 dic | Se publica sin ese bloque; no se inventan datos. |
| Cuota gratuita de Firebase | Error de lectura en el catálogo | S5 saca las fotos de Firestore. |
| Festivos y fin de año | Respuestas lentas 21 dic – 11 ene | S5 es semana de colchón; nada crítico depende de esas fechas. |
| Cuenta admin compartida | Personal que sale de la empresa | Cambiar la contraseña al salir alguien; no hay doble factor en el plan gratuito. |

## 5. Después del lanzamiento (fuera de este plan)

- Revisión mensual: precios desactualizados, productos sin foto, reporte de clics a WhatsApp.
- Perfil de Google Business si la empresa decide mostrar ubicación (hoy no la muestra).
- Catálogo de WhatsApp Business sincronizado con el sitio.
