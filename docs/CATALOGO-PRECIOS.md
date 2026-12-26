# Catálogo con precios (lista de la tienda anterior)

El sitio trae ya cargados los 1.531 artículos con precio que estaban en la tienda anterior
(`andresyepez15.github.io/tienda-mya`, archivo `data.js`: «precio de lista L1, sistema S.I.C»).
Se importaron el 20 de diciembre de 2026 con `herramientas/importar-tienda.py` y se actualizaron el
26 de diciembre con la versión del 25-dic de esa tienda: fotos, nombres corregidos, marcas y
categorías. Los **precios no cambiaron** (los mismos 1.531 códigos y valores de la lista del 20-dic).

## Qué se trajo

| Dato | Cantidad |
|---|---|
| Artículos con precio | 1.531 (de $70 a $20.315.000; mediana $13.000) |
| Categorías / subcategorías | 13 / 66 |
| Marcas distintas | 68 (696 artículos sin marca) |
| Precio por metro (`Unidad de venta: Metro`) | 191 |
| Fotos propias del producto o de la marca | 529 artículos |
| Fotos de referencia del tipo de producto (`ref-…`, `generico-…`; la ficha dice «Imagen de referencia») | 988 artículos |
| Sin foto (recuadro «Foto no disponible», al final de su subcategoría) | 14 artículos (eran 262 antes del 26-dic) |
| Destacados del inicio | 12 |

| Categoría | Artículos | Subcategorías |
|---|---|---|
| Iluminación | 369 | 11 |
| Cables y conductores | 221 | 9 |
| Protección y tableros | 139 | 4 |
| Canalización | 284 | 9 |
| Tomas e interruptores | 129 | 6 |
| Conexión y puesta a tierra | 150 | 5 |
| Herrajería (nueva: crucetas, pernería para postes, red aérea y retenidas) | 67 | 3 |
| Control y arranque | 52 | 4 |
| Capacitores (nueva: de arranque, de marcha y condensadores) | 13 | 3 |
| Transformadores y medición | 13 | 2 |
| Energía solar y respaldo | 33 | 3 |
| Ferretería y fijaciones | 53 | 5 |
| Ventilación | 8 | 2 |

- El **código** de la lista es la referencia del producto (columna «Referencia» del Excel; se conserva el cero inicial) y su dirección es `productos.html?p=p<código>`.
- El aviso de precios dice: «Precios de lista en pesos colombianos, sujetos a confirmación al cotizar». **Falta que el contador confirme si la lista L1 incluye IVA**; cuando lo haga, se cambia el texto en `js/catalogo.js` → `avisoPrecio`. La tienda anterior dice «IVA incluido» desde el 23-dic, pero no consta que el cliente lo haya confirmado.

## Cómo queda en línea

1. Hoy el sitio ya muestra la lista completa (sale de `js/catalogo-productos.js`).
2. Firestore todavía tiene el catálogo viejo del brochure (175 productos sin precio). El panel lo avisa con el botón **Guardar catálogo en línea**.
3. Al pulsarlo (o al guardar cualquier cambio), el catálogo completo queda en Firestore y desde ahí se edita en el panel como siempre.

## Fotos excluidas

- **20-dic:** se revisaron las 536 fotos de la tienda anterior (filtro de realce de trazos finos, lectura automática de textos y búsqueda de logos en los bordes).
- **26-dic:** se revisaron igual las 352 fotos nuevas o cambiadas de la versión del 25-dic, más las fotos idénticas usadas con marcas distintas.

Las fotos de esta tabla **no se publican**. Los artículos que las usan quedan sin foto hasta que el cliente suba una propia.

| Foto | Problema | Artículos sin foto |
|---|---|---|
| `ref-cinta-aislante-negro` | Marca de agua de **pngtree** (banco de imágenes de pago) | 6: cintas aislantes 03367, 00369, 03389 (3M Super 33), 03388, 03391, 00380 |
| `chint-8c0bbea6`, `chint-f37d045d`, `eaton-9376f4ae` | La misma foto de un breaker marca **EBCHQ**, puesta como Chint y Eaton | 3: 02042, 02045, 02013 |
| `luminex-966cbed5` | Tablero marca **Tercol** (logo en relieve), puesto como Luminex | 1: 07328 |
| `generico-c55dc6da` | Foto del local de otra tienda, con su aviso | 1: lámpara colmena RGB 00495 |
| `generico-f8f66cbc`, `generico-66f8081a` | Logos de las tiendas **digitronik** y **OMCORP** | Ninguno: desde el 25-dic esos artículos traen otra foto |

Otros 3 artículos no traen foto en la tienda anterior: 00430, 07186 y 07774. En total quedan **14 sin foto**.

La cinta 3M Super 33 (03389) estaba entre los destacados; se cambió por el **terminal bimetálico #2 Ciles (00195)**, que tiene foto de la marca.

**Fotos retocadas con IA.** El historial de la tienda anterior dice que 60 de las fotos nuevas o cambiadas se retocaron con IA («fotos HD» con Nano Banana y Qwen-Image-Edit). Se revisaron una por una: muestran el producto, sin textos ni logos inventados. El sitio ya dice en el inicio y en Términos que las imágenes son de referencia.

Las fotos con textos del fabricante (catálogos de Karluz, Tercol, Procables, Vatio, Sylvania, Lumek) se dejaron: son material de la propia marca para promocionar sus productos.

