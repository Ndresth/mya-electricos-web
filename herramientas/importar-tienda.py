#!/usr/bin/env python3
"""
Importa el catálogo con precios de la tienda anterior (github.com/andresyepez15/tienda-mya).

Uso:
    git clone --depth 1 https://github.com/andresyepez15/tienda-mya /tmp/tienda-mya
    python3 herramientas/importar-tienda.py /tmp/tienda-mya

Qué hace:
  1. Lee data.js (window.CATALOGO = [...]) como JSON, sin ejecutarlo, y valida cada artículo.
  2. Escribe js/catalogo-productos.js: las 13 categorías con sus subcategorías y artículos
     [código, nombre, marca, precio, unidad, foto], los destacados del inicio y la fecha de la lista.
  3. Copia las fotos (assets/p/<clave>-600.webp) a img/prod/<clave>.webp y crea las miniaturas
     de 360 px en img/prod/m/ (también para las fotos del brochure que ya estaban en img/prod/).
     Las fotos de EXCLUIR_FOTOS (marcas de agua, logos de otras tiendas) no se copian y sus
     artículos quedan sin foto.
  4. Muestra un resumen y los datos que conviene revisar con la empresa.

El sitio usa ese archivo como catálogo inicial. Mientras el catálogo en línea (Firebase) no se haya
guardado desde el panel con categorías, el sitio muestra este; al guardar desde el panel queda en línea.
Volver a importar NO cambia lo que ya está guardado en Firebase: para eso se usa el Excel del panel.

Requiere Pillow (pip install Pillow) para las miniaturas.
"""
import json
import re
import shutil
import sys
from collections import Counter, OrderedDict
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / 'js' / 'catalogo-productos.js'
FOTOS = RAIZ / 'img' / 'prod'
MINIS = FOTOS / 'm'
MINI_PX = 360

FECHA_LISTA = '2026-12-20'   # fecha de la lista de precios publicada en la tienda anterior

# Categorías en el orden del sitio: (id, nombre en la fuente, resumen, foto de portada)
LINEAS = [
    ('iluminacion', 'Iluminación',
     'Bombillos, paneles LED, lámparas, reflectores, cintas LED, spots y alumbrado.', 'ref-bombillo-led'),
    ('cables', 'Cables y conductores',
     'Alambre y cable THHN/THWN, encauchetado, dúplex, antifraude, vehicular y de datos.', 'ref-thhn-negro'),
    ('proteccion-tableros', 'Protección y tableros',
     'Breakers enchufables, industriales y diferenciales, tableros, fusibles y DPS.', 'lumek-d007373a'),
    ('canalizacion', 'Canalización',
     'Tubería PVC, EMT e IMC, curvas, uniones, cajas, conduletas, canaletas y coraza.', 'ref-tubo-emt'),
    ('tomas-interruptores', 'Tomas e interruptores',
     'Tomas, multitomas, clavijas, interruptores, conmutadores, timbres y tomas de datos.', 'ref-toma-doble'),
    ('conexion-tierra', 'Conexión y puesta a tierra',
     'Terminales, conectores, borneras, empalmes, cintas aislantes, termoencogibles, puesta a tierra y aisladores.',
     'ref-varilla-tierra'),
    ('herrajeria', 'Herrajería',
     'Crucetas, abrazaderas, collarines, pernería para postes y herrajes para red aérea y retenidas.', 'ref-collarin'),
    ('control-arranque', 'Control y arranque',
     'Contactores, arrancadores, guardamotores, relés, temporizadores, sensores y fotoceldas.', 'lumek-84c329e4'),
    ('capacitores', 'Capacitores',
     'Capacitores de arranque y de marcha, y condensadores.', 'ref-capacitor-marcha'),
    ('transformadores', 'Transformadores y medición',
     'Transformadores y medidores de energía.', 'magnetron-497c0838'),
    ('solar-respaldo', 'Energía solar y respaldo',
     'Paneles y cable solar, UPS, estabilizadores, baterías y fuentes.', 'ref-bombillo-solar'),
    ('ferreteria', 'Ferretería y fijaciones',
     'Chazos, anclajes, pernos, tornillos, herramientas, brocas, discos, soldaduras y químicos.', 'generico-d2621f0a'),
    ('ventilacion', 'Ventilación',
     'Extractores, ventiladores y abanicos.', 'generico-99549ce6'),
]

# Productos destacados del inicio (códigos de la lista)
DESTACADOS = ['00808', '02538', '06789', '00476', '05399', '00588',
              '00368', '00365', '03981', '00374', '00195', '03161']

UNIDADES_METRO = {'m', 'mt', 'mts', 'metro', 'metros'}
CLAVE_FOTO = re.compile(r'^[a-z0-9][a-z0-9-]{0,70}$')

