/*
 * Excel de productos para el panel (usa ExcelJS, que se carga solo al usar estos botones).
 *
 * exportar(cat)        → Blob .xlsx con las hojas Productos, Categorías e Instrucciones.
 * leer(archivo, cat)   → { cambios, nuevos, errores, sinCambios, ausentes, filas } sin modificar nada.
 * aplicar(cat, res)    → aplica en cat.productos lo que se revisó en la vista previa.
 *
 * Las columnas se reconocen por su título, así que se pueden reordenar o quitar (la de Producto es obligatoria).
 */
(function () {
  'use strict';
  var MYA = window.MYA, D = MYA.datos;
  var promesa = null;
  var MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

  var COLS = [
    { k: 'id', t: 'ID', w: 13 },
    { k: 'linea', t: 'Categoría', w: 30 },
    { k: 'grupo', t: 'Subcategoría', w: 32 },
    { k: 'nombre', t: 'Producto', w: 42 },
    { k: 'marca', t: 'Marca', w: 20 },
    { k: 'referencia', t: 'Referencia', w: 18 },
    { k: 'unidad', t: 'Unidad de venta', w: 17 },
    { k: 'precio', t: 'Precio (COP)', w: 16 },
    { k: 'agotado', t: 'Agotado', w: 11 },
    { k: 'oculto', t: 'Oculto', w: 10 },
    { k: 'descripcion', t: 'Descripción', w: 55 }
  ];
  var ALIAS = {
    id: 'id', codigo: 'id', categoria: 'linea', linea: 'linea', subcategoria: 'grupo', grupo: 'grupo',
    producto: 'nombre', nombre: 'nombre', marca: 'marca', referencia: 'referencia', ref: 'referencia',
    unidad: 'unidad', unidaddeventa: 'unidad', precio: 'precio', preciocopconiva: 'precio', preciocop: 'precio',
    agotado: 'agotado', oculto: 'oculto', descripcion: 'descripcion'
  };
  var NOMBRES = { linea: 'Categoría', grupo: 'Subcategoría', nombre: 'Nombre', marca: 'Marca', referencia: 'Referencia', unidad: 'Unidad', precio: 'Precio', agotado: 'Agotado', oculto: 'Oculto', descripcion: 'Descripción' };

  function norm(s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
  function clave(s) { return norm(s).replace(/[^a-z0-9]/g, ''); }

  function libreria() {
    if (window.ExcelJS) return Promise.resolve(window.ExcelJS);
    if (!promesa) {
      promesa = new Promise(function (ok, mal) {
        var s = document.createElement('script');
        s.src = 'js/vendor/exceljs.min.js';
        s.onload = function () { ok(window.ExcelJS); };
        s.onerror = function () { promesa = null; mal(new Error('No se pudo cargar el módulo de Excel. Revise la conexión e intente de nuevo.')); };
        document.head.appendChild(s);
      });
    }
    return promesa;
  }

  /* Valor de una celda de ExcelJS como texto */
  function texto(v) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'object') {
      if (v instanceof Date) return v.toISOString().slice(0, 10);
      if (Array.isArray(v.richText)) return v.richText.map(function (r) { return r.text; }).join('');
      if ('result' in v) return texto(v.result);
      if ('text' in v) return texto(v.text);
      if (v.error) return '';
      return '';
    }
    return String(v).trim();
  }
  /* Precio: número, vacío o texto como "$ 10.250", "10250", "10,250.50" */
  function leerPrecio(v) {
    if (v && typeof v === 'object' && 'result' in v) v = v.result;
    if (v === null || v === undefined || v === '') return { ok: true, valor: null };
    if (typeof v === 'number') return isFinite(v) && v >= 0 ? { ok: true, valor: Math.round(v) } : { ok: false };
    var t = texto(v).replace(/\$|cop|\s/gi, '');
    if (!t) return { ok: true, valor: null };
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, '');
    else t = t.replace(',', '.');
    var n = Number(t);
    return isFinite(n) && n >= 0 ? { ok: true, valor: Math.round(n) } : { ok: false };
  }
  function leerSiNo(v) {
    var t = norm(texto(v));
    if (['si', 's', 'x', '1', 'true', 'verdadero', 'yes'].indexOf(t) !== -1) return { ok: true, valor: true };
    if (['no', 'n', '0', 'false', 'falso', ''].indexOf(t) !== -1) return { ok: true, valor: false };
    return { ok: false };
  }

  function ordenCatalogo(cat) {
    var pos = {};
    cat.lineas.forEach(function (l, i) { l.grupos.forEach(function (g, k) { pos[l.id + '|' + g.nombre] = i * 1000 + k; }); });
    return cat.productos.map(function (p, n) { return { p: p, n: n, o: pos[p.linea + '|' + p.grupo] }; })
      .sort(function (a, b) { return (a.o === undefined ? 1e9 : a.o) - (b.o === undefined ? 1e9 : b.o) || a.n - b.n; })
      .map(function (x) { return x.p; });
  }

  var excel = {
    COLS: COLS,

    exportar: function (cat) {
      return libreria().then(function (ExcelJS) {
        var wb = new ExcelJS.Workbook();
        wb.creator = 'Panel M&A Eléctricos e Ingeniería';
        wb.created = new Date();
        var nombreLinea = {};
        cat.lineas.forEach(function (l) { nombreLinea[l.id] = l.nombre; });

        var ws = wb.addWorksheet('Productos', { views: [{ state: 'frozen', ySplit: 1 }] });
        ws.columns = COLS.map(function (c) { return { header: c.t, key: c.k, width: c.w }; });
        ordenCatalogo(cat).forEach(function (p) {
          ws.addRow({
            id: p.id, linea: nombreLinea[p.linea] || p.linea, grupo: p.grupo, nombre: p.nombre, marca: p.marca,
            referencia: p.referencia, unidad: p.unidad, precio: p.precio === null ? null : p.precio,
            agotado: p.agotado ? 'Sí' : 'No', oculto: p.oculto ? 'Sí' : 'No', descripcion: p.descripcion
          });
        });
        var cab = ws.getRow(1);
        cab.height = 22;
        cab.eachCell(function (c) {
          c.font = { bold: true, color: { argb: 'FFFFFFFF' } };
          c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF25215F' } };
          c.alignment = { vertical: 'middle' };
        });
        ws.autoFilter = { from: 'A1', to: 'K1' };
        ws.getColumn('precio').numFmt = '#,##0';
        ws.getColumn('referencia').numFmt = '@';   /* texto: los códigos como 00808 conservan los ceros */
        ws.getColumn('id').font = { color: { argb: 'FF6B7080' } };

        /* Listas para elegir con clic */
        var listas = wb.addWorksheet('Listas', { state: 'hidden' });
        cat.lineas.forEach(function (l, i) { listas.getCell(i + 1, 1).value = l.nombre; });
        var filas = Math.max(ws.rowCount, 2) + 300;
        for (var r = 2; r <= filas; r++) {
          ws.getCell(r, 2).dataValidation = { type: 'list', allowBlank: true, formulae: ['Listas!$A$1:$A$' + Math.max(1, cat.lineas.length)] };
          ws.getCell(r, 9).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Sí,No"'] };
          ws.getCell(r, 10).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Sí,No"'] };
          ws.getCell(r, 8).dataValidation = { type: 'decimal', operator: 'greaterThanOrEqual', allowBlank: true, formulae: [0],
            showErrorMessage: true, errorTitle: 'Precio no válido', error: 'Escriba solo el número, sin puntos ni signo $.' };
        }

        var wc = wb.addWorksheet('Categorías', { views: [{ state: 'frozen', ySplit: 1 }] });
        wc.columns = [{ header: 'Categoría', key: 'l', width: 34 }, { header: 'Subcategoría', key: 'g', width: 40 }, { header: 'Visible en el sitio', key: 'v', width: 18 }];
        cat.lineas.forEach(function (l) {
          l.grupos.forEach(function (g) { wc.addRow({ l: l.nombre, g: g.nombre, v: l.oculta || g.oculta ? 'No' : 'Sí' }); });
        });
        wc.getRow(1).font = { bold: true };

        var wi = wb.addWorksheet('Instrucciones');
        wi.getColumn(1).width = 110;
        [
          'CÓMO USAR ESTE ARCHIVO',
          '',
          '1. Cambie lo que necesite en la hoja «Productos» y guarde el archivo en formato Excel (.xlsx).',
          '2. En el panel de administración, pestaña «Excel y respaldo», pulse «Subir Excel…» y elija el archivo.',
          '3. El panel muestra todos los cambios antes de guardarlos. Revíselos y pulse «Aplicar cambios».',
          '',
          'REGLAS',
          '• No modifique la columna ID: así el panel sabe qué producto es cada fila.',
          '• Precio: el valor en pesos, solo el número (ejemplo: 10250). Vacío = «Precio por cotización».',
          '• Agotado y Oculto: Sí o No.',
          '• Producto nuevo: agregue una fila con el ID vacío y escriba la categoría y la subcategoría exactamente como aparecen en la hoja «Categorías».',
          '• Borrar una fila no elimina el producto. Para quitarlo del sitio escriba Sí en la columna Oculto.',
          '• Puede ordenar y filtrar las filas; el orden del archivo no cambia el orden del catálogo.',
          '• Si un precio cambia a más del doble o a menos de la mitad, el panel lo marca para que lo revise.',
          '',
          'Archivo generado el ' + new Date().toLocaleString('es-CO') + '.'
        ].forEach(function (t, i) {
          var c = wi.getCell(i + 1, 1);
          c.value = t;
          if (t === 'CÓMO USAR ESTE ARCHIVO' || t === 'REGLAS') c.font = { bold: true, size: 13, color: { argb: 'FF25215F' } };
          c.alignment = { wrapText: true, vertical: 'top' };
        });

        return wb.xlsx.writeBuffer().then(function (buf) { return new Blob([buf], { type: MIME }); });
      });
    },

    leer: function (archivo, cat) {
      return Promise.all([libreria(), archivo.arrayBuffer()]).then(function (r) {
        var ExcelJS = r[0], wb = new ExcelJS.Workbook();
        return wb.xlsx.load(r[1]).catch(function () {
          throw new Error('No se pudo abrir el archivo. Debe ser un Excel (.xlsx); si lo tiene en otro formato, ábralo en Excel y guárdelo como «Libro de Excel».');
        }).then(function () { return analizar(wb, cat); });
      });
    },

    aplicar: function (cat, res) {
      res.cambios.forEach(function (c) { Object.keys(c.valores).forEach(function (k) { c.p[k] = c.valores[k]; }); });
      res.nuevos.forEach(function (n) { cat.productos.push(D.limpiar(n)); });
    }
  };

  function analizar(wb, cat) {
    var ws = wb.getWorksheet('Productos') || wb.worksheets.filter(function (w) { return w.state !== 'hidden'; })[0];
    if (!ws) throw new Error('El archivo no tiene hojas con datos.');
    var columnas = {};
    ws.getRow(1).eachCell(function (c, n) {
      var k = ALIAS[clave(texto(c.value))];
      if (k && !columnas[k]) columnas[k] = n;
    });
    if (!columnas.nombre) throw new Error('No se encontró la columna «Producto» en la primera fila. Use el Excel que descarga el panel.');

    var porIdx = {};
    cat.productos.forEach(function (p) { porIdx[p.id] = p; });
    var lineasPorNombre = {};
    cat.lineas.forEach(function (l) { lineasPorNombre[clave(l.nombre)] = l; lineasPorNombre[clave(l.id)] = l; });

    var res = { cambios: [], nuevos: [], errores: [], sinCambios: 0, ausentes: 0, filas: 0 };
    var vistos = {};
    var nFilas = ws.rowCount;
    for (var f = 2; f <= nFilas; f++) {
      var fila = ws.getRow(f);
      var celda = function (k) { return columnas[k] ? fila.getCell(columnas[k]).value : undefined; };
      var hay = Object.keys(columnas).some(function (k) { return texto(celda(k)) !== ''; });
      if (!hay) continue;
      res.filas++;
      var errores = [];
      var id = texto(celda('id'));
      var p = id ? porIdx[id] : null;
      if (id && !p) { res.errores.push({ fila: f, msg: 'El ID «' + id + '» no existe en el catálogo. Para un producto nuevo deje el ID vacío.' }); continue; }
      if (id && vistos[id]) { res.errores.push({ fila: f, msg: 'El ID «' + id + '» aparece repetido (también en la fila ' + vistos[id] + ').' }); continue; }
      if (id) vistos[id] = f;

      var v = {};
      var nombre = texto(celda('nombre'));
      if (!nombre) errores.push('falta el nombre del producto');
      else v.nombre = nombre.slice(0, 120);
      ['marca', 'referencia', 'unidad'].forEach(function (k) { if (columnas[k]) v[k] = texto(celda(k)).slice(0, k === 'unidad' ? 30 : 60); });
      if (columnas.descripcion) v.descripcion = texto(celda('descripcion')).slice(0, 600);
      if (columnas.precio) {
        var pr = leerPrecio(celda('precio'));
        if (pr.ok) v.precio = pr.valor; else errores.push('el precio «' + texto(celda('precio')) + '» no es un número');
      }
      ['agotado', 'oculto'].forEach(function (k) {
        if (!columnas[k]) return;
        var sn = leerSiNo(celda(k));
        if (sn.ok) v[k] = sn.valor; else errores.push(NOMBRES[k] + ' debe ser Sí o No');
      });
      /* Categoría y subcategoría */
      var tl = texto(celda('linea')), tg = texto(celda('grupo'));
      if (tl || tg || !p) {
        var l = lineasPorNombre[clave(tl || (p && p.linea))];
        if (!l) errores.push(tl ? 'la categoría «' + tl + '» no existe' : 'falta la categoría');
        else {
          var gNombre = tg || (p && p.linea === l.id ? p.grupo : '');
          var g = l.grupos.filter(function (x) { return clave(x.nombre) === clave(gNombre); })[0];
          if (!g) errores.push(gNombre ? 'la subcategoría «' + gNombre + '» no existe en «' + l.nombre + '»' : 'falta la subcategoría');
          else { v.linea = l.id; v.grupo = g.nombre; }
        }
      }
      if (errores.length) { res.errores.push({ fila: f, msg: 'Fila ' + f + (nombre ? ' («' + nombre + '»)' : '') + ': ' + errores.join('; ') + '.' }); continue; }

      if (!p) {
        v.id = 'n' + Date.now().toString(36) + f.toString(36) + Math.random().toString(36).slice(2, 5);
        v.foto = '';
        res.nuevos.push(v);
        continue;
      }
      var difs = [], valores = {};
      Object.keys(v).forEach(function (k) {
        var antes = p[k], despues = v[k];
        if (k === 'precio' ? antes === despues : String(antes) === String(despues)) return;
        valores[k] = despues;
        var d = { k: k, antes: antes, despues: despues };
        if (k === 'precio' && antes !== null && despues !== null && antes > 0) {
          d.variacion = (despues - antes) / antes;
          d.grande = despues > antes * 2 || despues < antes / 2;
        }
        difs.push(d);
      });
      if (difs.length) res.cambios.push({ p: p, fila: f, difs: difs, valores: valores });
      else res.sinCambios++;
    }
    res.ausentes = cat.productos.filter(function (p) { return !vistos[p.id]; }).length;
    return res;
  }

  excel.nombres = NOMBRES;
  MYA.excel = excel;
})();
