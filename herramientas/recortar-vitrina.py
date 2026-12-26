#!/usr/bin/env python3
"""
Recorta el blanco sobrante de fotos de producto para el banner principal y las tarjetas del inicio.

Uso, desde la raíz del proyecto (requiere Pillow: pip install pillow):
    python3 herramientas/recortar-vitrina.py lexmana-60578a18 centelsa-1ee45ae5 ...

Lee img/prod/<clave>.webp y escribe img/vitrina/<clave>.webp: la caja del producto (píxeles con
luminancia menor a 237) más un margen del 3 %, en WEBP calidad 84. Las fotos conservan su fondo
blanco; en el sitio se funden con el fondo con «mix-blend-mode: multiply».
"""
import pathlib
import sys

from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parent.parent
UMBRAL = 237      # más claro que esto se considera fondo blanco
MARGEN = 0.03     # margen alrededor del producto, relativo al lado mayor


def recortar(clave, destino):
    im = Image.open(RAIZ / 'img' / 'prod' / ('%s.webp' % clave)).convert('RGB')
    caja = im.convert('L').point(lambda v: 255 if v < UMBRAL else 0).getbbox()
    if not caja:
        print(clave, 'sin contenido: no se recorta')
        return
    x0, y0, x1, y1 = caja
    m = max(6, int(MARGEN * max(x1 - x0, y1 - y0)))
    x0, y0 = max(0, x0 - m), max(0, y0 - m)
    x1, y1 = min(im.width, x1 + m), min(im.height, y1 + m)
    recorte = im.crop((x0, y0, x1, y1))
    salida = destino / ('%s.webp' % clave)
    recorte.save(salida, 'WEBP', quality=84, method=6)
    print('%-26s %4dx%-4d %6.1f KB  (de %dx%d)' % (clave, recorte.width, recorte.height, salida.stat().st_size / 1024, im.width, im.height))


def main():
    claves = sys.argv[1:]
    if not claves:
        print(__doc__)
        sys.exit(1)
    destino = RAIZ / 'img' / 'vitrina'
    destino.mkdir(exist_ok=True)
    for clave in claves:
        recortar(clave, destino)


if __name__ == '__main__':
    main()