# Fotos de la tienda anterior que NO se publican: traen marca de agua de un banco de
# imágenes, el logo o el local de otra tienda (riesgo de reclamo por derechos), o muestran
# otra marca como si fuera la foto del producto. Esos artículos quedan sin foto hasta que
# el cliente suba una propia desde el panel.
# Revisión del 20-dic-2026: filtro de cimas (top-hat) a las 536 fotos + OCR + logos en bordes.
# Revisión del 26-dic-2026 (actualización del 25-dic): las 352 fotos nuevas o cambiadas, con el
# mismo método + fotos idénticas usadas con marcas distintas + revisión visual de las 60 retocadas
# con IA en la tienda anterior.
EXCLUIR_FOTOS = {
    'ref-cinta-aislante-negro': 'marca de agua de pngtree (banco de imágenes)',
    'generico-66f8081a': 'logo y web de la tienda OMCORP',
    'generico-f8f66cbc': 'logo de la tienda digitronik',
    'generico-c55dc6da': 'foto del local de otra tienda, con su aviso',
    'chint-8c0bbea6': 'breaker de marca EBCHQ, no Chint',
    'chint-f37d045d': 'breaker de marca EBCHQ, no Chint',
    'eaton-9376f4ae': 'breaker de marca EBCHQ, no Eaton',
    'luminex-966cbed5': 'tablero de marca Tercol, no Luminex',
}


def fallar(msg):
    sys.exit('ERROR: ' + msg)


def texto(v, maximo):
    return re.sub(r'\s+', ' ', str(v or '')).strip()[:maximo]


def clave_foto(f):
    """Clave segura para el nombre del archivo. Las que empiezan con '-' (artículos sin marca) se renombran."""
    f = str(f or '').strip().lower()
    if not f:
        return ''
    destino = ('sinmarca' + f) if f.startswith('-') else f
    return destino if CLAVE_FOTO.match(destino) else None


