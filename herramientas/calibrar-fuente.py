#!/usr/bin/env python3
"""
Calcula las medidas de las fuentes de respaldo de Manrope («Manrope Respaldo» y «Manrope Respaldo Roboto»
en css/styles.css), para que el texto ocupe casi lo mismo antes y después de que cargue la fuente.

Uso, desde la raíz del proyecto (requiere fontTools y brotli: pip install fonttools brotli):
    npm pack @fontsource/roboto@5 && tar -xzf fontsource-roboto-*.tgz      # Roboto (OFL), en otra carpeta
    python3 herramientas/calibrar-fuente.py <carpeta package/files de Roboto> [Liberation Sans Regular] [Liberation Sans Bold]

Liberation Sans tiene las mismas medidas que Arial (por defecto se busca en /usr/share/fonts/truetype/liberation).
El ancho medio se pondera con la frecuencia de cada letra en el texto de index.html, productos.html y terminos.html.
Imprime size-adjust, ascent-override y descent-override para el respaldo regular (texto de peso 500) y para
las negritas (600, 700 y 800).
"""
import pathlib
import re
import sys
from collections import Counter

from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

RAIZ = pathlib.Path(__file__).resolve().parent.parent
LIB = '/usr/share/fonts/truetype/liberation/LiberationSans-%s.ttf'


def frecuencias():
    texto = ''
    for pagina in ('index.html', 'productos.html', 'terminos.html'):
        s = (RAIZ / pagina).read_text(encoding='utf-8')
        s = re.sub(r'<script.*?</script>|<style.*?</style>', ' ', s, flags=re.S)
        texto += re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', s))
    return Counter(texto)


def ancho_medio(fuente, cuenta):
    cmap, hmtx, upm = fuente.getBestCmap(), fuente['hmtx'], fuente['head'].unitsPerEm
    total = peso = 0
    for letra, n in cuenta.items():
        glifo = cmap.get(ord(letra))
        if glifo is not None:
            total += hmtx[glifo][0] / upm * n
            peso += n
    return total / peso


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    roboto = pathlib.Path(sys.argv[1])
    lib_reg = sys.argv[2] if len(sys.argv) > 2 else LIB % 'Regular'
    lib_neg = sys.argv[3] if len(sys.argv) > 3 else LIB % 'Bold'
    cuenta = frecuencias()
    ruta = RAIZ / 'fuentes' / 'manrope-latin.woff2'
    manrope = {w: ancho_medio(instancer.instantiateVariableFont(TTFont(ruta), {'wght': w}), cuenta) for w in (500, 600, 700, 800)}
    base = TTFont(ruta)
    upm = base['head'].unitsPerEm
    sube, baja = base['hhea'].ascent / upm, -base['hhea'].descent / upm
    respaldos = (
        ('Arial regular', lib_reg, (500,)),
        ('Arial negrita', lib_neg, (600, 700, 800)),
        ('Roboto regular', roboto / 'roboto-latin-400-normal.woff2', (500,)),
        ('Roboto negrita', roboto / 'roboto-latin-700-normal.woff2', (600, 700, 800)),
    )
    for nombre, archivo, pesos in respaldos:
        a = ancho_medio(TTFont(archivo), cuenta)
        for w in pesos:
            ajuste = manrope[w] / a
            print('%-15s para Manrope %d: size-adjust %.1f%%; ascent-override %.1f%%; descent-override %.1f%%'
                  % (nombre, w, ajuste * 100, sube / ajuste * 100, baja / ajuste * 100))


if __name__ == '__main__':
    main()
