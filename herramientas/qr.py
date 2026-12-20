#!/usr/bin/env python3
"""
Genera el código QR del sitio (PNG y SVG) en docs/material/.

Uso, desde la raíz del proyecto:
    python3 herramientas/qr.py                      # dirección actual del sitio
    python3 herramientas/qr.py https://midominio.com/   # cuando haya dominio propio

Requiere: pip install qrcode pillow
"""
import pathlib
import sys

import qrcode
import qrcode.image.svg

RAIZ = pathlib.Path(__file__).resolve().parent.parent
URL = sys.argv[1] if len(sys.argv) > 1 else 'https://ndresth.github.io/mya-electricos-web/'
SALIDA = RAIZ / 'docs' / 'material'
SALIDA.mkdir(parents=True, exist_ok=True)

qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=20, border=4)
qr.add_data(URL)
qr.make(fit=True)
qr.make_image(fill_color='#17143f', back_color='white').save(SALIDA / 'qr-sitio.png')
qrcode.make(URL, image_factory=qrcode.image.svg.SvgPathImage, border=4,
            error_correction=qrcode.constants.ERROR_CORRECT_M).save(SALIDA / 'qr-sitio.svg')
print('QR para', URL, '→', SALIDA / 'qr-sitio.png', 'y', SALIDA / 'qr-sitio.svg')
