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
  ok(await p.locator('#destacados .dest').count() === 9, 'inicio: 9 destacados con producto real');
  ok(await ancho(p) <= 1366, 'inicio: sin desborde horizontal en escritorio');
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
  await p.click('#ver-mas'); await espera(150);
  ok(await p.locator('.prod').count() === 48, 'catálogo: «Ver más» muestra 24 más');
  await p.goto(U + 'productos.html#cables'); await espera(300);
  ok(await p.locator('.prod').count() === 21, 'catálogo: la categoría Cables tiene 21 productos');
  await p.fill('#q', 'cinta aislante'); await espera(200);
  ok((await p.textContent('#cat-titulo')).includes('cinta aislante') && await p.locator('.prod').count() >= 3, 'catálogo: búsqueda por varias palabras');
  await c.close();

  /* celular */
  c = await nuevoContexto({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true });
  p = await c.newPage(); vigilar(p, 'celular');
  for (const ruta of ['', 'productos.html', 'productos.html?p=p133', 'privacidad.html', 'terminos.html', 'ruta/que/no/existe']) {
    await p.goto(U + ruta); await espera(500);
    ok(await ancho(p) <= 390, 'celular: sin desborde en «' + (ruta || 'inicio') + '»');
  }
  await p.goto(U + 'productos.html?p=p133'); await p.waitForSelector('#ficha[open]');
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
  ok((await adm.textContent('#a-cuenta')).startsWith('175 de 175'), 'panel: 175 productos');

  /* precio en la fila */
  await adm.fill('#a-buscar', 'breaker de riel');
  const filaRiel = adm.locator('.adm-fila[data-id="p133"]');
  await filaRiel.locator('input[data-campo=precio]').fill('18500');
  ok((await filaRiel.locator('.c-fmt').textContent()) === '$ 18.500', 'panel: muestra el precio con formato mientras se escribe');
  await filaRiel.locator('input[data-campo=precio]').blur(); await espera(300);
  ok(/guardad/.test(await adm.textContent('#guardado')), 'panel: guarda el precio');

  /* nuevo producto con foto (margen blanco que se recorta) */
  const png = path.join(SALIDA, 'foto-prueba.png');
  const pg = await c.newPage();
  await pg.setContent('<canvas id="c" width="900" height="600"></canvas><script>const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,900,600);x.fillStyle="#e67e22";x.fillRect(350,200,200,160);</script>');
  fs.writeFileSync(png, Buffer.from((await pg.evaluate(() => document.getElementById('c').toDataURL('image/png'))).split(',')[1], 'base64'));
  await pg.close();
  await adm.click('#nuevo');
  await adm.fill('#e-nombre', 'Breaker totalizador 3x100A');
  await adm.selectOption('#e-linea', 'breakers');
  await adm.fill('#e-marca', 'Schneider Electric'); await adm.fill('#e-ref', 'EZC100N3100'); await adm.fill('#e-precio', '185000'); await adm.fill('#e-unidad', 'Unidad');
  await adm.setInputFiles('#e-foto', png); await adm.waitForSelector('#e-vista:not([hidden])');
  const recorte = await adm.evaluate(() => new Promise((r) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const px = (a, b) => x.getImageData(a, b, 1, 1).data; const o = px(150, 400), e = px(20, 20); r({ w: i.width, h: i.height, naranja: o[0] > 200 && o[1] < 170 && o[2] < 120, blanco: e[0] > 245 && e[1] > 245 && e[2] > 245 }); }; i.src = document.getElementById('e-vista').src; }));
  ok(recorte.w === 800 && recorte.h === 800 && recorte.naranja && recorte.blanco, 'fotos: recorta el blanco sobrante y centra en 800×800');
  await adm.click('#ed-guardar'); await espera(400);
  ok((await adm.textContent('#guardado')).includes('creado'), 'panel: crea un producto nuevo con foto');

  /* duplicar y acciones en lote */
  await adm.fill('#a-buscar', 'totalizador'); await espera(100);
  await adm.locator('#filas .adm-fila').first().locator('[data-acc=duplicar]').click();
  await adm.click('#ed-cancelar'); await espera(200);
  ok(await adm.locator('#filas .adm-fila').count() === 2, 'panel: duplica un producto');
  await adm.fill('#a-buscar', 'breaker'); await espera(100);
  await adm.locator('#filas .adm-fila[data-id="p132"] [data-sel]').check();
  await adm.locator('#filas .adm-fila[data-id="p134"] [data-sel]').check();
  ok((await adm.textContent('#lote-n')) === '2 seleccionados', 'lote: cuenta la selección');
  await adm.click('[data-lote="agotado"]'); await espera(300);
  ok(await adm.locator('.adm-fila[data-id="p132"] [data-campo=agotado]').isChecked(), 'lote: marca agotados');

  /* categorías */
  await adm.click('#tab-categorias'); await adm.waitForSelector('.adm-linea');
  const breakers = adm.locator('.adm-linea', { has: adm.locator('input.l-nombre[value="Breakers"]') });
  const gInput = breakers.locator('input[data-campo="g-nombre"]').first();
  await gInput.fill('Breakers residenciales'); await gInput.blur(); await espera(300);
  ok((await adm.textContent('#guardado')).includes('renombrada'), 'categorías: renombra una subcategoría');
  await breakers.locator('[data-acc="l-eliminar"]').click(); await espera(150);
  ok((await adm.textContent('#guardado')).includes('tiene'), 'categorías: no deja borrar una categoría con productos');
  const extractores = adm.locator('.adm-linea', { has: adm.locator('input.l-nombre[value="Extractores y motores"]') });
  await extractores.locator('[data-campo="l-oculta"]').check(); await espera(300);

  /* destacados */
  await adm.click('#tab-inicio'); await adm.waitForSelector('#dest-lista li');
  await adm.locator('#dest-lista li').first().locator('[data-acc="quitar"]').click(); await espera(150);
  await adm.fill('#dest-buscar', 'totalizador'); await adm.locator('#dest-resultados [data-agregar]').first().click(); await espera(250);
  ok((await adm.locator('#dest-lista li').count()) === 9 && (await adm.textContent('#dest-lista')).includes('totalizador'), 'inicio: quita y agrega destacados');

  /* el sitio público refleja los cambios */
  const pub = await c.newPage(); vigilar(pub, 'público');
  await pub.goto(U + 'productos.html?p=p133'); await pub.waitForSelector('#ficha[open]');
  ok((await pub.textContent('#ficha-precio')).includes('18.500'), 'público: muestra el precio guardado');
  ok(await pub.evaluate(() => { const g = JSON.parse(localStorage.getItem('mya-demo-v2')).productos.find((x) => x.id === 'p133').grupo; return g === 'Breakers residenciales'; }) && await pub.isVisible('#ficha[open]'),
    'público: el producto sigue la subcategoría renombrada y sigue visible');
  await pub.goto(U + 'productos.html'); await espera(400);
  ok(!(await pub.textContent('#cat-lista')).includes('Extractores'), 'público: la categoría oculta no aparece');
  await pub.goto(U + 'productos.html#breakers'); await espera(400);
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
  ok(ws.actualRowCount === 178 && wb.getWorksheet('Instrucciones') && wb.getWorksheet('Categorías'), 'excel: descarga 177 productos con hojas de ayuda');
  ws.eachRow((fila, n) => {
    if (n === 1) return;
    const id = fila.getCell(1).value;
    if (id === 'p161') { fila.getCell(8).value = 3200; fila.getCell(7).value = 'Metro'; fila.getCell(5).value = 'Centelsa'; }
    if (id === 'p133') fila.getCell(8).value = 185000;                 /* cambio grande: debe marcarse */
    if (id === 'p016') fila.getCell(9).value = 'quizás';               /* error de validación */
  });
  ws.addRow(['', 'Iluminación LED', 'Reflectores', 'Reflector LED 150W', 'Sylvania', 'RF150', 'Unidad', '$ 95.000', 'No', 'No', '']);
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
  ok(r.version === 3 && r.productos.length === 178 && r.lineas.length === 13 && Object.keys(r.fotos).length === 1, 'respaldo: incluye productos, categorías, destacados y la foto subida');
  await adm.click('#tab-productos'); await adm.fill('#a-buscar', 'reflector 150w'); await espera(100);
  await adm.locator('#filas .adm-fila').first().locator('[data-acc=borrar]').click(); await espera(300);
  await adm.click('#tab-herramientas');
  const descargas = []; adm.on('download', (d) => descargas.push(d.suggestedFilename()));
  await adm.setInputFiles('#restaurar-archivo', archivoResp); await espera(1500);
  ok((await adm.textContent('#guardado')).includes('restaurado') && descargas.some((n) => n.startsWith('respaldo-antes-de-restaurar')), 'respaldo: restaura y antes descarga una copia');

  /* conflicto entre dos pestañas */
  const otra = await c.newPage(); otra.on('dialog', (d) => d.accept());
  await otra.goto(U + 'admin.html'); await otra.waitForSelector('#panel:not([hidden])');
  await otra.click('#tab-productos'); await otra.fill('#a-buscar', 'breaker de riel');
  await otra.locator('.adm-fila[data-id="p133"] input[data-campo=precio]').fill('20000');
  await otra.locator('.adm-fila[data-id="p133"] input[data-campo=precio]').blur(); await espera(300);
  await adm.click('#tab-productos'); await adm.fill('#a-buscar', 'breaker de riel');
  await adm.locator('.adm-fila[data-id="p133"] input[data-campo=precio]').fill('21000');
  await adm.locator('.adm-fila[data-id="p133"] input[data-campo=precio]').blur(); await espera(300);
  ok(await adm.isVisible('#conflicto'), 'conflicto: avisa si otra pestaña guardó antes y no sobrescribe');
  await adm.screenshot({ path: path.join(SALIDA, 'panel-conflicto.png') });
  await c.close();

  /* migración de la caché de la versión anterior */
  c = await nuevoContexto();
  p = await c.newPage(); vigilar(p, 'migración');
  await p.goto(U + 'productos.html');
  await p.evaluate(() => {
    localStorage.clear();
    const viejo = [{ id: 'p133', nombre: 'Breaker de riel', linea: 'breakers', grupo: 'Breakers', foto: '133', precio: 12345, agotado: false, oculto: false }];
    localStorage.setItem('mya-demo-catalogo', JSON.stringify(viejo));
  });
  await p.goto(U + 'productos.html?p=p133'); await p.waitForSelector('#ficha[open]');
  ok((await p.textContent('#ficha-precio')).includes('12.345'), 'migración: lee los datos guardados con la versión anterior');
  await c.close();

  /* ================= Firebase real (solo lectura) ================= */
  if (!SIN_RED) {
    const cr = await b.newContext(); await cr.addInitScript(SIN_ANALITICA);
    const pr = await cr.newPage(); vigilar(pr, 'firebase');
    await pr.goto(U + 'productos.html'); await espera(5000);
    const aviso = await pr.isVisible('#aviso-carga');
    ok(!aviso && (await pr.locator('.prod').count()) === 24, 'firebase: el catálogo carga desde Firestore' + (aviso ? ' (' + await pr.textContent('#aviso-carga') + ')' : ''));
    await cr.close();
  }

  console.log('\nErrores de la consola o de la página:', errores.length ? '\n  ' + errores.join('\n  ') : 'ninguno');
  if (errores.length) fallas++;
  console.log('\n' + (total - (fallas - (errores.length ? 1 : 0))) + ' de ' + total + ' pruebas correctas.');
  await b.close();
  process.exit(fallas ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
