# Ruta de trabajo: noviembre 2026 – enero 2027

Plan para dejar completo el sitio de **M&A Eléctricos e Ingeniería S.A.S.**
Fecha de lanzamiento oficial y entrega: **viernes 29 de enero de 2027**.

- Responsable de desarrollo: Yamith Lobo.
- Responsable por parte de la empresa: _(por definir: una sola persona que entregue información y apruebe)._
- Este archivo es la fuente de verdad del plan: se marca `[x]` lo que se termina.

## 1. Estado al 20 de diciembre de 2026

**El desarrollo de las semanas S1 a S9 está terminado** (se adelantó todo el trabajo técnico). Lo que falta para lanzar depende de información y decisiones de la empresa (sección 3).

| Área | Estado |
|---|---|
| Sitio público (inicio, catálogo, ficha, legal, 404) | ✅ Listo |
| Panel (productos, categorías, destacados, Excel, respaldo, fotos en lote) | ✅ Listo |
| Vista previa al compartir, iconos, sitemap, robots, datos estructurados | ✅ Listo |
| Analítica con consentimiento | ✅ Lista (falta marcar el evento clave en GA4) |
| Accesibilidad (WCAG 2.2 AA, axe) y rendimiento (Lighthouse 98–99) | ✅ Verificado |
| Pruebas automáticas (76 comprobaciones) | ✅ En `tests/` |
| Precios cargados | ✅ **1.531 productos con precio** (lista de la tienda anterior). Falta guardarlos en línea desde el panel (un botón) y confirmar el IVA |
| Fotos | 🟡 396 productos con foto del producto o la marca, 873 con foto genérica de referencia, 262 sin foto |
| Datos de la empresa (NIT, horario, redes, servicios) | ❌ No entregados |
| Dominio propio | ❌ Sin decidir |

## 2. Lo que se hizo, semana por semana

### S0 · 26–27 nov · Diagnóstico y plan
- [x] Auditoría, plan, manual, documentación técnica y checklist.
- [ ] Enviar a la empresa `docs/INSUMOS-CLIENTE.md` y acordar quién es su responsable. _(pendiente de confirmar)_

### S1 · Base técnica y difusión _(11 dic)_
- [x] Vista previa 1200×630 al compartir, metadatos Open Graph, URL canónica.
- [x] Favicon, `apple-touch-icon`, manifiesto, `robots.txt`, `sitemap.xml`, página 404.
- [x] Panel: descargar y restaurar respaldo, «¿Olvidó su contraseña?».

### S2 · Ficha de producto _(11 dic)_
- [x] Marca, referencia, unidad de venta y descripción; ficha con enlace propio (`?p=`), copiar o compartir.
- [x] Precio con unidad y aviso de IVA configurable; WhatsApp con marca, referencia, precio y enlace.

### S3 · Carga masiva y categorías _(20 dic)_
- [x] Descargar y subir Excel con vista previa, validación por fila y alerta de cambios de precio grandes.
- [x] Categorías y subcategorías editables: renombrar, ordenar, ocultar, mover productos, crear y eliminar.

### S4 · Contenido y legal _(20 dic)_
- [x] Servicios de ingeniería, preguntas frecuentes, «Cotice en tres pasos».
- [x] Política de tratamiento de datos y términos; casilla de aceptación en el formulario.
- [x] Pie con horario, redes y NIT que aparecen solos cuando se configuran.

### S5 · Rendimiento y fotos _(20 dic)_
- [x] Fotos subidas con miniatura, carga diferida y caché en el navegador (≤ 25 lecturas por visita).
- [x] Catálogo por páginas de 24 con «Ver más»; fotos en WebP (−39 %); fuente servida desde el sitio.

### S6 · Fotos e inicio editable _(20 dic)_
- [x] Recorte automático del fondo, cuadrado de 800 px y miniatura; subida de varias fotos con producto sugerido.
- [x] Destacados del inicio editables desde el panel, con foto y precio reales.

### S7 · Medición y buscadores _(20 dic)_
- [x] Google Analytics 4 solo con permiso de cookies; eventos de clic a WhatsApp, ficha, categoría, búsqueda y compartir.
- [x] Datos estructurados de empresa y producto; guía de Search Console en `TECNICO.md`.

### S8 · Pruebas _(20 dic)_
- [x] Pruebas automáticas del sitio y del panel; accesibilidad WCAG 2.2 AA sin problemas; Lighthouse ≥ 97.

### S9 · Material de lanzamiento _(20 dic)_
- [x] QR del sitio y tarjeta imprimible de 10 × 15 cm (`docs/material/`).
- [x] Plantilla de accesos, textos de anuncio, plan de mantenimiento, manual en PDF.
- [x] Script para conectar el dominio propio (`herramientas/cambiar-dominio.py`).

