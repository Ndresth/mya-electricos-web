#!/usr/bin/env python3
"""
Importa el contenido de producto de la tienda anterior (github.com/andresyepez15/tienda-mya):
fichas técnicas, descripciones, documentos del fabricante y nombres populares para el buscador.

Uso (después de importar-tienda.py, con la misma copia de la tienda anterior):
    python3 herramientas/importar-fichas.py /tmp/tienda-mya

Lee fichas.js, textos.js y sinonimos.js como DATOS, sin ejecutarlos, y escribe:
  1. fichas/<código>.json, una por artículo de js/catalogo-productos.js. El sitio la pide solo al abrir
     la ficha del producto (≈1,5 KB cada una). Trae:
       d   descripción corta en lenguaje sencillo (qué es, para qué sirve, dónde se usa)
       i   descripción técnica (párrafos y listas)
       g   ficha técnica: grupos de [dato, valor]
       r   1 = no hay ficha del fabricante; los datos salen del nombre del artículo
       u, in, e, n   usos, recomendaciones de instalación, contenido del empaque y nota
       doc, f        documentos del fabricante y fuentes [título, enlace]
     Se quitan las filas de certificados cuya vigencia ya venció.
  2. documentos/: los PDF/JPG del fabricante que la tienda anterior guardaba (assets/docs). Se copian
     solo si son PDF o imágenes de verdad y los PDF no traen acciones (JavaScript, abrir programas…).
  3. js/apodos.js: nombres populares para el buscador («taco» → breaker, «rabo de rata» → fusible…).
  4. sitemap.xml: las páginas del sitio y un enlace por producto (productos.html?p=…).

Los textos de la ficha técnica vienen de catálogos y páginas de los fabricantes que la tienda anterior
cita como fuente; el sitio muestra esas fuentes y advierte que los datos pueden variar entre lotes.
"""
import datetime
import json
import re
import shutil
import sys
import zlib
from collections import Counter
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SEMILLA = RAIZ / 'js' / 'catalogo-productos.js'
FICHAS = RAIZ / 'fichas'
DOCS = RAIZ / 'documentos'
APODOS = RAIZ / 'js' / 'apodos.js'
SITEMAP = RAIZ / 'sitemap.xml'
PAGINAS = ['', 'productos.html', 'privacidad.html', 'terminos.html']
HOY = datetime.date.today()
NOMBRE_DOC = re.compile(r'^[a-z0-9][a-z0-9._-]{0,80}\.(pdf|jpg|jpeg|png|webp)$')
ACCIONES_PDF = [rb'/JavaScript', rb'/JS\b', rb'/Launch', rb'/OpenAction', rb'/SubmitForm', rb'/ImportData',
                rb'/RichMedia', rb'/XFA', rb'/EmbeddedFile']


def fallar(msg):
    sys.exit('ERROR: ' + msg)


def txt(v, maximo=600):
    """Texto limpio de una sola línea (sin etiquetas ni caracteres de control)."""
    if not isinstance(v, str):
        return ''
    v = re.sub(r'<[^>]*>', '', v)
    v = re.sub(r'[\x00-\x1f\x7f]+', ' ', v)
    return re.sub(r'\s+', ' ', v).strip()[:maximo]


def enlace(u):
    """Solo enlaces web (http/https) o documentos copiados al sitio."""
    u = (u or '').strip()
    if re.match(r'^https?://[^\s"<>]+$', u):
        return u
    m = re.match(r'^assets/docs/([^/]+)$', u)
    if m and NOMBRE_DOC.match(m.group(1)):
        return 'documentos/' + m.group(1)
    return ''


def leer_semilla():
    """Artículos del catálogo inicial: código, nombre y subcategoría."""
    out, grupo = [], None
    for linea in SEMILLA.read_text(encoding='utf-8').splitlines():
        m = re.match(r'\s*\{ nombre: (".*?"), productos: \[', linea)
        if m:
            grupo = json.loads(m.group(1))
            continue
        m = re.match(r'\s*(\[".*\]),?\s*$', linea)
        if m and grupo:
            f = json.loads(m.group(1))
            out.append({'codigo': f[0], 'nombre': f[1], 'grupo': grupo})
    if len(out) < 100:
        fallar('no se pudo leer ' + str(SEMILLA))
    return out


def js_cadena(s):
    """Desescapa una cadena JS entre comillas simples o dobles."""
    def rep(m):
        c = m.group(1)
        if c.startswith('u'):
            return chr(int(c[1:], 16))
        return {'n': '\n', 't': '\t', 'r': ''}.get(c, c)
    return re.sub(r'\\(u[0-9a-fA-F]{4}|.)', rep, s)


