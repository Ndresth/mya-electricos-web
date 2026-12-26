/*
 * Panel de administración: productos, categorías, destacados del inicio, Excel y respaldo.
 * Todo se guarda en Firebase a través de js/datos.js (o en este navegador en modo demostración).
 */
(function () {
  'use strict';
  var MYA = window.MYA, D = MYA.datos, F = MYA.fotos, X = MYA.excel;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function clon(v) { return JSON.parse(JSON.stringify(v)); }
  /* Sin foto: la misma cámara del sitio, sin texto (en miniaturas de 40–104 px no se leería) */
  var SIN_FOTO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#f5f6f9"/>' +
    '<g fill="none" stroke="#7d8496" stroke-width="5" stroke-linejoin="round"><path d="M34 44h12l6-9h16l6 9h12a6 6 0 0 1 6 6v30a6 6 0 0 1-6 6H34a6 6 0 0 1-6-6V50a6 6 0 0 1 6-6z"/><circle cx="60" cy="65" r="11"/></g></svg>');

  var CAT = null, correoSesion = '', bloqueado = false;
  var sel = {}, mostrarN = 60;
  var guardado = $('#guardado');

  /* ================= Utilidades del catálogo ================= */
  function linea(id) { return CAT.lineas.filter(function (l) { return l.id === id; })[0]; }
  function ubicar(p) {
    for (var i = 0; i < CAT.lineas.length; i++) {
      var l = CAT.lineas[i];
      if (l.id !== p.linea) continue;
      for (var k = 0; k < l.grupos.length; k++) if (l.grupos[k].nombre === p.grupo) return { l: l, g: l.grupos[k], li: i, k: k };
    }
    return null;
  }
  function porId(id) { return CAT.productos.filter(function (p) { return p.id === id; })[0]; }
  function esGenerica(ref) { return D.fotoGenerica(ref); }
  function nuevoId() { return 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function productosDe(lid, gnombre) {
    return CAT.productos.filter(function (p) { return p.linea === lid && (gnombre === undefined || p.grupo === gnombre); });
  }
  function fotoEnUso(ref, exceptoId) {
    return CAT.productos.some(function (p) { return p.id !== exceptoId && p.foto === ref; }) ||
      CAT.lineas.some(function (l) { return l.portada === ref; });
  }
  function soltarFoto(ref, exceptoId) {
    if (ref && ref.indexOf('fs:') === 0 && !fotoEnUso(ref, exceptoId)) D.borrarFoto(ref);
  }
  function imgHtml(ref, alt) {
    var src = D.urlFotoSync(ref, 'mini');
    var pend = !src && ref && ref.indexOf('fs:') === 0;
    return '<img src="' + esc(src || SIN_FOTO) + '"' + (pend ? ' data-ref="' + esc(ref) + '"' : '') + ' alt="' + esc(alt || '') + '" loading="lazy">';
  }
  var observador = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
    en.forEach(function (e) {
      if (!e.isIntersecting) return;
      observador.unobserve(e.target);
      var ref = e.target.getAttribute('data-ref');
      e.target.removeAttribute('data-ref');
      D.urlFoto(ref, 'mini').then(function (src) { if (src) e.target.src = src; });
    });
  }, { rootMargin: '200px' }) : null;
  function fotosPendientes(cont) {
    $$('img[data-ref]', cont).forEach(function (img) {
      if (observador) { observador.observe(img); return; }
      var ref = img.getAttribute('data-ref');
      img.removeAttribute('data-ref');
      D.urlFoto(ref, 'mini').then(function (src) { if (src) img.src = src; });
    });
  }
  function fechaHora(ms) {
    return ms ? new Date(ms).toLocaleString('es-CO', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'sin cambios guardados';
  }
  function descargar(nombre, blob) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nombre;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }
  function hoyTxt() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  /* ================= Guardado en cola, con aviso ================= */
  var cola = Promise.resolve(), pendientes = 0;
  function avisar(texto, clase) { guardado.textContent = texto; guardado.className = clase || ''; }
  function guardar(partes, mensajeOk) {
    if (bloqueado) { mostrarConflicto(); return Promise.resolve(); }
    /* Si el catálogo que se ve aún no está guardado (catálogo inicial), cualquier guardado lo escribe completo */
    if (!CAT.completo) partes = ['productos', 'lineas', 'destacados'];
    pendientes++;
    avisar('Guardando…');
    var cambios = {};
    partes.forEach(function (k) { cambios[k] = clon(CAT[k]); });
    cola = cola.then(function () {
      if (bloqueado) throw Object.assign(new Error('bloqueado'), { code: 'conflicto' });
      return D.guardar(cambios);
    }).then(function (version) {
      CAT.actualizado = version;
      CAT.fechaPrecios = version;
      if (!CAT.completo) { CAT.completo = true; pintarIncompleto(); }
      pintarUltima();
      if (--pendientes === 0) avisar(mensajeOk || 'Cambios guardados ✓', 'ok');
    }, function (e) {
      pendientes--;
      if (e && e.code === 'conflicto') mostrarConflicto();
      else avisar('No se pudo guardar: ' + mensajeError(e), 'mal');
    });
    return cola;
  }
  function mostrarConflicto() {
    bloqueado = true;
    $('#conflicto').hidden = false;
    avisar('Sin guardar: el catálogo cambió en otro equipo', 'mal');
    $('#conflicto').scrollIntoView({ block: 'center' });
  }
  $('#recargar').addEventListener('click', function () { location.reload(); });
  function mensajeError(e) {
    var c = (e && (e.code || e.message)) || '';
    if (/permission-denied/.test(c)) return 'la cuenta ' + (correoSesion || 'actual') + ' no tiene permiso de edición. En las reglas de Firestore debe aparecer ese mismo correo, en minúsculas.';
    if (/invalid-credential|wrong-password|user-not-found|invalid-email/.test(c)) return 'correo o contraseña incorrectos.';
    if (/too-many-requests/.test(c)) return 'demasiados intentos; espere unos minutos.';
    if (/network|Failed to fetch|unavailable/.test(c)) return 'sin conexión a internet.';
    if (/exceeds the maximum|too large|INVALID_ARGUMENT/i.test(c)) return 'la información es demasiado grande para guardarse; reduzca descripciones o fotos.';
    return c || 'error desconocido.';
  }
  window.addEventListener('beforeunload', function (e) { if (pendientes > 0) { e.preventDefault(); e.returnValue = ''; } });
  function pintarUltima() { $('#ultima').textContent = 'Última actualización: ' + fechaHora(CAT.actualizado); }

  /* Aviso mientras el catálogo inicial (lista de precios importada) no esté guardado en Firebase */
  function pintarIncompleto() {
    $('#incompleto').hidden = CAT.completo;
    if (CAT.completo) return;
    $('#incompleto-n').textContent = CAT.productos.length.toLocaleString('es-CO');
    $('#incompleto-fecha').textContent = D.fecha(D.fechaSemilla) || 'la lista inicial';
    var donde = D.modo === 'demo' ? 'en este navegador' : 'en línea';
    $$('.incompleto-donde').forEach(function (el) { el.textContent = donde; });
    $('#guardar-todo').textContent = 'Guardar catálogo ' + donde;
  }
  $('#guardar-todo').addEventListener('click', function () { guardar([], 'Catálogo guardado completo ✓'); });

  /* ================= Pestañas ================= */
  var pestanas = $$('[role="tab"]');
  function abrirPestana(tab, enfocar) {
    pestanas.forEach(function (t) {
      var activa = t === tab;
      t.setAttribute('aria-selected', String(activa));
      t.tabIndex = activa ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !activa;
    });
    if (enfocar) tab.focus();
    var id = tab.id;
    if (id === 'tab-categorias') pintarCategorias();
    if (id === 'tab-inicio') pintarDestacados();
    if (id === 'tab-herramientas') pintarResumen();
    if (id === 'tab-productos') pintarProductos();
    try { sessionStorage.setItem('mya-pestana', id); } catch (e) { /* sin almacenamiento */ }
  }
  pestanas.forEach(function (t, i) {
    t.addEventListener('click', function () { abrirPestana(t); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      abrirPestana(pestanas[(i + d + pestanas.length) % pestanas.length], true);
    });
  });

  /* ================= Productos ================= */
  var filas = $('#filas');
  function opcionesLineas(conOcultas) {
    return CAT.lineas.filter(function (l) { return conOcultas || !l.oculta; }).map(function (l) {
      return '<option value="' + esc(l.id) + '">' + esc(l.nombre) + (l.oculta ? ' (oculta)' : '') + '</option>';
    }).join('');
  }
  function pintarFiltros() {
    var v = $('#a-linea').value;
    $('#a-linea').innerHTML = '<option value="">Todas las categorías</option>' + opcionesLineas(true);
    $('#a-linea').value = v;
    $('#lote-mover').innerHTML = '<option value="">Mover a…</option>' + CAT.lineas.map(function (l) {
      return '<optgroup label="' + esc(l.nombre) + '">' + l.grupos.map(function (g) {
        return '<option value="' + esc(l.id + '|' + g.nombre) + '">' + esc(g.nombre) + '</option>';
      }).join('') + '</optgroup>';
    }).join('');
  }
  function visibles() {
    var t = norm($('#a-buscar').value.trim()).split(/\s+/).filter(Boolean), l = $('#a-linea').value, e = $('#a-estado').value, o = $('#a-orden').value;
    var lista = CAT.productos.map(function (p, n) { return { p: p, n: n, u: ubicar(p) }; }).filter(function (x) {
      var p = x.p;
      if (l && p.linea !== l) return false;
      if (e === 'sinprecio' && p.precio !== null) return false;
      if (e === 'conprecio' && p.precio === null) return false;
      if (e === 'agotado' && !p.agotado) return false;
      if (e === 'oculto' && !p.oculto) return false;
      if (e === 'sinfoto' && p.foto) return false;
      if (e === 'fotogen' && !esGenerica(p.foto)) return false;
      if (e === 'sinmarca' && p.marca) return false;
      if (e === 'sincat' && x.u) return false;
      if (!t.length) return true;
      var texto = norm(p.nombre + ' ' + p.grupo + ' ' + p.marca + ' ' + p.referencia);
      return t.every(function (w) { return texto.indexOf(w) !== -1; });
    });
    lista.sort(function (a, b) {
      if (o === 'az') return a.p.nombre.localeCompare(b.p.nombre, 'es');
      if (o === 'pmin' || o === 'pmax') {
        if (a.p.precio === null || b.p.precio === null) return (a.p.precio === null) - (b.p.precio === null);
        return o === 'pmin' ? a.p.precio - b.p.precio : b.p.precio - a.p.precio;
      }
      var pa = a.u ? a.u.li * 1000 + a.u.k : 1e9, pb = b.u ? b.u.li * 1000 + b.u.k : 1e9;
      return pa - pb || a.n - b.n;
    });
    return lista;
  }
  function filaHtml(x) {
    var p = x.p, u = x.u;
    var extra = [p.marca, p.referencia && 'Ref. ' + p.referencia, p.unidad].filter(Boolean).join(' · ');
    return '<div class="adm-fila' + (p.oculto ? ' es-oculto' : '') + (sel[p.id] ? ' es-sel' : '') + '" data-id="' + esc(p.id) + '">' +
      '<label class="c-sel"><input type="checkbox" data-sel' + (sel[p.id] ? ' checked' : '') + ' aria-label="Seleccionar ' + esc(p.nombre) + '"></label>' +
      '<button type="button" class="c-foto" data-acc="editar" aria-label="Editar ' + esc(p.nombre) + '">' + imgHtml(p.foto, '') + '</button>' +
      '<span class="c-nombre"><b>' + esc(p.nombre) + '</b><small>' + (u ? esc(u.l.nombre + ' › ' + u.g.nombre) : '<span class="sin-cat">Sin categoría válida</span>') + '</small>' +
      (extra ? '<small class="c-extra">' + esc(extra) + '</small>' : '') + '</span>' +
      '<label class="c-precio"><span>Precio</span><input type="number" min="0" step="1" inputmode="numeric" value="' + (p.precio === null ? '' : p.precio) +
      '" placeholder="Por cotización" data-campo="precio" aria-label="Precio de ' + esc(p.nombre) + '"><small class="c-fmt">' + (p.precio === null ? '' : esc(D.precio(p.precio))) + '</small></label>' +
      '<label class="c-check c-ago"><input type="checkbox" data-campo="agotado" aria-label="Agotado: ' + esc(p.nombre) + '"' + (p.agotado ? ' checked' : '') + '><span>Agotado</span></label>' +
      '<label class="c-check c-ocu"><input type="checkbox" data-campo="oculto" aria-label="Oculto: ' + esc(p.nombre) + '"' + (p.oculto ? ' checked' : '') + '><span>Oculto</span></label>' +
      '<span class="c-acc"><button type="button" data-acc="editar">Editar</button><button type="button" data-acc="duplicar">Duplicar</button>' +
      '<button type="button" class="peligro" data-acc="borrar">Eliminar</button></span></div>';
  }
  function pintarProductos() {
    var lista = visibles();
    var parte = lista.slice(0, mostrarN);
    $('#a-cuenta').textContent = lista.length.toLocaleString('es-CO') + ' de ' + CAT.productos.length.toLocaleString('es-CO') + ' productos';
    $('#a-vacio').hidden = lista.length > 0;
    $('#a-mas').hidden = lista.length <= parte.length;
    $('#a-mas').textContent = 'Ver más (' + (lista.length - parte.length) + ' restantes)';
    filas.innerHTML = parte.map(filaHtml).join('');
    fotosPendientes(filas);
    var nSel = Object.keys(sel).length;
    $('#lote').hidden = !nSel;
    $('#lote-n').textContent = nSel + (nSel === 1 ? ' seleccionado' : ' seleccionados');
    $('#sel-todos').checked = parte.length > 0 && parte.every(function (x) { return sel[x.p.id]; });
  }
  function reiniciar() { mostrarN = 60; pintarProductos(); }
  ['#a-buscar', '#a-linea', '#a-estado', '#a-orden'].forEach(function (s) { $(s).addEventListener('input', reiniciar); });
  $('#a-mas').addEventListener('click', function () { mostrarN += 60; pintarProductos(); });

  filas.addEventListener('input', function (e) {
    if (e.target.getAttribute('data-campo') !== 'precio') return;
    var v = e.target.value;
    e.target.nextElementSibling.textContent = v === '' ? '' : D.precio(Math.max(0, Math.round(Number(v))));
  });
  filas.addEventListener('change', function (e) {
    var fila = e.target.closest('.adm-fila');
    if (!fila) return;
    var p = porId(fila.getAttribute('data-id'));
    if (e.target.hasAttribute('data-sel')) {
      if (e.target.checked) sel[p.id] = 1; else delete sel[p.id];
      fila.classList.toggle('es-sel', e.target.checked);
      pintarProductos();
      return;
    }
    var campo = e.target.getAttribute('data-campo');
    if (!campo) return;
    if (campo === 'precio') {
      p.precio = e.target.value === '' ? null : Math.max(0, Math.round(Number(e.target.value)));
      e.target.value = p.precio === null ? '' : p.precio;
    } else {
      p[campo] = e.target.checked;
      if (campo === 'oculto') fila.classList.toggle('es-oculto', p.oculto);
    }
    guardar(['productos']);
  });
  filas.addEventListener('click', function (e) {
    var b = e.target.closest('[data-acc]');
    if (!b) return;
    var p = porId(b.closest('.adm-fila').getAttribute('data-id'));
    var acc = b.getAttribute('data-acc');
    if (acc === 'editar') abrirEditor(p);
    if (acc === 'duplicar') {
      var copia = clon(p);
      copia.id = nuevoId();
      copia.nombre = (p.nombre + ' (copia)').slice(0, 120);
      CAT.productos.splice(CAT.productos.indexOf(p) + 1, 0, copia);
      pintarProductos();
      guardar(['productos'], 'Producto duplicado ✓');
      abrirEditor(copia);
    }
    if (acc === 'borrar' && window.confirm('¿Eliminar «' + p.nombre + '» del catálogo? Esta acción no se puede deshacer.\n\nSi solo quiere quitarlo del sitio por un tiempo, use «Oculto».')) {
      CAT.productos.splice(CAT.productos.indexOf(p), 1);
      CAT.destacados = CAT.destacados.filter(function (id) { return id !== p.id; });
      delete sel[p.id];
      soltarFoto(p.foto, p.id);
      pintarProductos();
      guardar(['productos', 'destacados'], 'Producto eliminado ✓');
    }
  });
  $('#sel-todos').addEventListener('change', function (e) {
    visibles().slice(0, mostrarN).forEach(function (x) { if (e.target.checked) sel[x.p.id] = 1; else delete sel[x.p.id]; });
    pintarProductos();
  });

  /* Acciones en lote */
  $('#lote').addEventListener('click', function (e) {
    var acc = e.target.getAttribute('data-lote');
    if (!acc) return;
    var ids = Object.keys(sel), lista = ids.map(porId).filter(Boolean);
    if (acc === 'limpiar') { sel = {}; pintarProductos(); return; }
    if (acc === 'eliminar') {
      if (!window.confirm('¿Eliminar ' + lista.length + ' productos? Esta acción no se puede deshacer.')) return;
      lista.forEach(function (p) { CAT.productos.splice(CAT.productos.indexOf(p), 1); });
      lista.forEach(function (p) { soltarFoto(p.foto, p.id); });
      CAT.destacados = CAT.destacados.filter(function (id) { return !sel[id]; });
      sel = {};
      pintarProductos();
      guardar(['productos', 'destacados'], lista.length + ' productos eliminados ✓');
      return;
    }
    lista.forEach(function (p) {
      if (acc === 'agotado') p.agotado = true;
      if (acc === 'disponible') p.agotado = false;
      if (acc === 'ocultar') p.oculto = true;
      if (acc === 'mostrar') p.oculto = false;
    });
    pintarProductos();
    guardar(['productos'], lista.length + ' productos actualizados ✓');
  });
  $('#lote-mover').addEventListener('change', function (e) {
    var v = e.target.value;
    if (!v) return;
    var partes = v.split('|'), lista = Object.keys(sel).map(porId).filter(Boolean);
    lista.forEach(function (p) { p.linea = partes[0]; p.grupo = partes.slice(1).join('|'); });
    e.target.value = '';
    pintarProductos();
    guardar(['productos'], lista.length + ' productos movidos ✓');
  });

  /* ================= Editor de producto ================= */
  var dlg = $('#editor'), enEdicion = null, fotoNueva = null;
  var selL = $('#e-linea'), selG = $('#e-grupo');
  function cargarGrupos(actual) {
    var l = linea(selL.value);
    selG.innerHTML = l ? l.grupos.map(function (g) { return '<option>' + esc(g.nombre) + '</option>'; }).join('') : '';
    if (actual) selG.value = actual;
  }
  selL.addEventListener('change', function () { cargarGrupos(); });
  function marcasConocidas() {
    var vistas = {};
    CAT.lineas.forEach(function (l) { l.grupos.forEach(function (g) { g.marcas.forEach(function (m) { vistas[m] = 1; }); }); });
    CAT.productos.forEach(function (p) { if (p.marca) vistas[p.marca] = 1; });
    delete vistas.Importados;
    return Object.keys(vistas).sort(function (a, b) { return a.localeCompare(b, 'es'); });
  }
  function abrirEditor(p) {
    enEdicion = p || null;
    fotoNueva = null;
    $('#ed-titulo').textContent = p ? 'Editar producto' : 'Nuevo producto';
    $('#e-nombre').value = p ? p.nombre : '';
    selL.innerHTML = opcionesLineas(true);
    var u = p && ubicar(p);
    selL.value = u ? u.l.id : ($('#a-linea').value || CAT.lineas[0].id);
    cargarGrupos(u && u.g.nombre);
    $('#e-precio').value = p && p.precio !== null ? p.precio : '';
    $('#e-precio-fmt').textContent = p && p.precio !== null ? D.precio(p.precio) : '';
    $('#e-marca').value = p ? p.marca : '';
    $('#e-ref').value = p ? p.referencia : '';
    $('#e-unidad').value = p ? p.unidad : '';
    $('#e-desc').value = p ? p.descripcion : '';
    $('#marcas-sug').innerHTML = marcasConocidas().map(function (m) { return '<option value="' + esc(m) + '">'; }).join('');
    $('#e-agotado').checked = !!(p && p.agotado);
    $('#e-oculto').checked = !!(p && p.oculto);
    $('#e-foto').value = '';
    $('#ed-error').hidden = true;
    var vista = $('#e-vista');
    vista.hidden = true;
    if (p && p.foto) D.urlFoto(p.foto, 'grande').then(function (src) { if (src && enEdicion === p && !fotoNueva) { vista.src = src; vista.hidden = false; } });
    dlg.showModal();
  }
  $('#nuevo').addEventListener('click', function () { abrirEditor(null); });
  $('#ed-cancelar').addEventListener('click', function () { dlg.close(); });
  $('#e-precio').addEventListener('input', function (e) {
    $('#e-precio-fmt').textContent = e.target.value === '' ? '' : D.precio(Math.max(0, Math.round(Number(e.target.value))));
  });
  function errorEditor(t) { var el = $('#ed-error'); el.textContent = t; el.hidden = false; }
  $('#e-foto').addEventListener('change', function (e) {
    var f = e.target.files[0];
    if (!f) return;
    $('#ed-error').hidden = true;
    F.procesar(f).then(function (fotos) {
      fotoNueva = fotos;
      $('#e-vista').src = fotos.grande;
      $('#e-vista').hidden = false;
    }).catch(function (err) { errorEditor(err.message); e.target.value = ''; });
  });
  $('#form-prod').addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = $('#ed-guardar');
    if (!selG.value) { errorEditor('Elija una subcategoría. Si la categoría no tiene, créela en la pestaña «Categorías».'); return; }
    btn.disabled = true;
    var subir = fotoNueva ? D.subirFoto(fotoNueva) : Promise.resolve(null);
    subir.then(function (ref) {
      var p = enEdicion || { id: nuevoId(), foto: '' };
      var fotoVieja = p.foto;
      p.nombre = $('#e-nombre').value.trim();
      p.linea = selL.value;
      p.grupo = selG.value;
      p.precio = $('#e-precio').value === '' ? null : Math.max(0, Math.round(Number($('#e-precio').value)));
      p.marca = $('#e-marca').value.trim();
      p.referencia = $('#e-ref').value.trim();
      p.unidad = $('#e-unidad').value.trim();
      p.descripcion = $('#e-desc').value.trim();
      p.agotado = $('#e-agotado').checked;
      p.oculto = $('#e-oculto').checked;
      if (ref) { p.foto = ref; if (fotoVieja && fotoVieja !== ref) soltarFoto(fotoVieja, p.id); }
      if (!enEdicion) CAT.productos.push(D.limpiar(p));
      dlg.close();
      pintarProductos();
      return guardar(['productos'], enEdicion ? 'Producto guardado ✓' : 'Producto creado ✓');
    }).catch(function (err) {
      errorEditor('No se pudo guardar: ' + mensajeError(err));
    }).then(function () { btn.disabled = false; });
  });

  /* ================= Fotos en lote ================= */
  var loteDlg = $('#lote-dlg'), loteFilas = [];
  $('#fotos-lote').addEventListener('click', function () {
    loteFilas = [];
    $('#lote-archivos').value = '';
    $('#lote-tabla').innerHTML = '';
    $('#lote-progreso').textContent = '';
    $('#lote-aplicar').disabled = true;
    loteDlg.showModal();
  });
  $('#lote-cancelar').addEventListener('click', function () { loteDlg.close(); });
  function opcionesProductos(elegido) {
    return '<option value="">— No asignar —</option>' + CAT.lineas.map(function (l) {
      var ps = CAT.productos.filter(function (p) { return p.linea === l.id; });
      if (!ps.length) return '';
      return '<optgroup label="' + esc(l.nombre) + '">' + ps.map(function (p) {
        return '<option value="' + esc(p.id) + '"' + (p.id === elegido ? ' selected' : '') + '>' + esc(p.nombre + (p.referencia ? ' · ' + p.referencia : '')) + '</option>';
      }).join('') + '</optgroup>';
    }).join('');
  }
  $('#lote-archivos').addEventListener('change', function (e) {
    var archivos = Array.prototype.slice.call(e.target.files);
    if (!archivos.length) return;
    loteFilas = [];
    $('#lote-tabla').innerHTML = '';
    $('#lote-aplicar').disabled = true;
    var i = 0;
    var siguiente = function () {
      if (i >= archivos.length) {
        $('#lote-progreso').textContent = archivos.length + ' fotos listas. Revise la asignación y pulse «Guardar fotos».';
        $('#lote-aplicar').disabled = !loteFilas.some(function (f) { return f.fotos; });
        return;
      }
      var f = archivos[i++];
      $('#lote-progreso').textContent = 'Preparando foto ' + i + ' de ' + archivos.length + '…';
      F.procesar(f).then(function (fotos) {
        var sug = F.sugerir(f.name, CAT.productos);
        loteFilas.push({ nombre: f.name, fotos: fotos, id: sug ? sug.id : '' });
      }, function (err) {
        loteFilas.push({ nombre: f.name, error: err.message });
      }).then(function () { pintarLote(); siguiente(); });
    };
    siguiente();
  });
  function pintarLote() {
    $('#lote-tabla').innerHTML = '<table><thead><tr><th>Foto</th><th>Archivo</th><th>Producto</th></tr></thead><tbody>' +
      loteFilas.map(function (f, i) {
        if (f.error) return '<tr><td></td><td>' + esc(f.nombre) + '</td><td class="adm-error">' + esc(f.error) + '</td></tr>';
        return '<tr><td><img src="' + f.fotos.mini + '" alt=""></td><td>' + esc(f.nombre) + (f.id ? '<small class="sug">Sugerido por el nombre</small>' : '') + '</td>' +
          '<td><label class="sr-only" for="lote-p' + i + '">Producto para ' + esc(f.nombre) + '</label><select id="lote-p' + i + '" data-i="' + i + '">' + opcionesProductos(f.id) + '</select></td></tr>';
      }).join('') + '</tbody></table>';
  }
  $('#lote-tabla').addEventListener('change', function (e) {
    var i = e.target.getAttribute('data-i');
    if (i !== null) loteFilas[Number(i)].id = e.target.value;
  });
  $('#lote-aplicar').addEventListener('click', function () {
    var asignar = loteFilas.filter(function (f) { return f.fotos && f.id; });
    var repetidos = {};
    asignar.forEach(function (f) { repetidos[f.id] = (repetidos[f.id] || 0) + 1; });
    if (Object.keys(repetidos).some(function (k) { return repetidos[k] > 1; })) {
      $('#lote-progreso').textContent = 'Hay dos fotos asignadas al mismo producto. Deje solo una.';
      return;
    }
    if (!asignar.length) { $('#lote-progreso').textContent = 'No hay fotos asignadas a productos.'; return; }
    var btn = this;
    btn.disabled = true;
    var hechas = 0;
    asignar.reduce(function (cad, f) {
      return cad.then(function () {
        $('#lote-progreso').textContent = 'Subiendo foto ' + (hechas + 1) + ' de ' + asignar.length + '…';
        return D.subirFoto(f.fotos).then(function (ref) {
          var p = porId(f.id), vieja = p.foto;
          p.foto = ref;
          soltarFoto(vieja, p.id);
          hechas++;
        });
      });
    }, Promise.resolve()).then(function () {
      loteDlg.close();
      pintarProductos();
      return guardar(['productos'], hechas + ' fotos guardadas ✓');
    }).catch(function (err) {
      $('#lote-progreso').textContent = 'Se guardaron ' + hechas + ' fotos. Error con la siguiente: ' + mensajeError(err);
      if (hechas) guardar(['productos']);
    }).then(function () { btn.disabled = false; });
  });

  /* ================= Categorías ================= */
  var contL = $('#lineas-adm');
  function pintarCategorias() {
    contL.innerHTML = CAT.lineas.map(function (l, i) {
      var n = productosDe(l.id).length;
      var vistas = {};   /* una opción por foto: varios productos comparten la misma */
      var conFoto = productosDe(l.id).filter(function (p) { return p.foto && !vistas[p.foto] && (vistas[p.foto] = 1); });
      var opcionesPortada = conFoto.map(function (p) {
        return '<option value="' + esc(p.foto) + '"' + (p.foto === l.portada ? ' selected' : '') + '>' + esc(p.nombre) + '</option>';
      }).join('');
      if (l.portada && !conFoto.some(function (p) { return p.foto === l.portada; })) opcionesPortada = '<option value="' + esc(l.portada) + '" selected>Foto actual</option>' + opcionesPortada;
      return '<article class="adm-linea' + (l.oculta ? ' es-oculto' : '') + '" data-l="' + i + '">' +
        '<header class="adm-linea-cab">' +
        '<span class="ord"><button type="button" data-acc="l-subir" aria-label="Subir ' + esc(l.nombre) + '"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
        '<button type="button" data-acc="l-bajar" aria-label="Bajar ' + esc(l.nombre) + '"' + (i === CAT.lineas.length - 1 ? ' disabled' : '') + '>↓</button></span>' +
        '<label class="sr-only" for="l-nombre-' + i + '">Nombre de la categoría</label>' +
        '<input id="l-nombre-' + i + '" class="l-nombre" data-campo="l-nombre" value="' + esc(l.nombre) + '" maxlength="60">' +
        '<span class="cuenta">' + n + (n === 1 ? ' producto' : ' productos') + '</span>' +
        '<label class="c-check"><input type="checkbox" data-campo="l-oculta"' + (l.oculta ? ' checked' : '') + '><span>Oculta</span></label>' +
        '<button type="button" class="peligro" data-acc="l-eliminar">Eliminar</button></header>' +
        '<div class="adm-linea-cuerpo">' +
        '<div class="adm-dos"><div class="campo"><label for="l-resumen-' + i + '">Resumen</label><input id="l-resumen-' + i + '" data-campo="l-resumen" value="' + esc(l.resumen) + '" maxlength="200"></div>' +
        '<div class="campo"><label for="l-portada-' + i + '">Foto de portada</label><div class="portada">' + imgHtml(l.portada, '') +
        '<select id="l-portada-' + i + '" data-campo="l-portada"><option value="">Sin foto</option>' + opcionesPortada + '</select></div></div></div>' +
        '<h3>Subcategorías</h3><ul class="adm-grupos">' + l.grupos.map(function (g, k) {
          var ng = productosDe(l.id, g.nombre).length;
          return '<li data-g="' + k + '"' + (g.oculta ? ' class="es-oculto"' : '') + '><div class="g-fila">' +
            '<span class="ord"><button type="button" data-acc="g-subir" aria-label="Subir ' + esc(g.nombre) + '"' + (k === 0 ? ' disabled' : '') + '>↑</button>' +
            '<button type="button" data-acc="g-bajar" aria-label="Bajar ' + esc(g.nombre) + '"' + (k === l.grupos.length - 1 ? ' disabled' : '') + '>↓</button></span>' +
            '<label class="sr-only" for="g-nombre-' + i + '-' + k + '">Nombre de la subcategoría</label>' +
            '<input id="g-nombre-' + i + '-' + k + '" data-campo="g-nombre" value="' + esc(g.nombre) + '" maxlength="80">' +
            '<span class="cuenta">' + ng + (ng === 1 ? ' producto' : ' productos') + '</span>' +
            '<label class="c-check"><input type="checkbox" data-campo="g-oculta"' + (g.oculta ? ' checked' : '') + '><span>Oculta</span></label>' +
            '<button type="button" data-acc="g-mover"' + (ng ? '' : ' disabled') + '>Mover productos…</button>' +
            '<button type="button" class="peligro" data-acc="g-eliminar">Eliminar</button></div>' +
            '<div class="g-mover" hidden><label for="g-dest-' + i + '-' + k + '">Mover los ' + ng + ' productos a</label><select id="g-dest-' + i + '-' + k + '">' +
            CAT.lineas.map(function (l2) {
              return '<optgroup label="' + esc(l2.nombre) + '">' + l2.grupos.filter(function (g2) { return !(l2 === l && g2 === g); }).map(function (g2) {
                return '<option value="' + esc(l2.id + '|' + g2.nombre) + '">' + esc(g2.nombre) + '</option>';
              }).join('') + '</optgroup>';
            }).join('') + '</select><button type="button" class="btn btn-cian" data-acc="g-mover-ok">Mover</button></div>' +
            '<details><summary>Marcas y referencias que se muestran en el catálogo</summary>' +
            '<div class="campo"><label for="g-marcas-' + i + '-' + k + '">Marcas (separadas por coma)</label><input id="g-marcas-' + i + '-' + k + '" data-campo="g-marcas" value="' + esc(g.marcas.join(', ')) + '"></div>' +
            '<div class="campo"><label for="g-items-' + i + '-' + k + '">Referencias que manejan (una por línea)</label><textarea id="g-items-' + i + '-' + k + '" data-campo="g-items" rows="4">' + esc(g.items.join('\n')) + '</textarea></div>' +
            '</details></li>';
        }).join('') + '</ul>' +
        '<button type="button" class="btn adm-btn-sec" data-acc="g-agregar">+ Agregar subcategoría</button>' +
        '</div></article>';
    }).join('');
    fotosPendientes(contL);
  }
  function errorCategorias(t) { avisar(t, 'mal'); }
  contL.addEventListener('change', function (e) {
    var art = e.target.closest('[data-l]'), campo = e.target.getAttribute('data-campo');
    if (!art || !campo) return;
    var l = CAT.lineas[Number(art.getAttribute('data-l'))];
    var li = e.target.closest('[data-g]'), g = li ? l.grupos[Number(li.getAttribute('data-g'))] : null;
    var v = e.target.value;
    if (campo === 'l-nombre') {
      v = v.trim();
      if (!v) { e.target.value = l.nombre; return; }
      if (CAT.lineas.some(function (o) { return o !== l && norm(o.nombre) === norm(v); })) { errorCategorias('Ya existe una categoría llamada «' + v + '».'); e.target.value = l.nombre; return; }
      l.nombre = v;
      guardar(['lineas'], 'Categoría renombrada ✓');
      pintarFiltros();
      return;
    }
    if (campo === 'l-resumen') { l.resumen = v.trim(); guardar(['lineas']); return; }
    if (campo === 'l-oculta') { l.oculta = e.target.checked; art.classList.toggle('es-oculto', l.oculta); guardar(['lineas'], l.oculta ? 'Categoría oculta ✓' : 'Categoría visible ✓'); return; }
    if (campo === 'l-portada') { l.portada = v; guardar(['lineas'], 'Portada cambiada ✓'); pintarCategorias(); return; }
    if (!g) return;
    if (campo === 'g-nombre') {
      v = v.trim();
      if (!v) { e.target.value = g.nombre; return; }
      if (l.grupos.some(function (o) { return o !== g && norm(o.nombre) === norm(v); })) { errorCategorias('Ya existe la subcategoría «' + v + '» en «' + l.nombre + '».'); e.target.value = g.nombre; return; }
      var viejo = g.nombre;
      productosDe(l.id, viejo).forEach(function (p) { p.grupo = v; });
      g.nombre = v;
      guardar(['lineas', 'productos'], 'Subcategoría renombrada ✓');
      pintarCategorias();
      return;
    }
    if (campo === 'g-oculta') { g.oculta = e.target.checked; li.classList.toggle('es-oculto', g.oculta); guardar(['lineas']); return; }
    if (campo === 'g-marcas') { g.marcas = v.split(',').map(function (x) { return x.trim(); }).filter(Boolean); guardar(['lineas']); return; }
    if (campo === 'g-items') { g.items = v.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); guardar(['lineas']); return; }
  });
  function mover(arr, i, d) { var j = i + d; if (j < 0 || j >= arr.length) return; var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
  contL.addEventListener('click', function (e) {
    var b = e.target.closest('[data-acc]');
    if (!b) return;
    var art = b.closest('[data-l]'), i = Number(art.getAttribute('data-l')), l = CAT.lineas[i];
    var li = b.closest('[data-g]'), k = li ? Number(li.getAttribute('data-g')) : -1, g = li ? l.grupos[k] : null;
    var acc = b.getAttribute('data-acc');
    if (acc === 'l-subir' || acc === 'l-bajar') { mover(CAT.lineas, i, acc === 'l-subir' ? -1 : 1); guardar(['lineas'], 'Orden guardado ✓'); pintarCategorias(); pintarFiltros(); }
    if (acc === 'g-subir' || acc === 'g-bajar') { mover(l.grupos, k, acc === 'g-subir' ? -1 : 1); guardar(['lineas'], 'Orden guardado ✓'); pintarCategorias(); }
    if (acc === 'l-eliminar') {
      var n = productosDe(l.id).length;
      if (n) { errorCategorias('«' + l.nombre + '» tiene ' + n + ' productos. Muévalos o elimínelos antes de borrar la categoría, o márquela como oculta.'); return; }
      if (!window.confirm('¿Eliminar la categoría «' + l.nombre + '»?')) return;
      CAT.lineas.splice(i, 1);
      guardar(['lineas'], 'Categoría eliminada ✓');
      pintarCategorias(); pintarFiltros();
    }
    if (acc === 'g-agregar') {
      var base = 'Nueva subcategoría', nombre = base, c = 2;
      while (l.grupos.some(function (x) { return x.nombre === nombre; })) nombre = base + ' ' + c++;
      l.grupos.push({ nombre: nombre, marcas: [], items: [], oculta: false });
      guardar(['lineas'], 'Subcategoría creada ✓');
      pintarCategorias(); pintarFiltros();
      var inputs = $$('[data-l="' + i + '"] [data-campo="g-nombre"]', contL);
      if (inputs.length) { inputs[inputs.length - 1].focus(); inputs[inputs.length - 1].select(); }
    }
    if (acc === 'g-eliminar') {
      var ng = productosDe(l.id, g.nombre).length;
      if (ng) { errorCategorias('«' + g.nombre + '» tiene ' + ng + ' productos. Use «Mover productos…» o elimínelos antes de borrar la subcategoría.'); return; }
      if (!window.confirm('¿Eliminar la subcategoría «' + g.nombre + '»?')) return;
      l.grupos.splice(k, 1);
      guardar(['lineas'], 'Subcategoría eliminada ✓');
      pintarCategorias(); pintarFiltros();
    }
    if (acc === 'g-mover') { var caja = $('.g-mover', li); caja.hidden = !caja.hidden; }
    if (acc === 'g-mover-ok') {
      var destino = $('.g-mover select', li).value.split('|');
      var lista = productosDe(l.id, g.nombre);
      lista.forEach(function (p) { p.linea = destino[0]; p.grupo = destino.slice(1).join('|'); });
      guardar(['productos'], lista.length + ' productos movidos ✓');
      pintarCategorias();
    }
  });
  $('#nueva-linea').addEventListener('click', function () {
    var nombre = 'Nueva categoría', c = 2;
    while (CAT.lineas.some(function (l) { return l.nombre === nombre; })) nombre = 'Nueva categoría ' + c++;
    var id = D.slug(nombre), base = id, n = 2;
    while (CAT.lineas.some(function (l) { return l.id === id; })) id = base + '-' + n++;
    CAT.lineas.push({ id: id, nombre: nombre, resumen: '', portada: '', oculta: true, grupos: [{ nombre: 'General', marcas: [], items: [], oculta: false }] });
    guardar(['lineas'], 'Categoría creada (oculta hasta que tenga productos) ✓');
    pintarCategorias(); pintarFiltros();
    var arts = $$('.adm-linea', contL);
    var ult = arts[arts.length - 1];
    ult.scrollIntoView({ block: 'center' });
    $('.l-nombre', ult).focus();
    $('.l-nombre', ult).select();
  });

  /* ================= Destacados del inicio ================= */
  function pintarDestacados() {
    var lista = CAT.destacados.map(porId);
    $('#dest-lista').innerHTML = lista.map(function (p, i) {
      var id = CAT.destacados[i];
      if (!p) return '<li data-i="' + i + '" class="falta"><span>Producto eliminado (' + esc(id) + ')</span><button type="button" class="peligro" data-acc="quitar">Quitar</button></li>';
      var u = ubicar(p), oculto = p.oculto || !u || u.l.oculta || u.g.oculta;
      return '<li data-i="' + i + '">' + imgHtml(p.foto, '') + '<span><b>' + esc(p.nombre) + '</b><small>' +
        (p.precio === null ? 'Precio por cotización' : esc(D.precio(p.precio))) + (p.agotado ? ' · Agotado' : '') + (oculto ? ' · <span class="sin-cat">No se muestra (oculto)</span>' : '') + '</small></span>' +
        '<span class="ord"><button type="button" data-acc="subir" aria-label="Subir"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
        '<button type="button" data-acc="bajar" aria-label="Bajar"' + (i === lista.length - 1 ? ' disabled' : '') + '>↓</button></span>' +
        '<button type="button" class="peligro" data-acc="quitar">Quitar</button></li>';
    }).join('') || '<li class="vacio">No hay destacados: el carrusel no se mostrará en el inicio.</li>';
    fotosPendientes($('#dest-lista'));
    buscarDestacado();
  }
  function buscarDestacado() {
    var t = norm($('#dest-buscar').value.trim()).split(/\s+/).filter(Boolean);
    var res = !t.length ? [] : CAT.productos.filter(function (p) {
      if (CAT.destacados.indexOf(p.id) !== -1) return false;
      var texto = norm(p.nombre + ' ' + p.marca + ' ' + p.referencia);
      return t.every(function (w) { return texto.indexOf(w) !== -1; });
    }).slice(0, 8);
    $('#dest-resultados').innerHTML = res.map(function (p) {
      return '<li>' + imgHtml(p.foto, '') + '<span>' + esc(p.nombre) + '</span><button type="button" class="btn btn-cian" data-agregar="' + esc(p.id) + '">Agregar</button></li>';
    }).join('');
    fotosPendientes($('#dest-resultados'));
  }
  $('#dest-buscar').addEventListener('input', buscarDestacado);
  $('#dest-resultados').addEventListener('click', function (e) {
    var id = e.target.getAttribute('data-agregar');
    if (!id) return;
    if (CAT.destacados.length >= 12) { avisar('Máximo 12 destacados. Quite uno para agregar otro.', 'mal'); return; }
    CAT.destacados.push(id);
    guardar(['destacados'], 'Destacado agregado ✓');
    pintarDestacados();
  });
  $('#dest-lista').addEventListener('click', function (e) {
    var b = e.target.closest('[data-acc]');
    if (!b) return;
    var i = Number(b.closest('[data-i]').getAttribute('data-i')), acc = b.getAttribute('data-acc');
    if (acc === 'quitar') CAT.destacados.splice(i, 1);
    else mover(CAT.destacados, i, acc === 'subir' ? -1 : 1);
    guardar(['destacados'], 'Destacados guardados ✓');
    pintarDestacados();
  });

  /* ================= Excel ================= */
  var excelRes = null;
  function estadoExcel(t, clase) { var el = $('#excel-estado'); el.textContent = t; el.className = 'adm-nota ' + (clase || ''); }
  $('#excel-bajar').addEventListener('click', function () {
    var btn = this;
    btn.disabled = true;
    estadoExcel('Preparando el Excel…');
    X.exportar(CAT).then(function (blob) {
      descargar('productos-mya-' + hoyTxt() + '.xlsx', blob);
      estadoExcel('Excel descargado con ' + CAT.productos.length + ' productos.', 'ok');
    }).catch(function (err) { estadoExcel(err.message, 'mal'); }).then(function () { btn.disabled = false; });
  });
  $('#excel-subir').addEventListener('click', function () { $('#excel-archivo').click(); });
  $('#excel-archivo').addEventListener('change', function (e) {
    var f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    estadoExcel('Leyendo «' + f.name + '»…');
    X.leer(f, CAT).then(function (res) {
      excelRes = res;
      estadoExcel('');
      mostrarRevision(res);
    }).catch(function (err) { estadoExcel(err.message, 'mal'); });
  });
  function valorTxt(k, v) {
    if (k === 'precio') return v === null ? 'Por cotización' : D.precio(v);
    if (k === 'agotado' || k === 'oculto') return v ? 'Sí' : 'No';
    if (k === 'linea') { var l = linea(v); return l ? l.nombre : v; }
    return v === '' ? '(vacío)' : v;
  }
  function mostrarRevision(res) {
    var nCambios = res.cambios.length, nNuevos = res.nuevos.length, nErr = res.errores.length;
    var grandes = 0;
    res.cambios.forEach(function (c) { c.difs.forEach(function (d) { if (d.grande) grandes++; }); });
    $('#excel-resumen').innerHTML = '<b>' + res.filas + '</b> filas leídas: <b>' + nCambios + '</b> productos con cambios, <b>' + nNuevos + '</b> nuevos, ' +
      res.sinCambios + ' sin cambios' + (nErr ? ', <b class="mal">' + nErr + ' con errores</b> (no se aplican)' : '') + '.' +
      (res.ausentes ? ' ' + res.ausentes + ' productos del catálogo no están en el archivo y no se modifican.' : '') +
      (grandes ? '<br><b class="mal">Revise ' + grandes + ' precios marcados con ⚠: cambian a más del doble o a menos de la mitad.</b>' : '');
    var html = '';
    if (nErr) {
      html += '<h3>Filas con errores</h3><ul class="adm-errores">' + res.errores.map(function (e) { return '<li>' + esc(e.msg) + '</li>'; }).join('') + '</ul>';
    }
    if (nCambios) {
      html += '<h3>Cambios</h3><table><thead><tr><th>Producto</th><th>Dato</th><th>Antes</th><th>Después</th></tr></thead><tbody>' +
        res.cambios.map(function (c) {
          return c.difs.map(function (d, j) {
            var variacion = d.variacion !== undefined ? ' <small>(' + (d.variacion > 0 ? '+' : '') + Math.round(d.variacion * 100) + ' %)</small>' : '';
            return '<tr' + (d.grande ? ' class="grande"' : '') + '>' + (j === 0 ? '<td rowspan="' + c.difs.length + '">' + esc(c.p.nombre) + '</td>' : '') +
              '<td>' + esc(X.nombres[d.k] || d.k) + '</td><td>' + esc(valorTxt(d.k, d.antes)) + '</td><td>' + (d.grande ? '⚠ ' : '') + esc(valorTxt(d.k, d.despues)) + variacion + '</td></tr>';
          }).join('');
        }).join('') + '</tbody></table>';
    }
    if (nNuevos) {
      html += '<h3>Productos nuevos</h3><ul>' + res.nuevos.map(function (n) {
        var l = linea(n.linea);
        return '<li><b>' + esc(n.nombre) + '</b> — ' + esc((l ? l.nombre : '') + ' › ' + n.grupo) + (n.precio !== undefined && n.precio !== null ? ' · ' + esc(D.precio(n.precio)) : '') + '</li>';
      }).join('') + '</ul>';
    }
    if (!nCambios && !nNuevos) html += '<p>No hay cambios para aplicar.</p>';
    $('#excel-detalle').innerHTML = html;
    $('#excel-aplicar').disabled = !nCambios && !nNuevos;
    $('#excel-aplicar').textContent = 'Aplicar ' + (nCambios + nNuevos) + ' cambios';
    $('#excel-dlg').showModal();
  }
  $('#excel-cancelar').addEventListener('click', function () { $('#excel-dlg').close(); excelRes = null; });
  $('#excel-aplicar').addEventListener('click', function () {
    if (!excelRes) return;
    var n = excelRes.cambios.length + excelRes.nuevos.length;
    X.aplicar(CAT, excelRes);
    excelRes = null;
    $('#excel-dlg').close();
    guardar(['productos'], 'Excel aplicado: ' + n + ' cambios guardados ✓').then(function () { estadoExcel('Excel aplicado: ' + n + ' cambios.', 'ok'); });
    pintarResumen();
  });

  /* ================= Respaldo ================= */
  $('#respaldo').addEventListener('click', function () {
    var btn = this;
    btn.disabled = true;
    avisar('Preparando respaldo…');
    D.respaldo(CAT).then(function (r) {
      descargar('respaldo-catalogo-mya-' + hoyTxt() + '.json', new Blob([JSON.stringify(r)], { type: 'application/json' }));
      avisar('Respaldo descargado: ' + r.productos.length + ' productos y ' + Object.keys(r.fotos).length + ' fotos subidas.', 'ok');
    }).catch(function (e) { avisar('No se pudo crear el respaldo: ' + mensajeError(e), 'mal'); })
      .then(function () { btn.disabled = false; });
  });
  $('#restaurar').addEventListener('click', function () { $('#restaurar-archivo').click(); });
  $('#restaurar-archivo').addEventListener('change', function (e) {
    var archivo = e.target.files[0];
    e.target.value = '';
    if (!archivo) return;
    archivo.text().then(function (texto) {
      var r = D.leerRespaldo(texto);
      var fecha = r.fecha ? new Date(r.fecha).toLocaleString('es-CO') : 'fecha desconocida';
      var ok = window.confirm('Se reemplazará el catálogo actual (' + CAT.productos.length + ' productos) por el respaldo del ' + fecha +
        ' (' + r.productos.length + ' productos' + (r.lineas ? ', con sus categorías y destacados' : '') + ').\n\nAntes se descargará automáticamente un respaldo del catálogo actual. ¿Continuar?');
      if (!ok) return;
      avisar('Guardando copia del catálogo actual…');
      return D.respaldo(CAT).then(function (actual) {
        descargar('respaldo-antes-de-restaurar-' + hoyTxt() + '.json', new Blob([JSON.stringify(actual)], { type: 'application/json' }));
        avisar('Restaurando fotos…');
        var usadas = {};
        r.productos.forEach(function (p) { usadas[p.foto] = 1; });
        (r.lineas || []).forEach(function (l) { usadas[l.portada] = 1; });
        return Object.keys(r.fotos).filter(function (ref) { return usadas[ref]; }).reduce(function (cad, ref) {
          return cad.then(function () {
            return F.mini(r.fotos[ref]).then(function (mini) { return D.guardarFoto(ref, r.fotos[ref], mini); });
          });
        }, Promise.resolve());
      }).then(function () {
        CAT.productos = r.productos;
        var partes = ['productos'];
        if (r.lineas) { CAT.lineas = r.lineas; partes.push('lineas'); }
        if (r.destacados) { CAT.destacados = r.destacados; partes.push('destacados'); }
        sel = {};
        pintarFiltros(); pintarProductos(); pintarResumen();
        return guardar(partes, 'Respaldo restaurado: ' + CAT.productos.length + ' productos ✓');
      });
    }).catch(function (err) { avisar('No se pudo restaurar: ' + (err.message || mensajeError(err)), 'mal'); });
  });

  /* ================= Resumen ================= */
  function pintarResumen() {
    var ps = CAT.productos;
    var cuenta = function (f) { return ps.filter(f).length; };
    var filasR = [
      ['Productos', ps.length],
      ['Con precio publicado', cuenta(function (p) { return p.precio !== null; })],
      ['Precio por cotización', cuenta(function (p) { return p.precio === null; })],
      ['Agotados', cuenta(function (p) { return p.agotado; })],
      ['Ocultos', cuenta(function (p) { return p.oculto; })],
      ['Con foto del producto o de la marca', cuenta(function (p) { return p.foto && !D.esSubida(p) && !esGenerica(p.foto); })],
      ['Con foto subida desde el panel', cuenta(function (p) { return D.esSubida(p); })],
      ['Con foto genérica (por tipo de producto)', cuenta(function (p) { return esGenerica(p.foto); })],
      ['Sin foto', cuenta(function (p) { return !p.foto; })],
      ['Con marca', cuenta(function (p) { return p.marca; })],
      ['Sin categoría válida', cuenta(function (p) { return !ubicar(p); })],
      ['Categorías', CAT.lineas.length + ' (' + CAT.lineas.filter(function (l) { return l.oculta; }).length + ' ocultas)'],
      ['Destacados en el inicio', CAT.destacados.length],
      ['Última actualización', fechaHora(CAT.actualizado)]
    ];
    $('#resumen').innerHTML = filasR.map(function (f) {
      return '<div><dt>' + f[0] + '</dt><dd>' + esc(typeof f[1] === 'number' ? f[1].toLocaleString('es-CO') : f[1]) + '</dd></div>';
    }).join('');
  }

  /* ================= Sesión ================= */
  function mostrar(que) {
    $('#cargando').hidden = true;
    $('#login').hidden = que !== 'login';
    $('#panel').hidden = que !== 'panel';
    $('#salir').hidden = que !== 'panel' || D.modo === 'demo';
  }
  $('#aviso-demo').hidden = D.modo !== 'demo';
  D.alCambiarSesion(function (usuario, error) {
    if (error) { $('#cargando').textContent = 'No se pudo conectar con Firebase: ' + mensajeError(error); return; }
    if (!usuario) { mostrar('login'); $('#quien').hidden = true; return; }
    correoSesion = usuario.email || '';
    $('#quien').textContent = correoSesion;
    $('#quien').hidden = !correoSesion;
    D.cargar().then(function (cat) {
      if (cat.error) {
        $('#cargando').hidden = false;
        $('#cargando').textContent = 'No se pudo leer el catálogo en línea (' + mensajeError(cat.error) + '). Recargue la página para intentar de nuevo; no se hicieron cambios.';
        return;
      }
      CAT = cat;
      pintarFiltros();
      pintarUltima();
      pintarIncompleto();
      mostrar('panel');
      var guardada = null;
      try { guardada = sessionStorage.getItem('mya-pestana'); } catch (e) { /* sin almacenamiento */ }
      abrirPestana($('#' + (guardada && $('#' + guardada) ? guardada : 'tab-productos')));
    });
  });
  $('#login').addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('#login-error');
    err.hidden = true;
    D.entrar($('#l-correo').value.trim(), $('#l-clave').value).catch(function (ex) {
      err.textContent = 'No se pudo entrar: ' + mensajeError(ex);
      err.hidden = false;
    });
  });
  $('#salir').addEventListener('click', function () { D.salir(); });
  $('#olvido').hidden = D.modo === 'demo';
  $('#olvido').addEventListener('click', function () {
    var correo = $('#l-correo').value.trim(), err = $('#login-error'), ok = $('#login-ok');
    err.hidden = true; ok.hidden = true;
    if (!correo || !$('#l-correo').checkValidity()) {
      err.textContent = 'Escriba arriba el correo de la cuenta y vuelva a hacer clic en «¿Olvidó su contraseña?».';
      err.hidden = false;
      $('#l-correo').focus();
      return;
    }
    D.recuperarClave(correo).then(function () {
      ok.textContent = 'Si ' + correo + ' es la cuenta de administración, le llegará un correo para crear una contraseña nueva. Revise también la carpeta de spam.';
      ok.hidden = false;
    }).catch(function (ex) {
      err.textContent = 'No se pudo enviar el correo: ' + mensajeError(ex);
      err.hidden = false;
    });
  });
})();