def leer_catalogo(origen):
    archivo = origen / 'data.js'
    if not archivo.is_file():
        fallar(f'no se encontró {archivo}')
    crudo = archivo.read_text(encoding='utf-8')
    m = re.search(r'window\.CATALOGO\s*=\s*(\[.*\])\s*;?\s*$', crudo, re.S)
    if not m:
        fallar('data.js no tiene el formato esperado (window.CATALOGO = [...]).')
    try:
        datos = json.loads(m.group(1))
    except json.JSONDecodeError as e:
        fallar(f'data.js no es JSON válido: {e}')
    if not isinstance(datos, list) or not datos:
        fallar('data.js no trae artículos.')
    return datos


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    origen = Path(sys.argv[1]).resolve()
    articulos = leer_catalogo(origen)
    por_nombre = {nombre: (lid, resumen, portada) for lid, nombre, resumen, portada in LINEAS}

    lineas = OrderedDict((lid, OrderedDict()) for lid, _, _, _ in LINEAS)
    vistos, fotos_usadas, avisos = set(), {}, []
    unidades, marcas, excluidas, sin_foto = Counter(), Counter(), Counter(), 0
    for a in articulos:
        if not isinstance(a, dict):
            fallar('artículo con formato inválido.')
        codigo = texto(a.get('id'), 20)
        if not re.match(r'^[A-Za-z0-9-]{1,20}$', codigo):
            fallar(f'código inválido: {codigo!r}')
        if codigo in vistos:
            fallar(f'código repetido: {codigo}')
        vistos.add(codigo)
        cat = texto(a.get('c'), 60)
        if cat not in por_nombre:
            fallar(f'categoría sin configurar en LINEAS: {cat!r} (artículo {codigo})')
        sub = texto(a.get('sc'), 80) or 'Otros'
        nombre = texto(a.get('n'), 120)
        if not nombre:
            fallar(f'artículo {codigo} sin nombre')
        precio = a.get('p')
        if not isinstance(precio, (int, float)) or precio <= 0:
            fallar(f'artículo {codigo} sin precio válido: {precio!r}')
        precio = int(round(precio))
        marca = texto(a.get('b'), 60)
        u = texto(a.get('u'), 10).lower()
        unidad = 'Metro' if u in UNIDADES_METRO else ''
        unidades[u] += 1
        if marca:
            marcas[marca] += 1
        foto = clave_foto(a.get('f'))
        if foto is None:
            avisos.append(f'{codigo}: clave de foto no válida {a.get("f")!r}; queda sin foto')
            foto = ''
        if foto in EXCLUIR_FOTOS:
            excluidas[foto] += 1
            foto = ''
        if foto:
            src = origen / 'assets' / 'p' / (str(a.get('f')).strip().lower() + '-600.webp')
            if not src.is_file():
                avisos.append(f'{codigo}: no existe la foto {src.name}; queda sin foto')
                foto = ''
            else:
                fotos_usadas[foto] = src
        if not foto:
            sin_foto += 1
        lid = por_nombre[cat][0]
        lineas[lid].setdefault(sub, []).append([codigo, nombre, marca, precio, unidad, foto])

    for lid, _, _, portada in LINEAS:
        if portada not in fotos_usadas:
            fallar(f'la portada de {lid} ({portada}) no es una foto del catálogo')
    for c in DESTACADOS:
        if c not in vistos:
            fallar(f'destacado inexistente: {c}')

    # ---------- js/catalogo-productos.js ----------
    def js(v):
        return json.dumps(v, ensure_ascii=False, separators=(',', ':')).replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')

    total = len(vistos)
    partes = [
        '/*',
        f' * Catálogo inicial con precios: {total:,} artículos en {len(LINEAS)} categorías.'.replace(',', '.'),
        f' * Fuente: lista de precios L1 (sistema S.I.C) de la tienda anterior, {FECHA_LISTA}.',
        ' * Generado por herramientas/importar-tienda.py: no editar a mano. Los cambios se hacen en el panel (admin.html).',
        ' *',
        ' * Mientras el catálogo en línea no se guarde desde el panel, el sitio muestra este.',
        ' * Cada artículo: [código, nombre, marca, precio en pesos, unidad, foto]',
        ' *   código → referencia del producto (su id en el sitio es "p" + código)',
        ' *   foto   → img/prod/<foto>.webp y su miniatura img/prod/m/<foto>.webp ("" = sin foto)',
        ' */',
        f"window.MYA.fechaCatalogo = '{FECHA_LISTA}';",
        f'window.MYA.destacados = {js(["p" + c for c in DESTACADOS])};',
        'window.MYA.lineas = [',
    ]
    bloques_l = []
    for lid, _, _, _ in LINEAS:
        nombre_l = next(n for i, n, _, _ in LINEAS if i == lid)
        _, resumen, portada = por_nombre[nombre_l]
        grupos = []
        for sub, filas in lineas[lid].items():
            grupos.append('      { nombre: ' + js(sub) + ', productos: [\n' +
                          ',\n'.join('        ' + js(f) for f in filas) + '\n      ] }')
        bloques_l.append('  {\n    id: ' + js(lid) + ', nombre: ' + js(nombre_l) + ',\n    resumen: ' + js(resumen) +
                         ',\n    portada: ' + js(portada) + ',\n    grupos: [\n' + ',\n'.join(grupos) + '\n    ]\n  }')
    partes.append(',\n'.join(bloques_l))
    partes.append('];\n')
    SALIDA.write_text('\n'.join(partes), encoding='utf-8')

    # ---------- Fotos y miniaturas ----------
    try:
        from PIL import Image
    except ImportError:
        fallar('falta Pillow para las miniaturas: pip install Pillow')
    FOTOS.mkdir(parents=True, exist_ok=True)
    MINIS.mkdir(parents=True, exist_ok=True)
    copiadas = 0
    for clave, src in sorted(fotos_usadas.items()):
        destino = FOTOS / (clave + '.webp')
        if not destino.exists() or destino.read_bytes() != src.read_bytes():
            shutil.copyfile(src, destino)
            copiadas += 1
    # Quitar del sitio las fotos excluidas que una importación anterior haya copiado
    retiradas = 0
    for clave in EXCLUIR_FOTOS:
        for archivo in (FOTOS / (clave + '.webp'), MINIS / (clave + '.webp')):
            if archivo.is_file():
                archivo.unlink()
                retiradas += 1
    minis = 0
    for foto in sorted(FOTOS.glob('*.webp')):
        mini = MINIS / foto.name
        if mini.exists() and mini.stat().st_mtime >= foto.stat().st_mtime:
            continue
        with Image.open(foto) as im:
            if im.width <= MINI_PX and im.height <= MINI_PX:
                shutil.copyfile(foto, mini)
            else:
                im = im.convert('RGBA') if im.mode in ('P', 'LA') else im
                im.thumbnail((MINI_PX, MINI_PX), Image.LANCZOS)
                im.save(mini, 'WEBP', quality=80, method=6)
        minis += 1

    # ---------- Resumen ----------
    peso = SALIDA.stat().st_size
    print(f'{SALIDA.relative_to(RAIZ)}: {total} artículos, {peso / 1024:.0f} KB')
    for lid, nombre_l, _, _ in LINEAS:
        n = sum(len(v) for v in lineas[lid].values())
        print(f'  {nombre_l}: {n} artículos en {len(lineas[lid])} subcategorías')
    print(f'Fotos: {len(fotos_usadas)} distintas, {total - sin_foto} artículos con foto, {sin_foto} sin foto')
    print(f'  copiadas o actualizadas: {copiadas}; miniaturas nuevas: {minis}; archivos retirados: {retiradas}')
    for clave, n in sorted(excluidas.items()):
        print(f'  excluida {clave} ({EXCLUIR_FOTOS[clave]}): {n} artículo(s) quedan sin foto')
    print(f'Marcas: {len(marcas)} distintas; artículos sin marca: {total - sum(marcas.values())}')
    print('Unidades en la fuente:', dict(unidades))
    for a in avisos:
        print('AVISO', a)


if __name__ == '__main__':
    main()
