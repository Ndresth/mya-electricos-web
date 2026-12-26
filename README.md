# Sitio web — M&A Eléctricos e Ingeniería S.A.S.

Catálogo de materiales eléctricos con precios editables desde un panel de administración.
Toda cotización y venta termina en WhatsApp **(301) 870 4924**; no hay carrito ni pagos.

- Sitio: <https://ndresth.github.io/mya-electricos-web/>
- Panel: `admin.html` (cuenta de administración en Firebase)
- Tecnología: HTML, CSS y JavaScript sin compilación · Firebase (Firestore + Auth) · GitHub Pages

## Documentación

| Documento | Para quién | Contenido |
|---|---|---|
| [docs/ROADMAP.md](docs/ROADMAP.md) | Desarrollo y empresa | Estado, qué falta y calendario hasta el lanzamiento (29 ene 2027). |
| [docs/CATALOGO-PRECIOS.md](docs/CATALOGO-PRECIOS.md) | Empresa y desarrollo | Catálogo con precios: origen, cifras, fotos excluidas y datos por revisar. |
| [docs/INSUMOS-CLIENTE.md](docs/INSUMOS-CLIENTE.md) | Empresa | Información y archivos que debe entregar, con fechas. |
| [docs/MANUAL-ADMIN.md](docs/MANUAL-ADMIN.md) · [PDF](docs/Manual-panel-MA.pdf) | Empresa | Cómo usar el panel: precios, Excel, fotos, categorías, destacados, respaldo. |
| [docs/MANTENIMIENTO.md](docs/MANTENIMIENTO.md) | Empresa y desarrollo | Rutina semanal y mensual, cuándo pedir ayuda, mejoras propuestas. |
| [docs/ANUNCIO.md](docs/ANUNCIO.md) | Empresa | Textos para WhatsApp, redes y correo. |
| [docs/ACCESOS.md](docs/ACCESOS.md) | Empresa | Plantilla de accesos y propietarios de cada servicio (sin contraseñas). |
| [docs/TECNICO.md](docs/TECNICO.md) | Desarrollo | Arquitectura, datos, Firebase, reglas, analítica, dominio, pruebas. |
| [docs/LANZAMIENTO.md](docs/LANZAMIENTO.md) | Desarrollo | Checklist antes de anunciar el sitio. |
| [docs/material/](docs/material/) | Empresa | QR del sitio y tarjeta de mostrador de 10 × 15 cm. |
| [CHANGELOG.md](CHANGELOG.md) | Todos | Historial de cambios. |

## Ver en local

```bash
npm run servidor      # http://localhost:8766/mya-electricos-web/ (igual que GitHub Pages)
```

Sin Node: `python3 -m http.server 8000` y abrir `http://localhost:8000` (la página 404 solo funciona con el primero).

## Pruebas

```bash
npm install                 # una vez: Playwright y axe-core
npm run probar              # 92 comprobaciones del sitio y del panel (modo demostración + lectura real de Firebase)
npm run accesibilidad       # WCAG 2.2 AA con axe en escritorio y celular
```

## Herramientas

| Comando | Para qué |
|---|---|
| `npm run sincronizar` | Copia cabecera, pie y etiquetas comunes de `parciales/` a todas las páginas. Correr después de editar un parcial. |
| `python3 herramientas/cambiar-dominio.py https://www.midominio.com/` | Cambia la dirección del sitio en canónicas, Open Graph, datos estructurados, sitemap, robots, 404, tarjeta y QR; al final imprime los pasos manuales. |
| `python3 herramientas/qr.py [dirección]` | Regenera el QR (PNG y SVG) de `docs/material/`. Requiere `pip install qrcode pillow`. |
| `herramientas/tarjeta-qr.html` | Tarjeta de mostrador; se imprime a PDF de 10 × 15 cm. |
| `python3 herramientas/importar-tienda.py <carpeta de tienda-mya>` | Regenera el catálogo inicial (`js/catalogo-productos.js`) y copia las fotos desde la tienda anterior. Ver `docs/CATALOGO-PRECIOS.md`. Requiere `pip install pillow`. |
| `python3 -I herramientas/importar-fichas.py <carpeta de tienda-mya>` | Regenera las fichas técnicas (`fichas/`), los documentos del fabricante (`documentos/`), los nombres populares del buscador (`js/apodos.js`) y `sitemap.xml`. Lee los datos sin ejecutar código de la tienda anterior. |
| `python3 herramientas/manual-pdf.py` | Genera `docs/Manual-panel-MA.pdf` desde `docs/MANUAL-ADMIN.md`, con portada, índice y capturas. Requiere `pip install markdown` y Chrome, Chromium o Edge. |

## Publicar

Cada `git push` a `master` se publica en GitHub Pages en 1–2 minutos.