**Recomendación:** las 988 fotos de referencia vienen de internet y no se sabe su licencia. Lo más seguro es reemplazarlas con el tiempo por fotos propias o del catálogo oficial de cada marca (panel → Productos → filtro «Con foto genérica»).

Empezar por estas 13 fotos de referencia: muestran **otra marca** distinta a la del artículo (15 artículos). La ficha dice «Imagen de referencia», pero el cliente podría creer que recibe esa marca:

| Foto | Marca visible | Artículos |
|---|---|---|
| `generico-2f00e9dc` | Siemens | 00623 Breaker diferencial 1X25 **Delixi**, 04247 Breaker diferencial 3X40 **Steck** |
| `generico-472a3a2d` | Chint | 02135 y 00625 Breakers industriales |
| `generico-3ed395f1` | Schneider | 02003 Breaker DC 125 A |
| `generico-28947839` | Brickell | 04142 Cuchilla 2X60 A |
| `generico-5c5c9c3d` | Kaise | 00622 Batería seca de UPS 9 Ah |
| `generico-989a3017` | Greensun | 01471 Batería de ciclo profundo 200 Ah **Newma** |
| `generico-99549ce6` | Enxuta (también es la portada de Ventilación) | 00070 Ventilador de pared |
| `generico-88097216` | Infra | 00509 Soldadura 6011 |
| `generico-6fbc3d91` | Lexo | 00604 Control de nivel de riel (el nombre dice **Reletek**) |
| `generico-0df39309` | Britec | 04274 DPS bifásico |
| `generico-2df123af` | Steck | 01490 Bloque de contacto NA |
| `generico-459cea7f` | Truper | 04263 Disco de corte para metal 4 1/2" |
| `generico-75a71dbf` | Argos | 03279 Cemento gris |

## Datos que conviene revisar en el panel

| Qué | Dónde | Detalle |
|---|---|---|
| 65 cables sin unidad | Cables y conductores (THHN 6 + 12, datos y telefonía 14, dúplex 8, automotriz 7, encauchetado 6, antifraude 5, libre de halógenos 5, cobre desnudo 2) | En la lista venían como «und», pero el precio parece por metro (ej.: 00783 Alambre THHN #10 amarillo Procables, $4.550). Si es por metro, poner **Unidad de venta: Metro**. |
| Artículos en otra categoría | 00480, 02034, 02038, 02057, 02070, 02022 Breakers de riel | Están en «Breakers enchufables». |
| Marca mal escrita | 00101 y 01339 | El campo marca dice «Silvania» (Sylvania). Los nombres ya se corrigieron. |
| | 00884 Alambre THHN #10 Nexans | Sin marca asignada. |
| Nombre con dos marcas | 02042 «Breaker de riel Chint 1X6 Eaton» y 02045 «Breaker de riel Chint 1X6 amp UL Siemens» | Marca Chint; el nombre nombra otra. |
| Precio por revisar | 08051 Transformador monofásico 25 kVA ($8.820.000) | Cuesta más que el de 37,5 kVA (08052, $8.542.000). |

Ya corregido en la versión del 25-dic: la ventana 01130 (ahora en Ferretería › Varios), los conectores tipo campana 00647 y 03824 (Canalización), los apliques 01065, 00638 y 01066 (Lámparas colgantes y apliques), los nombres de 00101, 01339 y 00884, y la marca de 00093, 00532 y 00541 (Nexxt).

## Novedades de la tienda anterior que no se importaron (25-dic)

| Qué | Por qué no |
|---|---|
| Datos legales de la empresa (razón social, NIT, correo) | Hay que confirmarlos con el cliente; en el sitio se ponen en el panel → datos legales. El cliente decidió no publicar dirección. |
| «IVA incluido» en el aviso de precios | Lo debe confirmar el cliente o su contador (ver arriba). |
| Fichas técnicas (1.531), textos «para qué sirve», sinónimos de búsqueda (96 reglas), agrupación de variantes y 4 PDF de Leviton | Funciones nuevas; se pueden traer si el cliente las quiere. |
| Carrito, cotización en línea, 7 idiomas, escáner con cámara | Fuera del alcance acordado: el sitio cotiza por WhatsApp. |

## Volver a importar

Solo si la tienda anterior publica una lista nueva **y** se quiere reemplazar el catálogo inicial:

```bash
git clone https://github.com/andresyepez15/tienda-mya /ruta/tienda-mya
python3 herramientas/importar-tienda.py /ruta/tienda-mya
```

- Regenera `js/catalogo-productos.js`, copia las fotos nuevas a `img/prod/` y crea las miniaturas en `img/prod/m/`. Las fotos de `EXCLUIR_FOTOS` no se copian (y se borran si estaban).
- Antes de publicar, revisar las fotos nuevas (marcas de agua, logos de otras tiendas, otra marca). Lo que se descarte va a `EXCLUIR_FOTOS`.
- Las fotos de una importación anterior que la lista nueva ya no usa **no se borran solas**: el catálogo guardado en Firestore podría seguir usándolas. El 26-dic se borraron a mano 39 que no usaba nadie (Firestore aún tenía el catálogo del brochure).
- Categorías, portadas, destacados y fecha de la lista se configuran al principio del script (`LINEAS`, `DESTACADOS`, `FECHA_LISTA`).
- **No cambia lo guardado en Firestore.** Después del primer guardado del panel, los precios se cambian en el panel o con el Excel; para cargar una lista nueva completa, lo práctico es el Excel («Descargar Excel» → pegar precios → «Subir Excel»).
