#!/usr/bin/env python3
"""
Genera docs/Manual-panel-MA.pdf a partir de docs/MANUAL-ADMIN.md (con portada, índice y capturas).

Uso, desde la raíz del proyecto:
    python3 herramientas/manual-pdf.py

Requiere: pip install markdown  ·  Google Chrome, Chromium o Edge instalado
(si no lo encuentra, indique la ruta con la variable CHROME_PATH).
"""
import datetime
import html
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

import markdown

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ORIGEN = RAIZ / 'docs' / 'MANUAL-ADMIN.md'
SALIDA = RAIZ / 'docs' / 'Manual-panel-MA.pdf'
SITIO = 'https://ndresth.github.io/mya-electricos-web/'
MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre',
         'octubre', 'noviembre', 'diciembre']

CSS = """
@font-face { font-family: 'Open Sans'; src: url('../fuentes/open-sans-latin.woff2') format('woff2');
  font-weight: 300 800; font-display: block; }
@page { size: A4; margin: 18mm 16mm 20mm;
  @bottom-left { content: 'Manual del panel · M&A Eléctricos e Ingeniería'; font: 8.5pt 'Open Sans', sans-serif; color: #6b6f80; }
  @bottom-right { content: 'Página ' counter(page) ' de ' counter(pages); font: 8.5pt 'Open Sans', sans-serif; color: #6b6f80; } }
@page :first { @bottom-left { content: none; } @bottom-right { content: none; } }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font: 10.5pt/1.55 'Open Sans', sans-serif; color: #24263a; }
.portada { height: 255mm; display: flex; flex-direction: column; break-after: page; }
.portada img { width: 62mm; }
.portada .banda { height: 3mm; background: linear-gradient(90deg, #17143f 0 60%, #f39200 60%); margin: 14mm 0 16mm; }
.portada h1 { font-size: 30pt; line-height: 1.1; color: #17143f; margin: 0 0 4mm; font-weight: 800; }
.portada .sub { font-size: 13pt; color: #155d98; margin: 0 0 10mm; font-weight: 600; }
.portada .intro p { margin: 0 0 2mm; max-width: 150mm; }
.indice { margin-top: 12mm; border-left: 1.2mm solid #f39200; padding: 1mm 0 1mm 6mm; }
.indice h2 { font-size: 11pt; text-transform: uppercase; letter-spacing: .08em; color: #6b6f80; margin: 0 0 3mm;
  border: 0; padding: 0; }
.indice ol { margin: 0; padding-left: 5mm; columns: 2; column-gap: 10mm; }
.indice li { margin: 0 0 1.5mm; }
.ficha { margin-top: auto; display: grid; grid-template-columns: auto 1fr; gap: 1.5mm 6mm; font-size: 9.5pt;
  background: #f2f5fa; border-radius: 3mm; padding: 6mm 7mm; }
.ficha dt { font-weight: 700; color: #17143f; } .ficha dd { margin: 0; }
main h2 { font-size: 16pt; color: #17143f; margin: 9mm 0 3mm; padding-bottom: 1.5mm; border-bottom: .6mm solid #e3e7ef;
  break-after: avoid; }
main h2:first-child { margin-top: 0; }
main h3 { font-size: 12pt; color: #155d98; margin: 6mm 0 1.5mm; break-after: avoid; }
p { margin: 0 0 2.5mm; } ul, ol { margin: 0 0 3mm; padding-left: 6mm; } li { margin-bottom: 1mm; }
strong { color: #17143f; }
code { font: 9pt/1.3 ui-monospace, Consolas, monospace; background: #eef1f6; padding: .3mm 1.2mm; border-radius: 1mm; }
table { width: 100%; border-collapse: collapse; margin: 2mm 0 4mm; font-size: 9.5pt; break-inside: avoid; }
th { background: #17143f; color: #fff; text-align: left; font-weight: 600; }
th, td { padding: 1.8mm 2.5mm; border: .25mm solid #d5dae4; vertical-align: top; }
tr:nth-child(even) td { background: #f7f8fb; }
figure { margin: 3mm 0 5mm; break-inside: avoid; text-align: center; }
figure img { max-width: 100%; max-height: 118mm; border: .3mm solid #d5dae4; border-radius: 1.5mm;
  box-shadow: 0 1mm 3mm rgba(23, 20, 63, .12); }
figure.angosta img { max-width: 62%; }
figcaption { font-size: 8.5pt; color: #6b6f80; margin-top: 1.5mm; }
"""


