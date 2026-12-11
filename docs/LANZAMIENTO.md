# Checklist de lanzamiento

Se revisa completo en la semana S9 (25–29 ene 2027). Ningún punto se marca sin probarlo.

## Contenido
- [ ] Ningún texto provisional ni dato inventado.
- [ ] Nombres de productos revisados por la empresa.
- [ ] Precios cargados o marcados "por cotización" a propósito.
- [ ] Aviso de IVA confirmado por el contador.
- [ ] Horario, redes, NIT y formas de pago correctos.
- [ ] Sección de servicios de ingeniería aprobada.
- [ ] Política de datos y términos publicados y enlazados en el pie.

## Funcionamiento
- [ ] Todos los botones de WhatsApp abren el chat del (301) 870 4924 con el mensaje correcto.
- [ ] Formulario de cotización abre WhatsApp con nombre, ciudad, línea y mensaje.
- [ ] Buscador de la cabecera encuentra productos desde el inicio.
- [ ] Cada categoría y subcategoría muestra sus productos.
- [ ] Enlace propio de producto abre ese producto.
- [ ] Productos agotados y ocultos se ven como corresponde.
- [ ] Página 404 aparece en una dirección inexistente.

## Panel
- [ ] Inicio de sesión en el dominio definitivo.
- [ ] Cambiar precio, agotado, oculto, crear, editar y eliminar.
- [ ] Subir y descargar Excel.
- [ ] Descargar respaldo.
- [ ] "¿Olvidó su contraseña?" envía el correo.
- [ ] Una cuenta que no es la de administración recibe "no tiene permiso".

## Técnica
- [ ] Dominio propio con HTTPS forzado.
- [ ] Dominio agregado en Firebase → Dominios autorizados.
- [ ] URL canónica, `og:url`, `og:image`, `sitemap.xml` y `robots.txt` con el dominio definitivo.
- [ ] `404.html` con `<base href="/">`.
- [ ] `robots.txt` bloquea `admin.html`.
- [ ] Vista previa correcta al pegar el enlace en WhatsApp.
- [ ] Lighthouse ≥ 90 en las cuatro categorías (inicio y productos, celular).
- [ ] Sin errores en la consola del navegador.
- [ ] Probado en iPhone (Safari), Android (Chrome), Windows (Chrome y Edge).
- [ ] Google Analytics registra visitas y clics a WhatsApp.
- [ ] Sitemap enviado en Google Search Console.

## Entrega
- [ ] Respaldo del catálogo descargado y guardado por la empresa.
- [ ] Documento de accesos entregado: GitHub, Firebase (propietario y administrador), dominio, Analytics, cuenta del panel.
- [ ] Capacitación hecha y `MANUAL-ADMIN.md` entregado.
- [ ] Acuerdo de soporte y mantenimiento.
