#!/usr/bin/env python3
"""
Copia la cabecera, el pie y las etiquetas comunes de <head> (carpeta parciales/) en todas las páginas públicas.

Uso, desde la raíz del proyecto:
    python3 herramientas/sincronizar.py

Cada página marca las zonas con comentarios:
    <!-- parcial:cabeza -->   …   <!-- /parcial:cabeza -->
    <!-- parcial:cabecera --> …   <!-- /parcial:cabecera -->
    <!-- parcial:pie -->      …   <!-- /parcial:pie -->

Ajustes por página:
- El enlace del menú con data-pagina igual a la página actual recibe aria-current="page".
- En index.html los enlaces "index.html#algo" quedan como "#algo" (para no recargar la página).
- Las páginas con buscador de catálogo (CON_APODOS) cargan además js/apodos.js, los nombres populares
  («taco» → breakers), justo después de js/catalogo-productos.js.
"""
import pathlib
import re
import sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
PAGINAS = {
    'index.html': 'inicio',
    'productos.html': 'productos',
    '404.html': None,
    'privacidad.html': None,
    'terminos.html': None,
}
ZONAS = ('cabeza', 'cabecera', 'pie')
CON_APODOS = ('index.html', 'productos.html')
SCRIPT_CATALOGO = '<script src="js/catalogo-productos.js"></script>'


def parcial(nombre):
    return (RAIZ / 'parciales' / (nombre + '.html')).read_text(encoding='utf-8').rstrip('\n')


def ajustar(texto, archivo, pagina):
    if pagina:
        texto = texto.replace('data-pagina="%s"' % pagina, 'data-pagina="%s" aria-current="page"' % pagina)
    if archivo == 'index.html':
        texto = texto.replace('href="index.html#', 'href="#')
    if archivo in CON_APODOS and SCRIPT_CATALOGO in texto:
        texto = texto.replace(SCRIPT_CATALOGO, SCRIPT_CATALOGO + '\n<script src="js/apodos.js"></script>')
    return texto


def main():
    errores = 0
    for archivo, pagina in PAGINAS.items():
        ruta = RAIZ / archivo
        if not ruta.exists():
            print('Falta', archivo)
            errores += 1
            continue
        html = ruta.read_text(encoding='utf-8')
        original = html
        for zona in ZONAS:
            patron = re.compile(r'([ \t]*)<!-- parcial:%s -->.*?<!-- /parcial:%s -->' % (zona, zona), re.S)
            m = patron.search(html)
            if not m:
                print('%s: no tiene la zona «%s»' % (archivo, zona))
                errores += 1
                continue
            sangria = m.group(1)
            contenido = ajustar(parcial(zona), archivo, pagina)
            bloque = '%s<!-- parcial:%s -->\n%s\n%s<!-- /parcial:%s -->' % (sangria, zona, contenido, sangria, zona)
            html = html[:m.start()] + bloque + html[m.end():]
        if html != original:
            ruta.write_text(html, encoding='utf-8')
            print('Actualizado', archivo)
        else:
            print('Sin cambios', archivo)
    sys.exit(1 if errores else 0)


if __name__ == '__main__':
    main()