CADENA = r"'((?:[^'\\]|\\.)*)'"
REGEX_JS = r'/((?:\\.|\[(?:\\.|[^\]\\])*\]|[^/\\\n\[])+)/([a-z]*)'


def regex_py(fuente, banderas):
    if set(banderas) - set('iu'):
        raise ValueError('banderas no admitidas: ' + banderas)
    return re.compile(fuente, re.I if 'i' in banderas else 0)


def bloque(src, inicio):
    """Texto entre «const X = [» (o «{») y el cierre de esa lista, por líneas."""
    i = src.index(inicio)
    fin = src.index('\n  };' if inicio.endswith('{') else '\n  ];', i)
    return src[i:fin].splitlines()[1:]


def leer_textos(origen):
    src = (origen / 'textos.js').read_text(encoding='utf-8')
    reglas = {}
    for nombre in ('R', 'O'):
        lista, sin_leer = [], 0
        for linea in bloque(src, 'const %s = [' % nombre):
            s = linea.strip()
            if not s or s.startswith('//') or s.startswith('/*') or s.startswith('*'):
                continue
            m = re.match(r'\[\s*' + REGEX_JS + r'\s*,\s*' + CADENA + r'\s*,\s*' + CADENA + r'(?:\s*,\s*' + CADENA + r')?\s*\],?\s*(//.*)?$', s)
            if not m:
                sin_leer += 1
                continue
            lista.append((regex_py(m.group(1), m.group(2)), [js_cadena(x) for x in m.group(3, 4, 5) if x]))
        if sin_leer:
            fallar('textos.js: %d líneas de %s sin leer' % (sin_leer, nombre))
        reglas[nombre] = lista
    ideal = {}
    for linea in bloque(src, 'const L = {'):
        m = re.match(r'\s*' + CADENA + r'\s*:\s*\[\s*' + CADENA + r'\s*,\s*' + CADENA + r'\s*\],?\s*$', linea)
        if m:
            ideal[js_cadena(m.group(1))] = js_cadena(m.group(3))
    return reglas['R'], reglas['O'], ideal


def descripcion(art, R, O, ideal):
    """Qué es y para qué sirve, según las reglas de la tienda anterior (la primera que coincide gana)."""
    n = art['nombre'].lower().strip()
    for patron, textos in O:
        if patron.search(n):
            return textos
    for patron, textos in R:
        if patron.search(n):
            extra = ideal.get(art['grupo'])
            return textos[:2] + ([extra] if extra and extra.startswith('Ideal') else [])
    return []


def vencido(valor):
    m = re.search(r'(?:vigente hasta|vence(?: el)?|válido hasta)\s*(?:el\s*)?(\d{1,2})/(\d{1,2})/(\d{4})', valor, re.I)
    if not m:
        return False
    try:
        return datetime.date(int(m.group(3)), int(m.group(2)), int(m.group(1))) < HOY
    except ValueError:
        return False


def limpiar_intro(intro):
    out = []
    for parte in intro if isinstance(intro, list) else []:
        if isinstance(parte, str) and txt(parte, 1500):
            out.append(txt(parte, 1500))
        elif isinstance(parte, list):
            items = [txt(x, 400) for x in parte if isinstance(x, str) and txt(x, 400)]
            if items:
                out.append(items)
    return out


def lista_textos(v, maximo=400):
    if isinstance(v, str):
        v = [v]
    return [txt(x, maximo) for x in (v or []) if isinstance(x, str) and txt(x, maximo)]


def pares(v):
    out = []
    for x in v or []:
        if isinstance(x, list) and x and isinstance(x[0], str) and txt(x[0], 200):
            out.append([txt(x[0], 200), enlace(x[1] if len(x) > 1 and isinstance(x[1], str) else '')])
    return out


def pdf_seguro(b):
    partes = [b]
    for m in re.finditer(rb'stream\r?\n', b):
        fin = b.find(b'endstream', m.end())
        if fin > 0:
            try:
                partes.append(zlib.decompressobj().decompress(b[m.end():fin]))
            except zlib.error:
                pass
    return not any(re.search(k, p) for p in partes for k in ACCIONES_PDF)


