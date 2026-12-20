# Mantenimiento después del lanzamiento

## Rutina de la empresa

| Cada | Qué hacer | Dónde |
|---|---|---|
| Semana | Descargar un respaldo y guardarlo en Drive | Panel → Excel y respaldo |
| Semana | Actualizar agotados y precios que cambiaron | Panel → Productos (o Excel para muchos) |
| Mes | Revisar productos «Sin precio», «Sin foto», «Con foto genérica» y «Sin marca» | Panel → Productos → filtro de estado |
| Mes | Cambiar los destacados del inicio | Panel → Inicio |
| Cambio de lista de precios del proveedor | Descargar Excel, actualizar y subir | Panel → Excel y respaldo |

## Rutina técnica (mensual, ~1 hora)

1. Revisar Google Analytics: visitas, productos más vistos (`view_item`) y clics a WhatsApp (`generate_lead`). Enviar a la empresa los 10 productos más consultados para priorizar fotos y precios.
2. Revisar Search Console: errores de indexación y búsquedas con las que llegan.
3. Firebase → Firestore → Uso: confirmar que las lecturas diarias están lejos de 50.000 y la salida de red lejos de 10 GiB al mes (cada lectura del catálogo completo transfiere unos 64 KB comprimidos).
4. Correr las pruebas (`node tests/e2e.js`) después de cualquier cambio de código.
5. Revisar que el dominio y el certificado HTTPS sigan activos y renovar el dominio antes de su vencimiento.

## Cuándo pedir ayuda técnica
- Cambiar el número de WhatsApp, el logo, los colores o los textos fijos del inicio.
- Agregar una sección o página nueva.
- Si el panel muestra «no tiene permiso de edición» o el sitio no carga los precios.

## Mejoras propuestas para una siguiente etapa

| Mejora | Valor | Esfuerzo |
|---|---|---|
| Lista de cotización: el cliente arma una lista de varios productos con cantidades y la envía en un solo WhatsApp (sin pagos) | Alto: los clientes de material eléctrico casi siempre cotizan varios productos | Medio |
| Catálogo de WhatsApp Business sincronizado con el sitio | Medio | Medio |
| Fichas técnicas en PDF por producto | Medio para clientes industriales | Bajo |
| Perfil de Google Business (si deciden mostrar ubicación) | Alto para búsquedas locales | Bajo |
| Páginas de producto generadas en el servidor (vista previa con la foto del producto al compartir) | Medio | Alto |
| Varias cuentas de administración con permisos distintos | Medio si crece el equipo | Medio |
