#!/usr/bin/env python3
"""
Cambia la dirección del sitio en todos los archivos cuando se conecta un dominio propio.

Uso, desde la raíz del proyecto:
    python3 herramientas/cambiar-dominio.py https://www.midominio.com/

Hace:
- Reemplaza la dirección actual en canonical, Open Graph, datos estructurados, sitemap.xml, robots.txt,
  el QR (herramientas/qr.py), la tarjeta imprimible y la portada del manual en PDF.
- Cambia <base href> de 404.html a "/" (el sitio pasa a la raíz del dominio).
- Regenera el QR si está instalada la librería qrcode.
Después hay que hacer a mano los pasos que imprime al final.
"""
import pathlib
import re
import subprocess
import sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ACTUAL = 'https://ndresth.github.io/mya-electricos-web/'
ARCHIVOS = ['index.html', 'productos.html', 'privacidad.html', 'terminos.html', 'sitemap.xml', 'robots.txt',
            'herramientas/qr.py', 'herramientas/tarjeta-qr.html', 'herramientas/manual-pdf.py']


def main():
    if len(sys.argv) != 2 or not re.match(r'^https://[a-z0-9.-]+\.[a-z]{2,}/$', sys.argv[1]):
        sys.exit('Escriba la dirección completa con https:// y la barra final. Ejemplo: https://www.midominio.com/')
    nueva = sys.argv[1]
    sin_protocolo_actual, sin_protocolo_nueva = ACTUAL[8:].rstrip('/'), nueva[8:].rstrip('/')
    for nombre in ARCHIVOS:
        ruta = RAIZ / nombre
        texto = ruta.read_text(encoding='utf-8')
        nuevo = texto.replace(ACTUAL, nueva).replace(sin_protocolo_actual, sin_protocolo_nueva)
        if nombre == 'robots.txt':
            nuevo = '\n'.join(l for l in nuevo.splitlines() if not l.startswith('#')).lstrip('\n') + '\n'
        if nuevo != texto:
            ruta.write_text(nuevo, encoding='utf-8')
            print('Actualizado', nombre)
    p404 = RAIZ / '404.html'
    t = p404.read_text(encoding='utf-8')
    t2 = t.replace('<base href="/mya-electricos-web/">', '<base href="/">')
    if t2 != t:
        p404.write_text(t2, encoding='utf-8')
        print('Actualizado 404.html (base "/")')
    try:
        subprocess.run([sys.executable, str(RAIZ / 'herramientas' / 'qr.py'), nueva], check=True)
    except Exception as e:
        print('No se regeneró el QR (instale: pip install qrcode pillow):', e)
    print('\nPasos manuales:')
    print('1. GitHub → Settings → Pages → Custom domain:', sin_protocolo_nueva, '→ Enforce HTTPS.')
    print('2. DNS del dominio: CNAME de www a ndresth.github.io y registros A de la raíz que indique GitHub.')
    print('3. Firebase → Authentication → Configuración → Dominios autorizados: agregar', sin_protocolo_nueva.split('/')[0] + '.')
    print('4. Regenerar la tarjeta (abrir herramientas/tarjeta-qr.html en Chrome e imprimir a PDF)'
          ' y el manual: python3 herramientas/manual-pdf.py')
    print('5. git commit y git push. Luego volver a pegar el enlace en WhatsApp para comprobar la vista previa.')


if __name__ == '__main__':
    main()