def copiar_doc(origen, ruta):
    """Copia assets/docs/<archivo> a documentos/ si es un PDF o una imagen sin contenido activo."""
    nombre = ruta.split('/')[-1]
    f = origen / 'assets' / 'docs' / nombre
    if not NOMBRE_DOC.match(nombre) or not f.is_file():
        return False
    b = f.read_bytes()
    ext = nombre.rsplit('.', 1)[1]
    ok = (ext == 'pdf' and b[:5] == b'%PDF-' and pdf_seguro(b)) or \
         (ext in ('jpg', 'jpeg') and b[:3] == b'\xff\xd8\xff') or \
         (ext == 'png' and b[:8] == b'\x89PNG\r\n\x1a\n') or (ext == 'webp' and b[8:12] == b'WEBP')
    if not ok:
        return False
    destino = DOCS / nombre
    if not destino.exists() or destino.read_bytes() != b:
        DOCS.mkdir(exist_ok=True)
        shutil.copyfile(f, destino)
    return True


def ficha(art, fuente, R, O, ideal, origen, docs_ok, quitadas):
    out = {}
    d = descripcion(art, R, O, ideal)
    if d:
        out['d'] = [txt(x, 400) for x in d]
    if fuente:
        intro = limpiar_intro(fuente.get('intro'))
        if intro:
            out['i'] = intro
        grupos = []
        for g in fuente.get('g') or []:
            if not (isinstance(g, list) and len(g) == 2 and isinstance(g[1], list)):
                continue
            filas = []
            for fila in g[1]:
                if not (isinstance(fila, list) and len(fila) == 2):
                    continue
                k, v = txt(fila[0], 120), txt(str(fila[1]) if isinstance(fila[1], (int, float)) else fila[1], 400)
                if not k or not v:
                    continue
                if vencido(v):
                    quitadas.append((art['codigo'], k, v))
                    continue
                filas.append([k, v])
            if filas:
                grupos.append([txt(g[0], 120) or 'Datos', filas])
        if grupos:
            out['g'] = grupos
        if fuente.get('x'):
            out['r'] = 1
        for clave, corta in (('usos', 'u'), ('instal', 'in'), ('empaque', 'e')):
            v = lista_textos(fuente.get(clave))
            if v:
                out[corta] = v
        nota = lista_textos(fuente.get('nota'), 600)
        if nota:
            out['n'] = ' '.join(nota)
        docs = []
        for titulo, url in pares(fuente.get('doc')):
            if url.startswith('documentos/'):
                original = 'assets/docs/' + url.split('/', 1)[1]
                if original not in docs_ok:
                    docs_ok[original] = copiar_doc(origen, original)
                if not docs_ok[original]:
                    continue
            if url:
                docs.append([titulo, url])
        if docs:
            out['doc'] = docs
        f = pares(fuente.get('f'))
        if f:
            out['f'] = f
    return out


def leer_apodos(origen):
    src = (origen / 'sinonimos.js').read_text(encoding='utf-8')
    reglas, sin_leer = [], 0
    for linea in bloque(src, 'const R = ['):
        s = linea.strip()
        if not s or s.startswith('//'):
            continue
        m = re.match(r'\[\s*' + REGEX_JS + r'\s*,\s*' + CADENA + r'\s*\],?\s*(//.*)?$', s)
        if not m:
            sin_leer += 1
            continue
        regex_py(m.group(1), m.group(2))  # valida que sea una expresión que Python también entiende
        apodos = []
        for a in js_cadena(m.group(3)).split(','):
            a = re.sub(r'[*+]', '', a).strip().lower()
            if a and re.match(r'^[a-z0-9ñáéíóúü ./"-]{2,40}$', a) and a not in apodos:
                apodos.append(a)
        if apodos:
            reglas.append((m.group(1), m.group(2), apodos))
    if sin_leer:
        fallar('sinonimos.js: %d reglas sin leer' % sin_leer)
    return reglas


def norm(s):
    import unicodedata
    return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')


def escribir_apodos(reglas, articulos):
    usadas = Counter()
    for fuente, banderas, apodos in reglas:
        r = regex_py(fuente, banderas)
        usadas[fuente] = sum(1 for a in articulos if r.search(norm(a['grupo'] + ' | ' + a['nombre'])))
    lineas = ['/*',
              ' * Nombres populares para el buscador: «taco» encuentra los breakers, «rabo de rata» el fusible de',
              ' * expulsión… No cambian los nombres de los artículos ni se muestran: solo amplían la búsqueda.',
              ' * Cada regla: [filtro sobre «subcategoría | nombre» en minúsculas y sin tildes, nombres populares].',
              ' * Fuente: sinonimos.js de la tienda anterior. Generado por herramientas/importar-fichas.py: no editar a mano.',
              ' */',
              'window.MYA = window.MYA || {};',
              'window.MYA.apodos = [']
    filas = []
    for fuente, banderas, apodos in reglas:
        filas.append('  [/%s/%s, %s]' % (fuente, banderas, json.dumps(', '.join(apodos), ensure_ascii=False)))
    lineas.append(',\n'.join(filas))
    lineas.append('];\n')
    APODOS.write_text('\n'.join(lineas), encoding='utf-8')
    return usadas


