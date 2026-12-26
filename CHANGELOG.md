# Historial de cambios

Formato: fecha, qué cambió para el visitante o para la empresa.

## 2026-12-26 (rediseño y correo)
**Sitio**
- **Correo de la empresa** publicado (confirmado por el cliente): `electricoseingenierias@hotmail.com`, en el pie, el contacto del inicio, los términos, la política de datos y los datos estructurados. El formulario de PQR ahora también se puede enviar por correo (abre el programa de correo con el mensaje listo). Se cambia en `js/catalogo.js` (`correo`).
- **Rediseño completo**, con la misma estructura de secciones:
  - Tipografía **Manrope** (24,5 KB; Open Sans pesaba 48,2 KB) con respaldos calibrados (Arial y Roboto, uno por peso): si la fuente tarda, el texto ocupa lo mismo y nada salta al cambiar (CLS 0 aun con la fuente demorada 2,5 s).
  - Cabecera: franja con «Productos certificados RETIE», «Precios con IVA incluido» y «Precios según cantidad»; buscador con lupa; WhatsApp a la vista. En celular mide 151 px (antes 250) y el banner empieza 100 px más arriba.
  - Banner principal: tres escenas con productos reales recortados (26 fotos en `img/vitrina/`, 369 KB) y el número de productos de cada línea, tomado del catálogo.
  - Inicio: tarjetas de líneas destacadas con fotos, banners, destacados con botones «Cotizar» y «Ver», líneas con su número de productos, marcas por línea, servicios, ventajas con íconos, preguntas frecuentes y contacto con el correo.
  - Pie con invitación a enviar la lista de materiales, contacto con íconos y enlace a PQR. El botón flotante de WhatsApp muestra una burbuja y late 3 veces (no anima si el sistema pide reducir el movimiento).
  - Menú de categorías y lista del catálogo con el número de productos de cada línea y subcategoría.
  - Tarjetas del catálogo con la marca arriba; ficha con muestras de color en las opciones, enlace a todos los productos de la marca y un recuadro con IVA incluido, RETIE, garantía legal y derecho de retracto.
- Arreglos: el buscador había perdido los nombres populares (`js/apodos.js`) al sincronizar la cabecera; ahora `herramientas/sincronizar.py` lo agrega solo en inicio y productos. La página 404 ya no se desborda en celular. La lista de categorías vacía ya no empuja el catálogo al cargar.
- Política de datos vigente desde el 26 de diciembre de 2026 (agrega el correo como canal).
- 92/92 pruebas, axe sin problemas en 16 revisiones; Lighthouse celular: inicio 98, catálogo 100, ficha 91–92, términos 100, con CLS 0 en todas y 100 en accesibilidad, buenas prácticas y SEO. Peso del inicio: 541 KB (la tienda anterior, 7,7 MB).

## 2026-12-26 (IVA, NIT y ficha técnica)
**Sitio**
- Precios con **IVA incluido**: el aviso dice «Precios de lista en pesos colombianos con IVA incluido, sujetos a confirmación al cotizar» y los datos estructurados de cada producto lo indican.
- Razón social **Eléctricos e Ingeniería M&A S.A.S.** y **NIT 901.751.650-8** en el pie, los términos, la política de datos y los datos estructurados del inicio. Ambos vienen de la tienda anterior; se cambian en `js/catalogo.js`.
- **Ficha técnica** en los 1.531 productos: descripción, características (478 con datos del fabricante, 477 de ellas con la fuente citada; 1.053 con los datos tomados del nombre, y así lo dicen), usos, instalación, contenido del empaque, notas y 328 productos con documentos del fabricante (42 PDF e imágenes servidos desde el sitio). Cada ficha pesa en promedio 1,4 KB (máximo 4,8 KB) y se descarga solo al abrir el producto; la tienda anterior cargaba las 1.531 juntas (1,9 MB).
- **Opciones del producto**: la ficha muestra los demás calibres, colores, potencias, capacidades, tensiones o medidas de la misma familia, con su precio; al elegir uno se abre ese artículo sin recargar.
- **Buscador**: entiende 260 nombres populares en 94 reglas (taco → breakers, rabo de rata → fusibles de expulsión, roseta → portalámparas…), plurales («breakers», «luces») y, si ningún producto tiene todas las palabras, muestra los más parecidos en lugar de «sin resultados».
- Cada producto tiene su título, descripción y enlace canónico mientras la ficha está abierta (pestaña, compartir, Google). `sitemap.xml` lista los 1.531 productos.
- Lupa al pasar el mouse por la foto de la ficha (computador). Foto en recuadro fijo: la ficha ya no salta al cargar (CLS 0,27 → 0).
- **Términos** ampliados: índice, garantía legal (Ley 1480 de 2011), derecho de retracto, seguridad e instalación (RETIE) y un **formulario de PQR** que arma el mensaje y lo envía por WhatsApp (no guarda datos). La política de datos menciona el formulario.
- 92 pruebas automáticas (antes 76); axe sin problemas en 16 revisiones; Lighthouse celular: ficha de producto 90–91 (antes 78), inicio 99, catálogo 99.

