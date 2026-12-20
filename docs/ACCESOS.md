# Documento de accesos

Se entrega a la empresa al lanzar. **No escriba contraseñas en este archivo** ni lo publique: guárdelo en un lugar privado de la empresa.
Para cada servicio anote quién es el **propietario** (debería ser una cuenta de la empresa) y quién más tiene acceso.

| Servicio | Para qué sirve | Dirección | Cuenta propietaria | Otras personas con acceso | Dónde está la contraseña |
|---|---|---|---|---|---|
| Panel del sitio | Precios, productos, fotos, categorías | `…/admin.html` | _(correo de la cuenta de administración)_ | — | _(gestor de contraseñas de la empresa)_ |
| Firebase (proyecto `myaelectricos`) | Datos del catálogo, cuenta del panel, reglas | console.firebase.google.com | _(cuenta de Google)_ | Desarrollador: Yamith Lobo | |
| Google Analytics 4 (`G-V3SZSBFGVG`) | Visitas y clics a WhatsApp | analytics.google.com | _(misma cuenta de Google)_ | | |
| Google Search Console | Presencia en Google | search.google.com/search-console | | | |
| GitHub (`Ndresth/mya-electricos-web`) | Código y publicación del sitio | github.com | Ndresth (desarrollador) | | |
| Dominio | Dirección propia del sitio | _(registrador)_ | _(debe estar a nombre de la empresa)_ | | |
| WhatsApp Business (301) 870 4924 | Atención de cotizaciones | — | _(empresa)_ | | |

## Recomendaciones
- La cuenta propietaria de Firebase, Analytics, Search Console y el dominio debe ser de la empresa (por ejemplo un Gmail corporativo), no de una persona.
- Agregue al desarrollador como «Editor» en Firebase y Analytics en lugar de compartir la contraseña.
- Si alguien que conocía la contraseña del panel deja la empresa, cámbiela con «¿Olvidó su contraseña?».
- Para traspasar el repositorio de GitHub a la empresa: Settings → Danger Zone → Transfer ownership (GitHub Pages sigue funcionando con la nueva dirección `usuario.github.io/mya-electricos-web` o con el dominio propio).
