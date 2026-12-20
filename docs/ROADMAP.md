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
| Accesibilidad (WCAG 2.2 AA, axe) y rendimiento (Lighthouse ≥ 97) | ✅ Verificado |
| Pruebas automáticas (55 comprobaciones) | ✅ En `tests/` |
| Precios cargados | ❌ **0 de 175** (sin cambios desde el 10 nov) |
| Fotos reales | ❌ Todas son del brochure (ancho mediano 122 px) |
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

## 3. Lo que falta para lanzar

| # | Pendiente | Quién | Fecha sugerida |
|---|---|---|---|
| 1 | Nombrar a la persona responsable de la empresa | Empresa | 23 dic |
| 2 | **Cargar precios** (Excel del panel) o marcar «por cotización» a propósito | Empresa | 8 ene |
| 3 | Confirmar con el contador que los precios incluyen IVA | Empresa | 8 ene |
| 4 | Revisar nombres de productos y completar marca y referencia (mismo Excel) | Empresa | 8 ene |
| 5 | Fotos de los productos principales (mínimo 40) | Empresa | 15 ene |
| 6 | NIT, razón social exacta, domicilio, horario, redes sociales | Empresa | 8 ene |
| 7 | Lista de servicios de ingeniería que ofrecen | Empresa | 8 ene |
| 8 | Decidir y comprar el dominio a nombre de la empresa | Empresa | 8 ene |
| 9 | Revisión legal de la política de datos y los términos | Empresa (abogado) | 22 ene |
| 10 | Conectar dominio, Search Console y evento clave de GA4 | Desarrollo | cuando haya dominio |
| 11 | Capacitación de 1 hora en el panel | Ambos | semana del 18 ene |
| 12 | Imprimir la tarjeta QR (después de cargar precios) | Empresa | 29 ene |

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
| La empresa no carga precios | Sigue en 0 de 175 el 8 ene | Se lanza con «Precio por cotización»; el Excel permite cargarlos en una sentada después. |
| No llegan fotos | Nada el 15 ene | Se lanza con las del brochure; el filtro «Con foto del brochure» muestra cuáles faltan. |
| Datos de la empresa incompletos | Faltan el 8 ene | El sitio ya oculta lo que no está configurado; no se inventan datos. |
| Sin dominio | Sin compra el 8 ene | Se lanza en `ndresth.github.io/mya-electricos-web`; el dominio se conecta después con un comando. |
| Varias personas editando a la vez | Aviso de «catálogo modificado» | El panel bloquea el guardado y pide recargar; acordar una sola persona para cambios grandes. |
| Cuenta admin compartida | Personal que sale de la empresa | Cambiar la contraseña con «¿Olvidó su contraseña?». |

## 6. Después del lanzamiento

Ver `docs/MANTENIMIENTO.md`: rutina mensual, respaldos, cuotas de Firebase y mejoras propuestas.