## 2026-12-26 (actualización de la tienda anterior)
**Sitio**
- Catálogo actualizado con la versión del 25-dic de la tienda anterior. Los precios no cambiaron.
- 248 productos que no tenían foto ya la tienen: 1.517 de 1.531 con foto, quedan 14 sin foto. 40 fotos se cambiaron por versiones mejores.
- 661 nombres corregidos (tildes, marcas, errores de digitación) y 13 marcas corregidas.
- Dos categorías nuevas: **Herrajería** (67 productos: crucetas, pernería para postes, red aérea y retenidas) y **Capacitores** (13). Quedan 13 categorías y 66 subcategorías. 123 productos cambiaron de categoría; entre ellos los que estaban mal ubicados (la ventana en Cables, los conectores tipo campana en Iluminación, los apliques en Bombillos).
- No se publicaron 5 fotos de la actualización: un breaker marca EBCHQ puesto como Chint y Eaton (3 fotos), un tablero Tercol puesto como Luminex y una foto del local de otra tienda. Detalle en `docs/CATALOGO-PRECIOS.md`.
- Se borraron 39 fotos de la importación anterior que ya no usa ningún producto.

## 2026-12-26 (productos sin foto)
**Sitio**
- Los 262 productos sin foto muestran un recuadro con una cámara y «Foto no disponible». El ícono gris anterior parecía una foto que no cargaba. Revisión del catálogo publicado: 1.269 fotos cargan, 0 rotas.
- En el orden del catálogo, dentro de cada subcategoría van primero los productos con foto y los que no tienen quedan al final. El orden por nombre o por precio no cambia. «Otros productos de esta categoría», en la ficha, también prefiere los que tienen foto.

**Panel**
- Las miniaturas de los productos sin foto muestran la misma cámara.

## 2026-12-20 (catálogo con precios)
**Sitio**
- Catálogo de 1.531 productos con precio, en 11 categorías y 63 subcategorías, con marca, referencia y precio por metro donde aplica (lista de la tienda anterior). Ver `docs/CATALOGO-PRECIOS.md`.
- Aviso «Precios de lista en pesos colombianos, sujetos a confirmación al cotizar» hasta que se confirme el IVA.
- 533 fotos nuevas con miniaturas de 360 px; las fotos genéricas dicen «Imagen de referencia» en la ficha. Se excluyeron 3 fotos con marca de agua o logo de otra tienda.
- Destacados del inicio y marcas por línea con productos reales de la lista.
- Rendimiento: 1 lectura de Firebase por visita (copia de 5 min), sin saltos de diseño en el catálogo y LCP medible en el inicio. Lighthouse celular 98–99/100/100/100.

**Panel**
- Aviso y botón «Guardar catálogo en línea» para pasar la lista de precios a Firebase la primera vez.
- Filtros «Sin foto» y «Con foto genérica»; el estado del catálogo cuenta fotos de producto, subidas, genéricas y sin foto.
- El Excel conserva el cero inicial de las referencias (00808).

