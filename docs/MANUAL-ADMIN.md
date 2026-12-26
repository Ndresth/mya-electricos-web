# Manual del panel de administración

Guía para el personal de M&A Eléctricos e Ingeniería que mantiene el catálogo del sitio.
Todo lo que cambie en el panel se publica en el sitio en segundos; no hace falta llamar a nadie.

## 1. Entrar

1. Abra el sitio y, al final de cualquier página, haga clic en **Administración** (o vaya directo a `…/admin.html`).
2. Escriba el **correo** y la **contraseña** de la cuenta de administración y pulse **Entrar**.
3. Arriba a la derecha verá el correo con el que entró y el botón **Cerrar sesión**.

¿Olvidó la contraseña? Escriba el correo y pulse **¿Olvidó su contraseña?**. Le llegará un correo para crear una nueva (revise también la carpeta de spam).

Para cambios grandes use un computador. Desde el celular funciona bien para cambios rápidos, como un precio o un agotado.

## 2. Cómo está organizado

El panel tiene cuatro pestañas:

| Pestaña | Para qué sirve |
|---|---|
| **Productos** | Precios, agotados, ocultos, productos nuevos, fotos y datos de cada producto. |
| **Categorías** | Nombres, orden y visibilidad de las categorías y subcategorías. |
| **Inicio** | Productos del carrusel «Productos destacados» de la página de inicio. |
| **Excel y respaldo** | Cambiar muchos precios con un Excel, guardar copias de seguridad y ver el estado del catálogo. |

Los cambios se guardan solos. Arriba a la derecha aparece **«Cambios guardados ✓»** y la fecha de la última actualización. No cierre la página mientras diga «Guardando…».

### La primera vez: guardar el catálogo con precios
El sitio ya muestra los 1.531 productos con precio de la lista del 20 de diciembre de 2026. Mientras no se guarden en línea, el panel muestra arriba el aviso **«El catálogo con precios aún no está guardado en línea»**. Pulse **Guardar catálogo en línea** una sola vez (o guarde cualquier cambio): desde ese momento el catálogo se edita normalmente y el aviso desaparece.

![Aviso del primer guardado](img/panel-aviso.png)

![Pestaña Productos](img/panel-productos.png)

## 3. Productos

### Cambiar un precio
1. Busque el producto por nombre, marca o referencia.
2. Escriba el precio de lista en pesos **con IVA incluido**, solo el número, sin puntos ni signo $ (ejemplo: `45900`). Debajo verá cómo quedará en el sitio: **$ 45.900**.
3. Haga clic fuera de la casilla. Listo.

Para que el producto salga como «Precio por cotización», borre el número.

### Agotado y oculto
- **Agotado**: el producto se sigue viendo, en gris, con la etiqueta «Agotado» y el botón «Consultar». Desmárquelo cuando vuelva a haber existencias.
- **Oculto**: el producto deja de verse en el sitio, pero no se borra. Úselo para productos que ya no venden o que están en revisión.

### Filtros útiles
En **Todos los estados** puede ver solo los productos **sin precio**, **agotados**, **ocultos**, **sin foto**, **con foto genérica** o **sin marca**.

Las **fotos genéricas** son imágenes de referencia del tipo de producto (no de esa marca exacta); en la ficha del sitio dicen «Imagen de referencia». Con ese filtro sabe cuáles conviene reemplazar por una foto real. La lista de las más urgentes está en `docs/CATALOGO-PRECIOS.md`.

Los productos **sin foto** muestran en el sitio un recuadro con una cámara y «Foto no disponible», y aparecen al final de su subcategoría. Cuando les sube una foto pasan a mostrarse junto a los demás, en su orden normal.

### Editar un producto
Haga clic en **Editar** (o en la foto). En el editor están todos los datos:

![Editor de producto](img/panel-editor.png)

