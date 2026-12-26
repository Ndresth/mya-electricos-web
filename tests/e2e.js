/*
 * Pruebas de extremo a extremo del sitio y del panel (modo demostración, sin tocar Firebase),
 * más una lectura real del catálogo en Firebase si hay conexión.
 *
 * Requisitos: Node 18+ y Playwright con Chromium (npm i -D playwright && npx playwright install chromium).
 * Uso:   node tests/servidor.js &      (en otra terminal)
 *        node tests/e2e.js [--sin-red]
 * Las capturas quedan en tests/salida/ (ignorada por git).
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const ExcelJS = require('../js/vendor/exceljs.min.js');

const U = process.env.SITIO || 'http://localhost:8766/mya-electricos-web/';
const SALIDA = path.join(__dirname, 'salida');
const SIN_RED = process.argv.includes('--sin-red');
fs.mkdirSync(SALIDA, { recursive: true });

let fallas = 0, total = 0;
function ok(cond, msg) { total++; if (!cond) fallas++; console.log((cond ? 'OK    ' : 'FALLA ') + msg); }
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const DEMO = () => { Object.defineProperty(window, 'MYA_FIREBASE', { get: () => null, set() {} }); };
const SIN_ANALITICA = () => { Object.defineProperty(window, 'MYA_GA4', { get: () => '', set() {} }); };

(async () => {
  const b = await chromium.launch();
  const errores = [];
  const vigilar = (p, n) => {
    p.on('pageerror', (e) => errores.push(n + ': ' + e.message));
    p.on('console', (m) => { if (m.type() === 'error' && !/404 \(Not Found\)|googletagmanager|ERR_|net::/.test(m.text())) errores.push(n + ' consola: ' + m.text()); });
  };
  const nuevoContexto = async (op = {}) => {
    const c = await b.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, ...op });
    await c.addInitScript(DEMO);
    await c.addInitScript(SIN_ANALITICA);
    await c.route(/googletagmanager\.com/, (r) => r.abort());
    return c;
  };
  const ancho = (p) => p.evaluate(() => document.documentElement.scrollWidth);

  /* ================= Sitio público ================= */
  let c = await nuevoContexto();
  let p = await c.newPage(); vigilar(p, 'inicio');
  await p.goto(U); await p.waitForSelector('#lineas-grid .linea');
  ok(await p.locator('h1').count() === 1, 'inicio: tiene un único h1');
  ok(await p.locator('#lineas-grid .linea').count() === 14, 'inicio: 13 líneas + tarjeta «¿No encuentra…?»');
  ok(await p.locator('#destacados .dest').count() === 12, 'inicio: 12 destacados con producto real');
  ok((await p.textContent('#destacados')).includes('$ 2.800'), 'inicio: los destacados muestran el precio de lista');
  ok(await p.locator('#marcas-linea .ml').count() === 4, 'inicio: 4 tarjetas de marcas por línea');
  ok(await p.evaluate(() => [...document.querySelectorAll('#lineas-grid img')].every((i) => i.src.includes('/img/prod/m/'))), 'inicio: las portadas usan la miniatura');
  ok(await ancho(p) <= 1366, 'inicio: sin desborde horizontal en escritorio');
  ok(await p.evaluate(() => document.documentElement.classList.contains('snap') && getComputedStyle(document.querySelector('.pista')).scrollSnapType.includes('mandatory')),
    'carruseles: el ajuste por tarjetas se activa después de cargar (evita NO_LCP)');
  /* buscador con sugerencias */
  await p.fill('#q', 'breaker riel');
  await p.waitForSelector('#sugerencias:not([hidden]) [role="option"]');
  ok((await p.textContent('#sugerencias')).includes('Breaker de riel'), 'sugerencias: «breaker riel» encuentra «Breaker de riel»');
  await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter');
  await p.waitForURL(/productos\.html\?p=/); await p.waitForSelector('#ficha[open]');
  ok(true, 'sugerencias: Enter abre la ficha del producto');
  ok(await p.locator('#ficha-rel-lista li').count() >= 1, 'ficha: muestra otros productos de la categoría');
  ok(await p.locator('script#ld-producto').count() === 1, 'ficha: agrega datos estructurados de producto');
  await p.keyboard.press('Escape'); await espera(200);
  ok(!p.url().includes('?p='), 'ficha: Escape cierra y limpia la URL');
  /* catálogo */
  await p.goto(U + 'productos.html'); await p.waitForSelector('.prod h3');
  ok(await p.locator('.prod').count() === 24, 'catálogo: muestra 24 productos por página');
  ok(await p.evaluate(() => document.querySelector('.resultados').classList.contains('listo') && getComputedStyle(document.querySelector('.barra-res')).visibility === 'visible'),
    'catálogo: los controles aparecen ya pintados (sin saltos de diseño)');
  await p.click('#ver-mas'); await espera(150);
  ok(await p.locator('.prod').count() === 48, 'catálogo: «Ver más» muestra 24 más');
  ok((await p.textContent('#cuenta')).includes('de 1.531 productos'), 'catálogo: 1.531 productos con separador de miles');
  ok((await p.textContent('.aviso-precio')).includes('sujetos a confirmación') && (await p.textContent('#actualizado')).includes('20 de diciembre de 2026'), 'catálogo: aviso de precios de lista y fecha de la lista');
  await p.goto(U + 'productos.html#cables'); await espera(300);
  ok((await p.textContent('#cuenta')).includes('de 221 productos'), 'catálogo: la categoría Cables tiene 221 productos');
  ok(await p.locator('.refs').count() === 0, 'catálogo: sin recuadro de referencias vacío');
  ok((await p.textContent('#prods')).includes('por metro'), 'catálogo: los cables por metro lo indican');
  await p.goto(U + 'productos.html#conexion-tierra/1'); await espera(300);
  while (await p.isVisible('#ver-mas')) { await p.click('#ver-mas'); await espera(100); }
  const conFoto = await p.$$eval('#prods .prod .img img', ims => ims.map(i => !i.getAttribute('src').startsWith('data:')));
  const primeraSin = conFoto.indexOf(false);
  ok((await p.textContent('#cat-titulo')) === 'Cintas aislantes y termoencogibles' && primeraSin > 0 && conFoto.slice(primeraSin).every(f => !f),
    'catálogo: en la subcategoría, los productos sin foto van al final (' + (conFoto.length - primeraSin) + ' de ' + conFoto.length + ')');
  ok(decodeURIComponent(await p.getAttribute('#prods .prod:last-child .img img', 'src')).includes('Foto no disponible'), 'catálogo: los productos sin foto dicen «Foto no disponible»');
  await p.selectOption('#orden', 'az'); await espera(200);
  const nombresAz = await p.$$eval('#prods .prod h3', hs => hs.map(h => h.textContent));
  const fotosAz = await p.$$eval('#prods .prod .img img', ims => ims.map(i => !i.getAttribute('src').startsWith('data:')));
  ok(nombresAz.every((n, i) => !i || nombresAz[i - 1].localeCompare(n, 'es') <= 0) && fotosAz.indexOf(false) < fotosAz.lastIndexOf(true),
    'catálogo: el orden por nombre no se altera por la foto');
  await p.selectOption('#orden', 'def'); await espera(100);
  await p.fill('#q', 'cinta aislante'); await espera(200);
  ok((await p.textContent('#cat-titulo')).includes('cinta aislante') && await p.locator('.prod').count() >= 3, 'catálogo: búsqueda por varias palabras');
  ok((await p.textContent('.aviso-precio')).includes('IVA incluido'), 'catálogo: el aviso de precios dice «IVA incluido»');
  ok((await p.textContent('#pie-empresa')).includes('901.751.650-8') && (await p.textContent('.pie')).includes('Eléctricos e Ingeniería M&A S.A.S.'), 'pie: NIT y razón social');
  /* buscador: nombres populares, plurales y resultados parecidos */
  const buscarEn = async (q) => { await p.goto(U + 'productos.html?q=' + encodeURIComponent(q)); await p.waitForSelector('.prod h3, #sin-resultados:not([hidden])'); return { cuenta: await p.textContent('#cuenta'), primero: await p.textContent('#prods .prod h3').catch(() => '') }; };
  let rb = await buscarEn('taco');
  ok(/de \d+ productos/.test(rb.cuenta) && Number(rb.cuenta.match(/de ([\d.]+)/)[1].replace('.', '')) >= 80 && rb.primero.startsWith('Breaker'), 'buscador: «taco» encuentra los breakers (' + rb.cuenta + ')');
  rb = await buscarEn('rabo de rata');
  ok(rb.cuenta.includes('de 12 productos') && rb.primero.startsWith('Fusible expulsión'), 'buscador: «rabo de rata» encuentra los 12 fusibles de expulsión');
  rb = await buscarEn('breakers');
  ok(rb.primero.startsWith('Breaker'), 'buscador: el plural «breakers» pone primero los breakers');
  rb = await buscarEn('luces de emergencia');
  ok(rb.cuenta.includes('más parecidos') && /emergencia/i.test(rb.primero), 'buscador: sin coincidencia exacta muestra los más parecidos (' + rb.primero + ')');
  /* ficha: opciones de la misma familia, ficha técnica y título propio */
  await p.goto(U + 'productos.html?p=p00808'); await p.waitForSelector('#ficha[open]');
  ok(await p.title() === 'Alambre THHN/THWN #12 azul Procables | M&A Eléctricos e Ingeniería' && (await p.getAttribute('link[rel=canonical]', 'href')).endsWith('productos.html?p=p00808'), 'ficha: título y enlace canónico propios del producto');
  ok(await p.evaluate(() => getComputedStyle(document.getElementById('ficha-img')).height === '380px'), 'ficha: la foto ocupa un recuadro fijo (sin saltos al cargar)');
  ok(await p.locator('#ficha-var .var-fila').count() === 2 && (await p.textContent('#ficha-var')).includes('Calibre') && (await p.textContent('#ficha-var')).includes('Color'), 'ficha: opciones de calibre y color de la misma familia');
  await p.waitForSelector('#ficha-info:not([hidden]) .fi-tecnica');
  const infoFicha = await p.textContent('#ficha-info');
  ok(infoFicha.includes('Ficha técnica') && infoFicha.includes('12 AWG') && infoFicha.includes('Fuentes') && await p.locator('#ficha-info .fi-docs a').count() >= 1, 'ficha: ficha técnica con fuentes y documento del fabricante');
  ok(!(await p.isHidden('#ficha-rel')) && JSON.parse(await p.textContent('#ld-producto')).description.startsWith('Alambre de cobre'), 'ficha: relacionados y descripción en los datos estructurados');
  await p.click('#ficha-var a.var-op >> nth=0'); await espera(300);
  ok(p.url().includes('?p=p00841') && (await p.textContent('#ficha-nombre')).includes('#14'), 'ficha: elegir otra opción abre ese artículo sin recargar');
  await p.goBack(); await espera(300);
  ok((await p.textContent('#ficha-nombre')).includes('#12'), 'ficha: «atrás» vuelve a la opción anterior');
  await p.keyboard.press('Escape'); await espera(200);
  ok(await p.title() !== 'Alambre THHN/THWN #12 azul Procables | M&A Eléctricos e Ingeniería' && (await p.getAttribute('link[rel=canonical]', 'href')).endsWith('productos.html'), 'ficha: al cerrar vuelven el título y el enlace del catálogo');
  /* PQR en términos: arma el mensaje de WhatsApp */
  await p.addInitScript(() => { window.open = (u) => { window.__abierto = u; return null; }; });
  await p.goto(U + 'terminos.html'); await p.waitForSelector('#form-pqr');
  await p.click('#form-pqr button[type=submit]');
  ok(await p.isVisible('#pqr-error'), 'pqr: exige nombre y mensaje');
  await p.fill('#pqr-nombre', 'Cliente de prueba'); await p.selectOption('#pqr-tipo', 'Reclamo'); await p.fill('#pqr-mensaje', 'Mensaje de prueba');
  await p.click('#form-pqr button[type=submit]');
  const abiertoPqr = decodeURIComponent(await p.evaluate(() => window.__abierto || ''));
  ok(abiertoPqr.startsWith('https://wa.me/573018704924') && abiertoPqr.includes('PQR · Reclamo') && abiertoPqr.includes('Cliente de prueba'), 'pqr: abre WhatsApp con el tipo, el nombre y el mensaje');
  await c.close();

  /* celular */
  c = await nuevoContexto({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true });
  p = await c.newPage(); vigilar(p, 'celular');
  for (const ruta of ['', 'productos.html', 'productos.html?p=p00368', 'privacidad.html', 'terminos.html', 'ruta/que/no/existe']) {
    await p.goto(U + ruta); await espera(500);
    ok(await ancho(p) <= 390, 'celular: sin desborde en «' + (ruta || 'inicio') + '»');
  }
  await p.goto(U + 'productos.html?p=p00368'); await p.waitForSelector('#ficha[open]');
  ok((await p.textContent('#ficha-precio')).includes('13.600') && (await p.textContent('#ficha-tabla')).includes('00368'), 'ficha: precio y referencia de la lista');
  ok(!(await p.isVisible('#ficha-foto-ref')), 'ficha: sin nota cuando la foto es del producto');
  await p.goto(U + 'productos.html?p=p03161'); await p.waitForSelector('#ficha[open]');
  ok(await p.isVisible('#ficha-foto-ref'), 'ficha: «Imagen de referencia» en las fotos genéricas');
  await p.goto(U + 'productos.html?p=p03389'); await p.waitForSelector('#ficha[open]');
  ok(decodeURIComponent(await p.getAttribute('#ficha-img', 'src')).includes('Foto no disponible') && await p.getAttribute('#ficha-img', 'alt') === 'Foto no disponible' &&
    !(await p.isVisible('#ficha-foto-ref')), 'ficha: las fotos excluidas (marca de agua) quedan con «Foto no disponible»');
  await p.screenshot({ path: path.join(SALIDA, 'ficha-celular.png') });
  await p.goto(U + 'otra/ruta/rota'); await espera(400);
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('.cab')).backgroundColor === 'rgb(255, 255, 255)'), '404 anidada: carga los estilos');
  await c.close();

  /* formulario: exige aceptar la política */
  c = await nuevoContexto();
  p = await c.newPage(); vigilar(p, 'formulario');
  await p.addInitScript(() => { window.__abiertos = []; window.open = (u) => { window.__abiertos.push(u); return null; }; });
  await p.goto(U); await p.fill('#f-nombre', 'Ferretería Prueba'); await p.fill('#f-mensaje', '10 rollos de cable #12');
  await p.click('#form-cotizar button[type=submit]'); await espera(200);
  ok((await p.evaluate(() => window.__abiertos.length)) === 0, 'formulario: no envía sin aceptar la política de datos');
  await p.check('#f-acepto'); await p.click('#form-cotizar button[type=submit]'); await espera(200);
  const abierto = await p.evaluate(() => window.__abiertos[0] || '');
  ok(abierto.startsWith('https://wa.me/573018704924') && decodeURIComponent(abierto).includes('Ferretería Prueba'), 'formulario: abre WhatsApp con el mensaje');
  await c.close();

  /* aviso de cookies (con analítica configurada, sin cargar Google) */
  c = await b.newContext(); await c.addInitScript(DEMO); await c.route(/googletagmanager\.com/, (r) => r.abort());
  p = await c.newPage();
  await p.goto(U); await espera(300);
  ok(await p.isVisible('#aviso-cookies'), 'cookies: el aviso aparece en la primera visita');
  ok(await p.evaluate(() => !window.dataLayer), 'cookies: no se carga analítica antes de aceptar');
  await p.click('#aviso-cookies [data-respuesta="si"]'); await espera(200);
  ok(await p.evaluate(() => Array.isArray(window.dataLayer) && !!window.gtag), 'cookies: al aceptar se activa la analítica');
  await p.reload(); await espera(300);
  ok(!(await p.isVisible('#aviso-cookies')), 'cookies: no vuelve a preguntar');
  await c.close();

  /* ================= Panel (modo demostración) ================= */
  c = await nuevoContexto();
  const adm = await c.newPage(); vigilar(adm, 'panel');
  adm.on('dialog', (d) => d.accept());
  await adm.goto(U + 'admin.html'); await adm.waitForSelector('#panel:not([hidden])');
  ok(await adm.isVisible('#aviso-demo'), 'panel: modo demostración visible');
  ok((await adm.textContent('#a-cuenta')).startsWith('1.531 de 1.531'), 'panel: 1.531 productos');
  ok(await adm.isVisible('#incompleto') && (await adm.textContent('#incompleto')).includes('1.531'), 'panel: avisa que el catálogo con precios aún no está guardado');

  /* precio en la fila (el primer guardado escribe el catálogo completo) */
  await adm.fill('#a-buscar', 'breaker 1x20 enchufables');
  const filaRiel = adm.locator('.adm-fila[data-id="p00368"]');
  await filaRiel.locator('input[data-campo=precio]').fill('18500');
  ok((await filaRiel.locator('.c-fmt').textContent()) === '$ 18.500', 'panel: muestra el precio con formato mientras se escribe');
  await filaRiel.locator('input[data-campo=precio]').blur(); await espera(300);
  ok(/guardad/.test(await adm.textContent('#guardado')), 'panel: guarda el precio');
  ok(!(await adm.isVisible('#incompleto')) && await adm.evaluate(() => { const d = JSON.parse(localStorage.getItem('mya-demo-v2')); return d.lineas.length === 13 && d.productos.length === 1531 && d.destacados.length === 12; }),
    'panel: el primer guardado escribe el catálogo completo y quita el aviso');

  /* nuevo producto con foto (margen blanco que se recorta) */
  const png = path.join(SALIDA, 'foto-prueba.png');
  const pg = await c.newPage();
  await pg.setContent('<canvas id="c" width="900" height="600"></canvas><script>const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,900,600);x.fillStyle="#e67e22";x.fillRect(350,200,200,160);</script>');
  fs.writeFileSync(png, Buffer.from((await pg.evaluate(() => document.getElementById('c').toDataURL('image/png'))).split(',')[1], 'base64'));
  await pg.close();
  await adm.click('#nuevo');
  await adm.fill('#e-nombre', 'Breaker totalizador 3x100A');
  await adm.selectOption('#e-linea', 'proteccion-tableros');
  await adm.fill('#e-marca', 'Schneider Electric'); await adm.fill('#e-ref', 'EZC100N3100'); await adm.fill('#e-precio', '185000'); await adm.fill('#e-unidad', 'Unidad');
  await adm.setInputFiles('#e-foto', png); await adm.waitForSelector('#e-vista:not([hidden])');
  const recorte = await adm.evaluate(() => new Promise((r) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const px = (a, b) => x.getImageData(a, b, 1, 1).data; const o = px(150, 400), e = px(20, 20); r({ w: i.width, h: i.height, naranja: o[0] > 200 && o[1] < 170 && o[2] < 120, blanco: e[0] > 245 && e[1] > 245 && e[2] > 245 }); }; i.src = document.getElementById('e-vista').src; }));
  ok(recorte.w === 800 && recorte.h === 800 && recorte.naranja && recorte.blanco, 'fotos: recorta el blanco sobrante y centra en 800×800');
  await adm.click('#ed-guardar'); await espera(400);
  ok((await adm.textContent('#guardado')).includes('creado'), 'panel: crea un producto nuevo con foto');

  /* duplicar y acciones en lote */
  await adm.fill('#a-buscar', 'EZC100N3100'); await espera(100);
  await adm.locator('#filas .adm-fila').first().locator('[data-acc=duplicar]').click();
  await adm.click('#ed-cancelar'); await espera(200);
  ok(await adm.locator('#filas .adm-fila').count() === 2, 'panel: duplica un producto');
  await adm.fill('#a-buscar', 'breaker'); await espera(100);
  await adm.locator('#filas .adm-fila[data-id="p00367"] [data-sel]').check();
  await adm.locator('#filas .adm-fila[data-id="p00455"] [data-sel]').check();
  ok((await adm.textContent('#lote-n')) === '2 seleccionados', 'lote: cuenta la selección');
  await adm.click('[data-lote="agotado"]'); await espera(300);
  ok(await adm.locator('.adm-fila[data-id="p00367"] [data-campo=agotado]').isChecked(), 'lote: marca agotados');

  /* categorías */
  await adm.click('#tab-categorias'); await adm.waitForSelector('.adm-linea');
  const breakers = adm.locator('.adm-linea', { has: adm.locator('input.l-nombre[value="Protección y tableros"]') });
  const gInput = breakers.locator('input[data-campo="g-nombre"]').first();
  await gInput.fill('Breakers residenciales'); await gInput.blur(); await espera(300);
  ok((await adm.textContent('#guardado')).includes('renombrada'), 'categorías: renombra una subcategoría');
  await breakers.locator('[data-acc="l-eliminar"]').click(); await espera(150);
  ok((await adm.textContent('#guardado')).includes('tiene'), 'categorías: no deja borrar una categoría con productos');
  const extractores = adm.locator('.adm-linea', { has: adm.locator('input.l-nombre[value="Ventilación"]') });
  await extractores.locator('[data-campo="l-oculta"]').check(); await espera(300);

  /* destacados */
  await adm.click('#tab-inicio'); await adm.waitForSelector('#dest-lista li');
  await adm.locator('#dest-lista li').first().locator('[data-acc="quitar"]').click(); await espera(150);
  await adm.fill('#dest-buscar', 'EZC100N3100'); await adm.locator('#dest-resultados [data-agregar]').first().click(); await espera(250);
  ok((await adm.locator('#dest-lista li').count()) === 12 && (await adm.textContent('#dest-lista')).includes('totalizador'), 'inicio: quita y agrega destacados');

  /* el sitio público refleja los cambios */
  const pub = await c.newPage(); vigilar(pub, 'público');
  await pub.goto(U + 'productos.html?p=p00368'); await pub.waitForSelector('#ficha[open]');
  ok((await pub.textContent('#ficha-precio')).includes('18.500'), 'público: muestra el precio guardado');
  ok(await pub.evaluate(() => { const g = JSON.parse(localStorage.getItem('mya-demo-v2')).productos.find((x) => x.id === 'p00368').grupo; return g === 'Breakers residenciales'; }) && await pub.isVisible('#ficha[open]'),
    'público: el producto sigue la subcategoría renombrada y sigue visible');
  await pub.goto(U + 'productos.html'); await espera(400);
  ok(!(await pub.textContent('#cat-lista')).includes('Ventilación'), 'público: la categoría oculta no aparece');
  await pub.goto(U + 'productos.html#proteccion-tableros'); await espera(400);
  ok(await pub.locator('.prod.es-agotado').count() >= 2, 'público: los agotados se marcan');
  await pub.check('#f-disp'); await espera(150);
  ok(await pub.locator('.prod.es-agotado').count() === 0, 'catálogo: «Solo disponibles» oculta los agotados');
  await pub.goto(U); await pub.waitForSelector('#destacados .dest');
  ok((await pub.textContent('#destacados')).includes('totalizador'), 'público: el destacado nuevo aparece en el inicio');
  const fotoNueva = await pub.evaluate(() => new Promise((r) => {
    const card = [...document.querySelectorAll('#destacados .dest')].find((d) => d.textContent.includes('totalizador'));
    const img = card.querySelector('img'); card.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' });
    setTimeout(() => r(img.src.slice(0, 15)), 2000);
  }));
  ok(fotoNueva.startsWith('data:image/jp'), 'público: la foto subida se carga al verse');

  /* Excel: descargar, modificar y volver a subir */
  await adm.click('#tab-herramientas');
  const [descarga] = await Promise.all([adm.waitForEvent('download'), adm.click('#excel-bajar')]);
  const xls = path.join(SALIDA, 'productos.xlsx'); await descarga.saveAs(xls);
  const wb = new ExcelJS.Workbook(); await wb.xlsx.load(fs.readFileSync(xls));
  const ws = wb.getWorksheet('Productos');
  ok(ws.actualRowCount === 1534 && wb.getWorksheet('Instrucciones') && wb.getWorksheet('Categorías'), 'excel: descarga 1.533 productos con hojas de ayuda');
  let refTexto = false;
  ws.eachRow((fila, n) => {
    if (n === 1) return;
    const id = fila.getCell(1).value;
    if (id === 'p00808') { fila.getCell(8).value = 3200; fila.getCell(5).value = 'Centelsa'; refTexto = fila.getCell(6).value === '00808'; }
    if (id === 'p00368') fila.getCell(8).value = 185000;               /* cambio grande: debe marcarse */
    if (id === 'p00476') fila.getCell(9).value = 'quizás';             /* error de validación */
  });
  ok(refTexto, 'excel: la referencia conserva los ceros (00808)');
  ws.addRow(['', 'Iluminación', 'Reflectores', 'Reflector LED 150W', 'Sylvania', 'RF150', 'Unidad', '$ 95.000', 'No', 'No', '']);
  fs.writeFileSync(xls, Buffer.from(await wb.xlsx.writeBuffer()));
  await adm.setInputFiles('#excel-archivo', xls); await adm.waitForSelector('#excel-dlg[open]');
  const resumen = await adm.textContent('#excel-resumen');
  ok(/2<\/b> productos con cambios|2 productos con cambios/.test(await adm.innerHTML('#excel-resumen')) && resumen.includes('1 nuevos') && resumen.includes('1 con errores'), 'excel: vista previa con cambios, nuevo y error (' + resumen.trim().slice(0, 90) + '…)');
  ok(await adm.locator('#excel-detalle tr.grande').count() === 1, 'excel: marca el cambio de precio grande');
  await adm.click('#excel-aplicar'); await espera(500);
  ok((await adm.textContent('#guardado')).includes('Excel aplicado'), 'excel: aplica los cambios');
  await pub.goto(U + 'productos.html?q=reflector 150w'); await espera(400);
  ok((await pub.textContent('#prods')).includes('$ 95.000'), 'público: aparece el producto creado desde Excel');

  /* respaldo y restauración */
  const [resp] = await Promise.all([adm.waitForEvent('download'), adm.click('#respaldo')]);
  const archivoResp = path.join(SALIDA, 'respaldo.json'); await resp.saveAs(archivoResp);
  const r = JSON.parse(fs.readFileSync(archivoResp, 'utf8'));
  ok(r.version === 3 && r.productos.length === 1534 && r.lineas.length === 13 && Object.keys(r.fotos).length === 1, 'respaldo: incluye productos, categorías, destacados y la foto subida');
  await adm.click('#tab-productos'); await adm.fill('#a-buscar', 'reflector 150w'); await espera(100);
  await adm.locator('#filas .adm-fila').first().locator('[data-acc=borrar]').click(); await espera(300);
  await adm.click('#tab-herramientas');
  const descargas = []; adm.on('download', (d) => descargas.push(d.suggestedFilename()));
  await adm.setInputFiles('#restaurar-archivo', archivoResp); await espera(1500);
  ok((await adm.textContent('#guardado')).includes('restaurado') && descargas.some((n) => n.startsWith('respaldo-antes-de-restaurar')), 'respaldo: restaura y antes descarga una copia');

  /* conflicto entre dos pestañas */
  const otra = await c.newPage(); otra.on('dialog', (d) => d.accept());
  await otra.goto(U + 'admin.html'); await otra.waitForSelector('#panel:not([hidden])');
  await otra.click('#tab-productos'); await otra.fill('#a-buscar', 'breaker 1x20 enchufables');
  await otra.locator('.adm-fila[data-id="p00368"] input[data-campo=precio]').fill('20000');
  await otra.locator('.adm-fila[data-id="p00368"] input[data-campo=precio]').blur(); await espera(300);
  await adm.click('#tab-productos'); await adm.fill('#a-buscar', 'breaker 1x20 enchufables');
  await adm.locator('.adm-fila[data-id="p00368"] input[data-campo=precio]').fill('21000');
  await adm.locator('.adm-fila[data-id="p00368"] input[data-campo=precio]').blur(); await espera(300);
  ok(await adm.isVisible('#conflicto'), 'conflicto: avisa si otra pestaña guardó antes y no sobrescribe');
  await adm.screenshot({ path: path.join(SALIDA, 'panel-conflicto.png') });
  await c.close();

  /* migración: un catálogo guardado sin categorías (el del brochure) se reemplaza por la lista de precios */
  c = await nuevoContexto();
  p = await c.newPage(); vigilar(p, 'migración');
  await p.goto(U + 'productos.html');
  await p.evaluate(() => {
    localStorage.clear();
    const viejo = [{ id: 'p133', nombre: 'Breaker de riel', linea: 'breakers', grupo: 'Breakers', foto: '133', precio: null, agotado: false, oculto: false }];
    localStorage.setItem('mya-demo-catalogo', JSON.stringify(viejo));
  });
  await p.goto(U + 'productos.html?p=p00368'); await p.waitForSelector('#ficha[open]');
  ok((await p.textContent('#ficha-precio')).includes('13.600') && (await p.textContent('#cuenta')).includes('1.531'), 'migración: el catálogo anterior sin categorías se reemplaza por la lista de precios');
  await c.close();

  /* ================= Firebase real (solo lectura) ================= */
  if (!SIN_RED) {
    const cr = await b.newContext(); await cr.addInitScript(SIN_ANALITICA);
    /* una caché de la versión anterior no debe mostrarse ni quedar guardada */
    await cr.addInitScript(() => {
      if (sessionStorage.getItem('prueba-cache')) return;
      sessionStorage.setItem('prueba-cache', '1');
      localStorage.setItem('mya-cache-v2', JSON.stringify({ productos: [{ id: 'p133', nombre: 'Viejo', linea: 'breakers', grupo: 'Breakers' }], lineas: [{ id: 'breakers', nombre: 'Breakers', grupos: [{ nombre: 'Breakers' }] }], actualizado: 5 }));
    });
    const pr = await cr.newPage(); vigilar(pr, 'firebase');
    let lecturas = 0;
    pr.on('request', (q) => { if (q.url().includes('firestore.googleapis.com')) lecturas++; });
    await pr.goto(U + 'productos.html'); await espera(5000);
    const aviso = await pr.isVisible('#aviso-carga');
    ok(!aviso && (await pr.locator('.prod').count()) === 24, 'firebase: el catálogo carga desde Firestore' + (aviso ? ' (' + await pr.textContent('#aviso-carga') + ')' : ''));
    const llaves = await pr.evaluate(() => Object.keys(localStorage));
    ok(!llaves.includes('mya-cache-v2') && llaves.includes('mya-cache-v3'), 'firebase: borra la caché de la versión anterior');
    await pr.goto(U); await pr.waitForSelector('#destacados .dest:not(.dest-cargando)'); await espera(800);
    ok(lecturas === 1, 'firebase: en los 5 minutos siguientes no vuelve a leer el catálogo (' + lecturas + ' lecturas)');
    await cr.close();
  }

  console.log('\nErrores de la consola o de la página:', errores.length ? '\n  ' + errores.join('\n  ') : 'ninguno');
  if (errores.length) fallas++;
  console.log('\n' + (total - (fallas - (errores.length ? 1 : 0))) + ' de ' + total + ' pruebas correctas.');
  await b.close();
  process.exit(fallas ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
