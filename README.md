# Sitio web — M&A Eléctricos e Ingeniería S.A.S.

Catálogo de materiales eléctricos con precios editables desde un panel de administración.
Toda cotización y venta termina en WhatsApp **(301) 870 4924**; no hay carrito ni pagos.

- Sitio: <https://ndresth.github.io/mya-electricos-web/>
- Panel: `admin.html` (cuenta de administración en Firebase)
- Tecnología: HTML, CSS y JavaScript sin compilación · Firebase (Firestore + Auth) · GitHub Pages

## Documentación

| Documento | Para quién | Contenido |
|---|---|---|
| [docs/ROADMAP.md](docs/ROADMAP.md) | Desarrollo y empresa | Estado, qué falta y plan semana a semana hasta el 29 ene 2027. |
| [docs/INSUMOS-CLIENTE.md](docs/INSUMOS-CLIENTE.md) | Empresa | Información y archivos que debe entregar, con fechas. |
| [docs/MANUAL-ADMIN.md](docs/MANUAL-ADMIN.md) | Empresa | Cómo usar el panel: precios, agotados, productos, fotos. |
| [docs/TECNICO.md](docs/TECNICO.md) | Desarrollo | Arquitectura, archivos, datos, Firebase, publicación, tareas comunes. |
| [docs/LANZAMIENTO.md](docs/LANZAMIENTO.md) | Desarrollo | Checklist antes de anunciar el sitio. |
| [CHANGELOG.md](CHANGELOG.md) | Todos | Historial de cambios. |

## Ver en local

```bash
python3 -m http.server 8000
```

Abrir `http://localhost:8000`.

## Publicar

Cada `git push` a `master` se publica en GitHub Pages en 1–2 minutos.