| Campo | Ejemplo | Dónde se ve |
|---|---|---|
| Nombre | Breaker de riel 1x20A | En todo el sitio |
| Marca | Schneider Electric | Tarjeta y ficha |
| Referencia o código | A9F74120 | Tarjeta y ficha; también llega en el mensaje de WhatsApp |
| Precio en pesos | 18500 | Tarjeta y ficha |
| Unidad de venta | Metro, Rollo x 100 m, Unidad | Junto al precio: «$ 3.200 por metro» |
| Descripción corta | Breaker monopolar de 20 A para riel DIN | Solo en la ficha del producto |

Siempre que el precio dependa de la unidad (cables, cintas, tubería), llene **Unidad de venta** para que el cliente no confunda metro con rollo. En la lista importada, 66 cables tienen precio que parece por metro pero no dicen la unidad: revíselos en **Cables y conductores**.

### Agregar un producto
Pulse **+ Nuevo producto**, llene los datos, elija la foto y pulse **Guardar**.
Para crear varios parecidos (por ejemplo breakers de 20, 30 y 40 A) cree uno y use **Duplicar** en los demás: solo cambia el nombre y el precio.

**Opciones en la ficha.** La ficha muestra los demás calibres, colores, potencias o medidas del mismo producto. Se arman solas con los nombres: para que un producto nuevo salga como opción, escriba el nombre igual que los de su familia y cambie solo el dato que varía (por ejemplo «Alambre THHN/THWN #8 azul Procables»).

**Ficha técnica.** Las características, usos y documentos del fabricante de cada producto se buscan por la **referencia**. No le ponga a un producto nuevo la referencia de otro distinto: mostraría la ficha técnica del otro. Los productos nuevos salen sin ficha técnica; para agregarla, avise al encargado técnico.

### Fotos
Al elegir una foto, el panel quita el fondo blanco sobrante, centra el producto en un cuadrado blanco y la ajusta de tamaño. Para que se vea bien:
- Fondo blanco o claro, producto completo y centrado, buena luz.
- Sin textos ni marcas de agua de otras tiendas.
- Una foto tomada con celular está bien.

**Subir varias fotos a la vez:** pulse **Subir varias fotos** y elija todas las fotos. El panel sugiere a qué producto corresponde cada una si el archivo se llama como el producto (por ejemplo `Breaker de riel 1x20A.jpg`) o como su referencia (`A9F74120.jpg`). Revise la columna «Producto», corrija lo que haga falta y pulse **Guardar fotos**.

### Varios productos a la vez
Marque las casillas de la izquierda. Aparece una barra azul para **marcar agotados o disponibles**, **ocultar o mostrar**, **moverlos a otra subcategoría** o **eliminarlos**.

![Acciones en lote](img/panel-lote.png)

### Eliminar
**Eliminar** borra el producto y su foto subida. **No se puede deshacer** (salvo restaurando un respaldo). Si tiene dudas, mejor márquelo como **Oculto**.

## 4. Categorías

![Pestaña Categorías](img/panel-categorias.png)

- **Cambiar el nombre**: escriba sobre el nombre y haga clic fuera. Si renombra una subcategoría, sus productos la siguen.
- **Cambiar el orden**: flechas ↑ ↓. Es el orden en el que aparecen en el sitio.
- **Ocultar**: la categoría o subcategoría y todos sus productos dejan de verse en el sitio.
- **Foto de portada**: la imagen de la categoría en el inicio. Se elige entre las fotos de sus productos.
- **Marcas y referencias**: el texto informativo que aparece debajo de los productos de cada subcategoría.
- **Mover productos…**: pasa todos los productos de una subcategoría a otra.
- **Eliminar**: solo se puede si la categoría o subcategoría no tiene productos (muévalos o elimínelos antes).
- **+ Nueva categoría**: se crea oculta, para que la llene antes de mostrarla. Desmarque «Oculta» cuando esté lista.

## 5. Destacados del inicio

![Pestaña Inicio](img/panel-inicio.png)

Son los productos del carrusel «Productos destacados» de la página de inicio, con su foto, su precio y el botón de WhatsApp.
Busque un producto a la derecha y pulse **Agregar**; ordénelos con ↑ ↓ y quítelos con **Quitar**. Máximo 12. Elija productos con buena foto y precio publicado.

## 6. Excel y respaldo

![Pestaña Excel y respaldo](img/panel-excel.png)

### Cambiar muchos precios con Excel
1. Pulse **Descargar Excel**. Se descarga un archivo con todos los productos.
2. Ábralo en Excel (o Google Sheets) y cambie precios, marcas, referencias, unidades, agotados u ocultos. Las reglas están en la hoja **Instrucciones**:
   - No modifique la columna **ID**.
   - Precio: solo el número, sin puntos ni signo $. Vacío = «Precio por cotización».
   - Referencia: se descarga como texto para que conserve el cero inicial (00808). Si la escribe a mano, no deje que Excel le quite los ceros.
   - Agotado y Oculto: **Sí** o **No**.
   - Producto nuevo: fila con el ID vacío y la categoría y subcategoría escritas como en la hoja **Categorías**.
   - Borrar una fila no elimina el producto.
3. Guarde el archivo como Excel (.xlsx).
4. Pulse **Subir Excel…** y elija el archivo. El panel muestra **todos los cambios** antes de guardar:
   - las filas con errores (no se aplican) y por qué;
   - cada cambio con el valor antes y después;
   - en amarillo, con ⚠, los precios que suben a más del doble o bajan a menos de la mitad (casi siempre es un cero de más o de menos).
5. Si todo está bien, pulse **Aplicar cambios**.

### Respaldo
- **Descargar respaldo**: guarda en su computador un archivo con todo el catálogo, las categorías, los destacados y las fotos subidas. **Hágalo cada semana** y antes de cambios grandes; guárdelo en Drive o en el computador.
- **Restaurar respaldo…**: elija un archivo de respaldo y confirme. El catálogo vuelve a como estaba en esa fecha. Antes de restaurar, el panel descarga solo una copia del estado actual, por si se arrepiente.

### Estado del catálogo
Muestra cuántos productos tienen precio, cuántos están agotados u ocultos, cuántos tienen foto del producto, foto subida, foto genérica o ninguna, y la fecha de la última actualización.

## 7. Si algo sale mal

| Mensaje | Qué hacer |
|---|---|
| «Correo o contraseña incorrectos» | Revise mayúsculas y espacios. Si no la recuerda, use **¿Olvidó su contraseña?**. |
| «La cuenta … no tiene permiso de edición» | Entró con una cuenta que no es la de administración. Avise al encargado técnico. |
| «El catálogo se modificó desde otro equipo o pestaña» | Alguien guardó cambios en otro computador, celular o pestaña. Pulse **Recargar el panel** y vuelva a hacer su cambio. Así ninguno borra lo del otro. |
| «Sin conexión a internet» | Revise la conexión y repita el cambio. |
| «Demasiados intentos» | Espere unos minutos antes de volver a entrar. |
| El cambio no aparece en el sitio | Recargue la página del sitio. Si sigue igual, confirme que el panel dijo «Cambios guardados ✓». |
| Borré algo por error | Pestaña **Excel y respaldo** → **Restaurar respaldo…** con el último respaldo. |

## 8. Buenas prácticas

- **Nombres claros**: tipo de producto + característica + marca. Ejemplo: «Breaker de riel 1x20A Schneider».
- **IVA**: el sitio dice «Precios de lista en pesos colombianos con IVA incluido, sujetos a confirmación al cotizar». Escriba siempre el precio final con IVA.
- **Un solo computador a la vez** para cambios grandes (Excel, categorías).
- **Respaldo semanal** y antes de usar Excel o restaurar.
- **No comparta la contraseña** por chats grupales. Si alguien que la conocía deja la empresa, cámbiela con «¿Olvidó su contraseña?».

Encargado técnico: Yamith Lobo.
