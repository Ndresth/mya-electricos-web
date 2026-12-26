# Catálogo con precios (lista de la tienda anterior)

El sitio trae ya cargados los 1.531 artículos con precio que estaban en la tienda anterior
(`andresyepez15.github.io/tienda-mya`, archivo `data.js`: «precio de lista L1, sistema S.I.C»).
Se importaron el 20 de diciembre de 2026 con `herramientas/importar-tienda.py`.

## Qué se trajo

| Dato | Cantidad |
|---|---|
| Artículos con precio | 1.531 (de $70 a $20.315.000; mediana $13.000) |
| Categorías / subcategorías | 11 / 63 |
| Marcas distintas | 67 (705 artículos sin marca) |
| Precio por metro (`Unidad de venta: Metro`) | 191 |
| Fotos propias del producto o de la marca | 396 artículos |
| Fotos de referencia del tipo de producto (`ref-…`, `generico-…`; la ficha dice «Imagen de referencia») | 873 artículos |
| Sin foto (recuadro «Foto no disponible», al final de su subcategoría) | 262 artículos |
| Destacados del inicio | 12 |

| Categoría | Artículos | Subcategorías |
|---|---|---|
| Iluminación | 383 | 11 |
| Cables y conductores | 222 | 9 |
| Protección y tableros | 138 | 4 |
| Canalización | 300 | 9 |
| Tomas e interruptores | 129 | 6 |
| Conexión y puesta a tierra | 163 | 6 |
| Control y arranque | 57 | 4 |
| Transformadores y medición | 28 | 3 |
| Energía solar y respaldo | 33 | 3 |
| Ferretería y fijaciones | 70 | 6 |
| Ventilación | 8 | 2 |

- El **código** de la lista es la referencia del producto (columna «Referencia» del Excel; se conserva el cero inicial) y su dirección es `productos.html?p=p<código>`.
- El aviso de precios dice: «Precios de lista en pesos colombianos, sujetos a confirmación al cotizar». **Falta que el contador confirme si la lista L1 incluye IVA**; cuando lo haga, se cambia el texto en `js/catalogo.js` → `avisoPrecio`.

## Cómo queda en línea

1. Hoy el sitio ya muestra la lista completa (sale de `js/catalogo-productos.js`).
2. Firestore todavía tiene el catálogo viejo del brochure (175 productos sin precio). El panel lo avisa con el botón **Guardar catálogo en línea**.
3. Al pulsarlo (o al guardar cualquier cambio), el catálogo completo queda en Firestore y desde ahí se edita en el panel como siempre.

## Fotos excluidas

Se revisaron las 536 fotos de la tienda anterior (filtro de realce de trazos finos, lectura automática de textos y búsqueda de logos en los bordes). Tres traían marcas ajenas y **no se publicaron**: los artículos que las usaban quedan sin foto hasta que el cliente suba una propia.

| Foto | Problema | Artículos sin foto |
|---|---|---|
| `ref-cinta-aislante-negro` | Marca de agua de **pngtree** (banco de imágenes de pago) | 6: cintas aislantes 03367, 00369, 03389 (3M Super 33), 03388, 03391, 00380 |
| `generico-f8f66cbc` | Logo de la tienda **digitronik** | 4: estabilizadores y elevadores 04380, 04354, 04369, 04386 |
| `generico-66f8081a` | Logo y dirección web de la tienda **OMCORP** | 1: extractor 04437 |

La cinta 3M Super 33 (03389) estaba entre los destacados; se cambió por el **terminal bimetálico #2 Ciles (00195)**, que tiene foto de la marca.

Las fotos con textos del fabricante (catálogos de Karluz, Tercol, Procables, Vatio, Sylvania, Lumek) se dejaron: son material de la propia marca para promocionar sus productos.

**Recomendación:** las 873 fotos de referencia vienen de internet y no se sabe su licencia. Lo más seguro es reemplazarlas con el tiempo por fotos propias o del catálogo oficial de cada marca (panel → Productos → filtro «Con foto genérica»).

Empezar por estas 9 fotos de referencia: muestran **otra marca** distinta a la del artículo (11 artículos). La ficha dice «Imagen de referencia», pero el cliente podría creer que recibe esa marca:

| Foto | Marca visible | Artículos |
|---|---|---|
| `generico-2f00e9dc` | Siemens | 00623 Breaker diferencial 1X25 **Delixi**, 04247 Breaker diferencial 3X40 **Steck** |
| `generico-472a3a2d` | Chint | 02135 y 00625 Breakers industriales |
| `generico-3ed395f1` | Schneider | 02003 Breaker DC 125 A |
| `generico-28947839` | Brickell | 04142 Cuchilla 2X60 A |
| `generico-5688afaa` | Projoy | 04274 DPS bifásico |
| `generico-5c5c9c3d` | Kaise | 00622 Batería seca de UPS 9 Ah |
| `generico-989a3017` | Greensun | 01471 Batería de ciclo profundo 200 Ah **Newma** |
| `generico-99549ce6` | Enxuta (también es la portada de Ventilación) | 00070 Ventilador de pared |
| `generico-88097216` | Infra | 00509 Soldadura 6011 |

## Datos que conviene revisar en el panel

| Qué | Dónde | Detalle |
|---|---|---|
| 66 cables sin unidad | Cables y conductores (THHN 6 + 12, datos y telefonía 14, dúplex 8, automotriz 7, antifraude 6, encauchetado 6, libre de halógenos 5, cobre desnudo 2) | En la lista venían como «und», pero el precio parece por metro (ej.: 00783 Alambre THHN #10 amarillo Procables, $4.550). Si es por metro, poner **Unidad de venta: Metro**. |
| Artículos en otra categoría | 01130 Ventana cuadrada con vidrio | Está en Cables › Antifraude. |
| | 00647 y 03824 Conector PVC 3" y 4" tipo campana | Están en Iluminación › Lámparas herméticas (van en Canalización). |
| | 01065, 00638, 01066 Apliques | Están en Iluminación › Bombillos. |
| | 00480, 02034, 02038, 02057, 02070, 02022 Breakers de riel | Están en «Breakers enchufables». |
| Marca mal escrita | 00101 y 01339 | Marca «Silvania» (Sylvania); 01339 dice «osrran» (Osram). |
| | 00884 Alambre THHN #10 «nexand» | Nexans, sin marca asignada. |
| Precio por revisar | 08051 Transformador monofásico 25 kVA ($8.820.000) | Cuesta más que el de 37,5 kVA (08052, $8.542.000). |

## Volver a importar

Solo si la tienda anterior publica una lista nueva **y** se quiere reemplazar el catálogo inicial:

```bash
git clone https://github.com/andresyepez15/tienda-mya /ruta/tienda-mya
python3 herramientas/importar-tienda.py /ruta/tienda-mya
```

- Regenera `js/catalogo-productos.js`, copia las fotos nuevas a `img/prod/` y crea las miniaturas en `img/prod/m/`. Las fotos de `EXCLUIR_FOTOS` no se copian (y se borran si estaban).
- Categorías, portadas, destacados y fecha de la lista se configuran al principio del script (`LINEAS`, `DESTACADOS`, `FECHA_LISTA`).
- **No cambia lo guardado en Firestore.** Después del primer guardado del panel, los precios se cambian en el panel o con el Excel; para cargar una lista nueva completa, lo práctico es el Excel («Descargar Excel» → pegar precios → «Subir Excel»).
