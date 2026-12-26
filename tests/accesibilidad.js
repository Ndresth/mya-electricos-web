/*
 * Revisión de accesibilidad (WCAG 2.2 AA y buenas prácticas) con axe-core en escritorio y celular.
 * Requisitos: npm i -D playwright axe-core. Uso: node tests/servidor.js &  y luego  node tests/accesibilidad.js
 * Termina con código 1 si encuentra problemas.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const axe = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
let problemas = 0;
(async () => {
  const U = 'http://localhost:8766/mya-electricos-web/';
  const b = await chromium.launch();
  const paginas = [['inicio', ''], ['productos', 'productos.html'], ['ficha', 'productos.html?p=p03161'], ['ficha con opciones y ficha técnica', 'productos.html?p=p00808'],
    ['privacidad', 'privacidad.html'], ['términos y PQR', 'terminos.html'], ['404', 'x/y'], ['panel', 'admin.html']];
  for (const [w, h] of [[1366, 900], [390, 844]]) {
    for (const [n, ruta] of paginas) {
      const c = await b.newContext({ viewport: { width: w, height: h } });
      await c.addInitScript(() => { Object.defineProperty(window, 'MYA_FIREBASE', { get: () => null, set() {} }); try { localStorage.setItem('mya-cookies', 'no'); } catch (e) {} });
      const p = await c.newPage();
      await p.goto(U + ruta); await p.waitForTimeout(900);
      await p.evaluate(() => document.querySelectorAll('#ficha details').forEach((d) => { d.open = true; }));   /* revisa también lo plegado de la ficha */
      await p.addScriptTag({ content: axe });
      const r = await p.evaluate(async () => {
        const res = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
        return res.violations.map((v) => ({ id: v.id, impacto: v.impact, n: v.nodes.length, ej: v.nodes.slice(0, 3).map((x) => x.target.join(' ') + (x.failureSummary ? ' :: ' + x.failureSummary.split('\n').slice(1, 2).join(' ') : '')) }));
      });
      console.log('\n== ' + n + ' ' + w + ': ' + (r.length ? r.length + ' tipos de problema' : 'sin problemas'));
      problemas += r.length;
      r.forEach((v) => console.log('  [' + v.impacto + '] ' + v.id + ' x' + v.n + '\n     ' + v.ej.join('\n     ')));
      await c.close();
    }
  }
  await b.close();
  process.exit(problemas ? 1 : 0);
})();