### S10 · Catálogo con precios _(20 dic)_
- [x] 1.531 artículos con precio, 11 categorías, 63 subcategorías, marcas, referencias y unidad, importados de la tienda anterior (`herramientas/importar-tienda.py`, detalle en `docs/CATALOGO-PRECIOS.md`).
- [x] 533 fotos copiadas con miniaturas; 3 excluidas por marca de agua o logo de otra tienda.
- [x] Aviso «Precios de lista … sujetos a confirmación al cotizar» mientras se confirma el IVA.
- [x] Panel: aviso y botón para guardar el catálogo completo en línea; filtros «Sin foto» y «Con foto genérica».
- [x] Rendimiento: copia del catálogo reutilizada 5 min (1 lectura por visita), sin saltos de diseño en el catálogo (CLS 0) y LCP medible en el inicio.

## 3. Lo que falta para lanzar

| # | Pendiente | Quién | Fecha sugerida |
|---|---|---|---|
| 1 | Nombrar a la persona responsable de la empresa | Empresa | 23 dic |
| 2 | **Guardar el catálogo con precios en línea**: entrar al panel y pulsar «Guardar catálogo en línea» (una vez) | Quien tenga la cuenta del panel | 23 dic |
| 3 | Confirmar con el contador si la lista L1 incluye IVA (y cambiar el aviso de precios) | Empresa | 8 ene |
| 4 | Revisar los datos señalados en `docs/CATALOGO-PRECIOS.md`: 66 cables sin unidad, 12 artículos en otra categoría, marcas mal escritas, un precio de transformador | Empresa | 8 ene |
| 5 | Fotos de los productos principales (mínimo 40), empezando por los 262 sin foto y las 9 fotos de referencia con otra marca | Empresa | 15 ene |
| 6 | NIT, razón social exacta, domicilio, horario, redes sociales | Empresa | 8 ene |
| 7 | Lista de servicios de ingeniería que ofrecen | Empresa | 8 ene |
| 8 | Decidir y comprar el dominio a nombre de la empresa | Empresa | 8 ene |
| 9 | Revisión legal de la política de datos y los términos | Empresa (abogado) | 22 ene |
| 10 | Conectar dominio, Search Console y evento clave de GA4 | Desarrollo | cuando haya dominio |
| 11 | Capacitación de 1 hora en el panel | Ambos | semana del 18 ene |
| 12 | Imprimir la tarjeta QR (después de guardar el catálogo en línea) | Empresa | 29 ene |

## 4. Calendario restante

| Semana | Fechas | Qué pasa |
|---|---|---|
| S4′ | 21–24 dic | Envío de insumos pendientes y del Excel de precios a la empresa. Festivo: vie 25. |
| S5′ | 28–31 dic | Temporada baja: la empresa avanza con precios. Festivo: vie 1 ene. |
| S6′ | 4–8 ene | Cierre de precios, nombres, datos de la empresa y dominio. |
| S7′ | 12–15 ene | Fotos (subida en lote) y conexión del dominio. Festivo: lun 11. |
| S8′ | 18–22 ene | Capacitación, revisión de textos y revisión legal. |
| S9′ | 25–29 ene | Checklist de `LANZAMIENTO.md`, entrega de accesos, tarjeta QR y anuncio. |

## 5. Riesgos

| Riesgo | Señal | Plan |
|---|---|---|
| Precios desactualizados | El proveedor cambia la lista | Excel del panel: descargar, cambiar precios y subir (muestra los cambios antes de guardar). |
| IVA sin confirmar | Sin respuesta del contador el 8 ene | Se lanza con «sujetos a confirmación al cotizar»; el valor final se confirma por WhatsApp. |
| No llegan fotos | Nada el 15 ene | Se lanza con las actuales (396 de producto o marca, 873 de referencia); los filtros «Sin foto» y «Con foto genérica» muestran cuáles faltan. |
| Fotos de internet con derechos de terceros | Reclamo de un banco de imágenes o una marca | Se quitaron las 3 con marca de agua o logo de tienda; reemplazar las genéricas por fotos propias con el tiempo. |
| Salida de red de Firestore (10 GiB al mes) | Firebase → Firestore → Uso cerca del límite | Subir el tiempo de la copia del navegador (`maxEdad`) o publicar el catálogo como archivo estático. |
| Datos de la empresa incompletos | Faltan el 8 ene | El sitio ya oculta lo que no está configurado; no se inventan datos. |
| Sin dominio | Sin compra el 8 ene | Se lanza en `ndresth.github.io/mya-electricos-web`; el dominio se conecta después con un comando. |
| Varias personas editando a la vez | Aviso de «catálogo modificado» | El panel bloquea el guardado y pide recargar; acordar una sola persona para cambios grandes. |
| Cuenta admin compartida | Personal que sale de la empresa | Cambiar la contraseña con «¿Olvidó su contraseña?». |

## 6. Después del lanzamiento

Ver `docs/MANTENIMIENTO.md`: rutina mensual, respaldos, cuotas de Firebase y mejoras propuestas.