def buscar_navegador():
    candidatos = [os.environ.get('CHROME_PATH', '')]
    candidatos += [shutil.which(n) or '' for n in ('google-chrome', 'chromium', 'chromium-browser', 'chrome', 'msedge')]
    candidatos += [r'C:\Program Files\Google\Chrome\Application\chrome.exe',
                   r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
                   '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
    for c in candidatos:
        if c and os.path.isfile(c):
            return c
    sys.exit('No encontré Chrome, Chromium ni Edge. Indique la ruta con la variable CHROME_PATH.')


def normalizar_listas(texto):
    """El Markdown de GitHub acepta listas pegadas a un párrafo y sublistas con 2 o 3 espacios;
    python-markdown necesita una línea en blanco antes y 4 espacios. Se ajusta sin tocar el archivo."""
    item = re.compile(r'^(\s*)([-*]|\d+\.)\s')
    salida, previa = [], ''
    for linea in texto.split('\n'):
        m = item.match(linea)
        if m:
            sangria = len(m.group(1))
            if 0 < sangria < 4:
                linea = '    ' + linea.lstrip()
            elif sangria == 0 and previa.strip() and not item.match(previa) and not previa.startswith(' '):
                salida.append('')
        salida.append(linea)
        previa = linea
    return '\n'.join(salida)


def main():
    texto = normalizar_listas(ORIGEN.read_text(encoding='utf-8'))
    cuerpo = markdown.markdown(texto, extensions=['tables', 'sane_lists'], output_format='html')

    titulo = re.search(r'<h1>(.*?)</h1>', cuerpo).group(1)
    cuerpo = re.sub(r'<h1>.*?</h1>', '', cuerpo, count=1)
    corte = cuerpo.index('<h2>')
    intro, cuerpo = cuerpo[:corte], cuerpo[corte:]
    secciones = re.findall(r'<h2>(?:\d+\.\s*)?(.*?)</h2>', cuerpo)
    # «Encargado técnico: …» pasa del final del manual a la ficha de la portada.
    soporte = re.search(r'<p>Encargado técnico:\s*(.*?)\.?</p>', cuerpo)
    fila_soporte = ''
    if soporte:
        cuerpo = cuerpo.replace(soporte.group(0), '')
        fila_soporte = '<dt>Soporte técnico</dt><dd>%s</dd>' % soporte.group(1)

    numero = [0]

    def figura(m):
        numero[0] += 1
        alt, src = html.unescape(m.group(1)), m.group(2)
        clase = ' class="angosta"' if 'editor' in src else ''
        return ('<figure%s><img src="%s" alt="%s"><figcaption>Figura %d. %s</figcaption></figure>'
                % (clase, src, html.escape(alt), numero[0], html.escape(alt)))

    cuerpo = re.sub(r'<p><img alt="([^"]*)" src="([^"]+)"\s*/?></p>', figura, cuerpo)

    hoy = datetime.date.today()
    pagina = f"""<!doctype html><html lang="es"><head><meta charset="utf-8">
<title>{titulo}</title><style>{CSS}</style></head><body>
<section class="portada">
  <img src="../img/logo.webp" alt="M&amp;A Eléctricos e Ingeniería">
  <div class="banda"></div>
  <h1>{titulo}</h1>
  <p class="sub">Catálogo web · M&amp;A Eléctricos e Ingeniería S.A.S.</p>
  <div class="intro">{intro}</div>
  <nav class="indice"><h2>Contenido</h2><ol>{''.join('<li>%s</li>' % s for s in secciones)}</ol></nav>
  <dl class="ficha">
    <dt>Sitio</dt><dd>{SITIO}</dd>
    <dt>Panel</dt><dd>{SITIO}admin.html</dd>
    <dt>WhatsApp</dt><dd>(301) 870 4924</dd>
    {fila_soporte}
    <dt>Versión</dt><dd>{MESES[hoy.month - 1]} de {hoy.year}</dd>
  </dl>
</section>
<main>{cuerpo}</main>
</body></html>"""

    # El HTML temporal va dentro de docs/ para que las rutas img/… y ../img/… funcionen.
    with tempfile.NamedTemporaryFile('w', suffix='.html', dir=RAIZ / 'docs', delete=False, encoding='utf-8') as f:
        f.write(pagina)
        temporal = pathlib.Path(f.name)
    try:
        subprocess.run([buscar_navegador(), '--headless', '--no-sandbox', '--disable-gpu', '--no-pdf-header-footer',
                        '--run-all-compositor-stages-before-draw', '--virtual-time-budget=5000',
                        '--disable-background-networking', '--disable-component-update',
                        '--print-to-pdf=' + str(SALIDA), temporal.as_uri()],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    finally:
        temporal.unlink(missing_ok=True)
    print('Listo:', SALIDA.relative_to(RAIZ), f'({SALIDA.stat().st_size // 1024} KB)')


if __name__ == '__main__':
    main()
