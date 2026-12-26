# Checklist de lanzamiento

Se revisa completo la semana del 25 al 29 de enero de 2027. Ningún punto se marca sin probarlo.
Los puntos técnicos marcados se verificaron el 20 de diciembre de 2026 con `tests/e2e.js`, `tests/accesibilidad.js` y Lighthouse.

## Contenido (empresa)
- [ ] Nombres de productos revisados.
- [x] Precios cargados: 1.531 productos de la lista de la tienda anterior (20 dic 2026).
- [ ] Catálogo guardado en línea desde el panel (botón «Guardar catálogo en línea»; el aviso del panel desaparece).
- [ ] Datos señalados en `docs/CATALOGO-PRECIOS.md` revisados (unidades de cables, categorías, marcas).
- [x] IVA: precios con IVA incluido (`js/catalogo.js` → `avisoPrecio`, 26 dic 2026).
- [x] NIT y razón social en `js/catalogo.js` → `empresa` (26 dic 2026; confirmar contra el RUT).
- [x] Correo de la empresa en `js/catalogo.js` → `empresa.correo` (26 dic 2026, confirmado por el cliente).
- [ ] Horario y redes en `js/catalogo.js` → `empresa`.
- [ ] Servicios de ingeniería en `js/catalogo.js` → `servicios`.
- [ ] Política de datos y términos revisados por un abogado.
- [ ] Fotos de los productos principales subidas.
- [ ] Destacados del inicio elegidos (con foto y precio).

## Funcionamiento
- [x] Todos los botones de WhatsApp abren el chat del (301) 870 4924 con el mensaje correcto.
- [x] El formulario exige aceptar la política de datos y abre WhatsApp con nombre, ciudad, línea y mensaje.
- [x] Buscador con sugerencias desde cualquier página; búsqueda por varias palabras, marca y referencia.
- [x] Categorías, subcategorías, filtros, orden y «Ver más».
- [x] Enlace propio de producto abre la ficha; atrás la cierra.
- [x] Agotados y ocultos se ven como corresponde.
- [x] Página 404 en direcciones inexistentes, incluso anidadas.
- [x] Aviso de cookies: sin analítica antes de aceptar.

## Panel
- [x] Precio, agotado, oculto, crear, editar, duplicar, eliminar, acciones en lote.
- [x] Fotos: una a una y en lote, con recorte automático.
- [x] Categorías: renombrar, ordenar, ocultar, mover productos.
- [x] Destacados del inicio.
- [x] Descargar y subir Excel con vista previa.
- [x] Descargar y restaurar respaldo.
- [x] Aviso de conflicto si se guarda desde dos equipos.
- [ ] Inicio de sesión en el dominio definitivo.
- [ ] «¿Olvidó su contraseña?» envía el correo (probar con la cuenta real).
- [ ] Una cuenta que no es la de administración recibe «no tiene permiso».

## Técnica
- [x] Accesibilidad WCAG 2.2 AA sin problemas (axe, escritorio y celular).
- [x] Lighthouse celular ≥ 90 en las cuatro categorías (inicio 97/100/100/100, productos 98/100/100/100).
- [x] Sin errores en la consola del navegador.
- [x] `robots.txt` bloquea `admin.html` (surte efecto con dominio propio); `admin.html` lleva `noindex`.
- [ ] Dominio propio con HTTPS forzado (`herramientas/cambiar-dominio.py`).
- [ ] Dominio agregado en Firebase → Dominios autorizados.
- [ ] Vista previa correcta al pegar el enlace definitivo en WhatsApp.
- [ ] Probado en un iPhone y un Android reales.
- [ ] Google Search Console verificado y `sitemap.xml` enviado.
- [ ] Google Analytics: `generate_lead` marcado como evento clave; visita y clic de prueba registrados.
- [ ] (Opcional) Reglas de Firestore recomendadas de `TECNICO.md`.

## Entrega
- [ ] Primer respaldo descargado y guardado por la empresa.
- [ ] `docs/ACCESOS.md` lleno y entregado (sin contraseñas escritas).
- [ ] Capacitación hecha y manual entregado (`docs/Manual-panel-MA.pdf`).
- [ ] Tarjeta QR impresa (`docs/material/tarjeta-qr-10x15cm.pdf`; regenerar si cambia el dominio).
- [ ] Anuncio publicado (`docs/ANUNCIO.md`).
- [ ] Acuerdo de soporte y mantenimiento (`docs/MANTENIMIENTO.md`).