def escribir_sitemap(articulos, fecha):
    actual = SITEMAP.read_text(encoding='utf-8') if SITEMAP.exists() else ''
    m = re.search(r'<loc>(https?://[^<]+?/)</loc>', actual)
    if not m:
        fallar('sitemap.xml: no se encontró la dirección del sitio en el primer <loc>')
    base = m.group(1)
    urls = [(base + p, fecha) for p in PAGINAS] + [(base + 'productos.html?p=p' + a['codigo'], fecha) for a in articulos]
    xml = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<!-- Generado por herramientas/importar-fichas.py: páginas del sitio y un enlace por producto. -->',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for loc, f in urls:
        xml.append('  <url><loc>%s</loc><lastmod>%s</lastmod></url>' % (loc, f))
    xml.append('</urlset>\n')
    SITEMAP.write_text('\n'.join(xml), encoding='utf-8')
    return len(urls)


def main():
    if len(sys.argv) != 2:
        fallar('uso: python3 herramientas/importar-fichas.py <carpeta de tienda-mya>')
    origen = Path(sys.argv[1]).resolve()
    src = (origen / 'fichas.js').read_text(encoding='utf-8')
    i = src.index('window.FICHAS = ') + len('window.FICHAS = ')
    fuentes, _ = json.JSONDecoder().raw_decode(src, i)
    R, O, ideal = leer_textos(origen)
    articulos = leer_semilla()
    # Fecha de los <lastmod> del sitemap: la de esta importación (regenera el contenido de las fichas),
    # o la de la lista de precios si fuera posterior.
    fecha = max(re.search(r"fechaCatalogo = '(\d{4}-\d{2}-\d{2})'", SEMILLA.read_text(encoding='utf-8')).group(1),
                datetime.date.today().isoformat())

    FICHAS.mkdir(exist_ok=True)
    codigos = {a['codigo'] for a in articulos}
    retiradas = 0
    for f in FICHAS.glob('*.json'):
        if f.stem not in codigos:
            f.unlink()
            retiradas += 1
    docs_ok, quitadas, conteo, peso = {}, [], Counter(), 0
    for a in articulos:
        if not re.match(r'^[A-Za-z0-9-]{1,20}$', a['codigo']):
            fallar('código no válido: ' + a['codigo'])
        out = ficha(a, fuentes.get(a['codigo']), R, O, ideal, origen, docs_ok, quitadas)
        for k in out:
            conteo[k] += 1
        destino = FICHAS / (a['codigo'] + '.json')
        if out:
            datos = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
            peso += len(datos.encode('utf-8'))
            if not destino.exists() or destino.read_text(encoding='utf-8') != datos:
                destino.write_text(datos, encoding='utf-8')
        elif destino.exists():
            destino.unlink()
    usados = {('documentos/' + k.split('/')[-1]) for k, ok in docs_ok.items() if ok}
    for f in DOCS.glob('*') if DOCS.exists() else []:
        if 'documentos/' + f.name not in usados:
            f.unlink()

    reglas = leer_apodos(origen)
    usadas = escribir_apodos(reglas, articulos)
    n_urls = escribir_sitemap(articulos, fecha)

    con_ficha = len(list(FICHAS.glob('*.json')))
    print(f'fichas/: {con_ficha} de {len(articulos)} artículos, {peso / 1024:.0f} KB en total (retiradas: {retiradas})')
    print('  campos:', dict(conteo))
    print(f'  sin ficha en la fuente: {sum(1 for a in articulos if a["codigo"] not in fuentes)}; '
          f'sin descripción corta: {len(articulos) - conteo["d"]}')
    print(f'  filas de certificados vencidos quitadas: {len(quitadas)}')
    for q in quitadas[:10]:
        print('    ', q)
    peso_docs = sum(f.stat().st_size for f in DOCS.glob('*')) if DOCS.exists() else 0
    print(f'documentos/: {len(usados)} archivos, {peso_docs / 1048576:.1f} MB; descartados: {sum(1 for ok in docs_ok.values() if not ok)}')
    print(f'js/apodos.js: {len(reglas)} reglas, {APODOS.stat().st_size / 1024:.1f} KB; sin artículos: {sum(1 for v in usadas.values() if not v)}')
    for fuente, n in usadas.items():
        if not n:
            print('    sin coincidencias:', fuente)
    print(f'sitemap.xml: {n_urls} direcciones')


if __name__ == '__main__':
    main()