## 2026-12-20
**Sitio**
- Buscador con sugerencias en todas las páginas; búsqueda por varias palabras ordenada por relevancia.
- Catálogo: filtros «Solo disponibles», «Solo con precio» y por marca; «Ver más» de 24 en 24; productos relacionados en la ficha; fecha de la última actualización de precios; sin parpadeo de precios mientras carga.
- Inicio: «Cotice en tres pasos», líneas con cantidad de productos, destacados con producto real, servicios de ingeniería, preguntas frecuentes, casilla de aceptación de datos en el formulario y tono «usted».
- Páginas de tratamiento de datos personales (Ley 1581 de 2012) y de términos y condiciones; pie con información legal. Razón social, NIT, horario y redes se muestran solo cuando se configuran.
- Analítica (Google Analytics 4) solo si el visitante acepta las cookies; mide clics a WhatsApp, productos vistos y búsquedas.
- Fotos en WebP (−39 %), logo en WebP (92 KB → 19 KB), fuente local, accesibilidad WCAG 2.2 AA sin problemas y Lighthouse celular 97–98/100/100/100.

**Panel**
- Pestañas Productos, Categorías, Inicio y Excel y respaldo.
- Filtros por estado (sin precio, foto del brochure, sin marca…), selección y acciones en lote, duplicar producto.
- Fotos con recorte automático del fondo y miniatura; subida de varias fotos a la vez con producto sugerido por el nombre del archivo.
- Precios y datos por Excel: descarga con instrucciones y subida con vista previa y validación por fila.
- Categorías editables, destacados del inicio editables, respaldo con fotos y aviso si se guarda desde dos equipos a la vez.

**Material y documentación**
- QR del sitio y tarjeta de mostrador de 10 × 15 cm (`docs/material/`).
- Manual del panel con capturas (también en PDF), documentación técnica, ruta actualizada, accesos, anuncio y mantenimiento.
- Pruebas automáticas (`npm run probar`, `npm run accesibilidad`) y herramientas para el cambio de dominio (`herramientas/`).

## 2026-12-11
- **Ficha de producto**: clic en el nombre o la foto abre la ficha con marca, referencia, unidad de venta, precio, descripción y botón de WhatsApp. Cada producto tiene su enlace (`productos.html?p=<id>`) para compartir.
- Precio con unidad ("$ 3.200 por metro") y aviso de IVA incluido en el catálogo y en la ficha.
- El mensaje de WhatsApp de cada producto incluye marca, referencia, precio y el enlace del producto.
- Búsqueda por marca y referencia, en el sitio y en el panel.
- Panel: campos marca, referencia, unidad y descripción; "Descargar respaldo", "Restaurar respaldo…" y "¿Olvidó su contraseña?".
- Vista previa con imagen al compartir el enlace en WhatsApp y redes; iconos para celular y manifiesto.
- `robots.txt`, `sitemap.xml`, URL canónica y página 404 con buscador.

## 2026-11-26
- Documentación del proyecto: ruta de trabajo hasta enero, manual del panel, documentación técnica, checklist de lanzamiento e insumos que debe entregar la empresa (`docs/`).

## 2026-11-10
- Logo en alta resolución; corregido el logo estirado en el pie.
- Panel de administración conectado a Firebase (`myaelectricos`); se muestra el correo de la sesión y un error de permisos más claro.
- Eliminadas direcciones, enlaces a Google Maps y menciones de ciudades.
- Panel de administración: precios, agotado, oculto, crear, editar, eliminar y fotos. El catálogo muestra precio o "Precio por cotización".
- Catálogo por categorías con panel lateral, conteo de resultados, orden y vista lista/cuadrícula; botón de WhatsApp por producto.
- Rediseño inspirado en Inter Eléctricas: buscador, menú principal, carruseles, tarjetas. Único contacto: WhatsApp (301) 870 4924.
- Primera versión del sitio a partir del brochure: 13 líneas, 175 productos, marcas.
