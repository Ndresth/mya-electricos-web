/*
 * Sitio público: inicio, catálogo, ficha de producto, buscador con sugerencias y elementos comunes.
 * Los datos vienen de js/datos.js (Firestore, con copia en el navegador y respaldo en js/catalogo.js).
 */
(function () {
  'use strict';
  var MYA = window.MYA, E = MYA.empresa, D = MYA.datos;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function wa(mensaje) { return 'https://wa.me/' + E.whatsapp + '?text=' + encodeURIComponent(mensaje); }
  function linkWa(mensaje, clase, texto, extra) {
    return '<a class="' + clase + '" target="_blank" rel="noopener" href="' + esc(wa(mensaje)) + '"' + (extra || '') + '>' + texto + '</a>';
  }
  function num(n) { return Number(n || 0).toLocaleString('es-CO'); }
  function evento(nombre, datos) { if (typeof MYA.evento === 'function') MYA.evento(nombre, datos || {}); }
  function urlProducto(p) {
    var base = location.origin + location.pathname.replace(/[^/]*$/, '');
    return base + 'productos.html?p=' + encodeURIComponent(p.id);
  }

  var ICONO_WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';
  /* Producto sin foto: recuadro con cámara y «Foto no disponible». No usar un ícono de "imagen" genérico:
     los visitantes lo confunden con una foto que no cargó. */
  var SIN_FOTO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">' +
    '<rect width="160" height="160" rx="10" fill="#f5f6f9"/>' +
    '<g fill="none" stroke="#9aa1b1" stroke-width="4" stroke-linejoin="round"><path d="M54 50h12l6-9h16l6 9h12a6 6 0 0 1 6 6v30a6 6 0 0 1-6 6H54a6 6 0 0 1-6-6V56a6 6 0 0 1 6-6z"/><circle cx="80" cy="71" r="11"/></g>' +
    '<text x="80" y="122" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif" font-size="14" font-weight="600" fill="#5a6072">Foto no disponible</text></svg>');

  /* Nombres populares (js/apodos.js): «taco» encuentra los breakers. Solo amplían la búsqueda, no se muestran. */
  function apodosDe(p) {
    var reglas = MYA.apodos || [], s = norm(p.grupo + ' | ' + p.nombre), out = [];
    for (var i = 0; i < reglas.length; i++) if (reglas[i][0].test(s)) out.push(reglas[i][1]);
    return out.join(' ');
  }

  /* Variantes: del nombre se separan las características (calibre, color, medida, potencia…). Lo que queda
     (tipo de artículo y marca) es la familia; los artículos de una familia se ofrecen como opciones en la ficha. */
  var ATRIBUTOS = [
    ['Calibre', /#\s?\d{1,2}(?:\/0)?\b|\b[1-4]\/0\b(?!\s?")|\b\d{1,2}\s?awg\b|\bawg\s?#?\d{1,2}\b/g],
    ['Luz', /\b\d{4}\s?k\b|\bluz (?:calida|fria|blanca|dia|neutra|amarilla)\b/g],
    ['Potencia', /\b\d+(?:[.,]\d+)?\s?(?:w|watts?)\b/g],
    ['Capacidad', /\b\d+(?:[.,]\d+)?\s?(?:uf|mfd)\b/g],
    ['Tensión', /\b\d+(?:-\d+)?\s?v(?:ac|dc)?\b|\b\d+(?:[.,]\d+)?\s?kv\b/g],
    ['Corriente', /\b\d+(?:[.,]\d+)?\s?(?:amps?|a)\b/g],
    ['Medida', /\b\d+(?:[.,]\d+)?\s?x\s?\d+(?:[.,]\d+|\/\d+)?(?:\s?x\s?\d+(?:[.,]\d+)?)?(?:\s?(?:mm|cm|mts?|m)\b|\s?")?|\b\d+(?:\s?-\s?|\s)\d\/\d{1,2}\s?"?|\b\d\/\d{1,2}\s?"?|\b\d+(?:[.,]\d+)?\s?(?:"|pulg(?:adas)?\b|mm\b|cm\b|mts?\b|metros?\b)/g],
    ['Color', /\b(?:azul|roj[oa]|negr[oa]|blanc[oa]|verde|amarill[oa]|gris|naranja|marron|cafe|morad[oa]|violeta|rosad[oa]|transparente|dorad[oa]|platead[oa]|beige|crema|marfil|grafito|rgb|multicolor)\b/g]
  ];
  /* Minúsculas y sin tildes, con la misma longitud que el original (para recortar el texto original) */
  function plano(s) {
    return String(s || '').replace(/[^\u0000-\u007f]/g, function (c) { return c.normalize('NFD').charAt(0); }).toLowerCase();
  }
  function variante(nombre) {
    var orig = String(nombre || ''), s = plano(orig), atr = {}, ver = {};
    ATRIBUTOS.forEach(function (a) {
      var claves = [], textos = [];
      s = s.replace(a[1], function (m, i) {
        claves.push(m.replace(/(\d)\s+(?=\d\/)/g, '$1-').replace(/\s+/g, ''));
        textos.push(orig.substr(i, m.length).trim());
        return new Array(m.length + 1).join(' ');
      });
      if (claves.length) { atr[a[0]] = claves.join(' '); ver[a[0]] = textos.join(' '); }
    });
    var familia = s.replace(/\b(de|x|con|para|y|por|amps?|a)\b/g, ' ').replace(/[^a-z0-9/]+/g, ' ').replace(/(^| )\/+(?= |$)/g, ' ').trim();
    return { familia: familia, atr: atr, ver: ver };
  }
  /* Texto de cada opción: unidades uniformes («8AMP» y «8 amp» → «8 A») y colores con mayúscula inicial */
  function etiquetaValor(clase, clave, texto) {
    if (!clave) return 'Sin indicar';
    var t = String(texto || clave).replace(/\s+/g, ' ').trim(), m;
    if (clase === 'Color' || clase === 'Luz' && !/\d/.test(t)) { t = t.toLowerCase(); return t === 'rgb' ? 'RGB' : t.charAt(0).toUpperCase() + t.slice(1); }
    if (clase === 'Calibre') return t.replace(/#\s+/, '#').replace(/(\d)\s?awg/i, '$1 AWG');
    m = clave.match(/^([\d.,]+(?:-[\d.,]+)?)(amps?|a|w|watts?|k|vac|vdc|v|kv|uf|mfd)$/);
    if (m) return m[1] + ' ' + { amp: 'A', amps: 'A', a: 'A', w: 'W', watt: 'W', watts: 'W', k: 'K', v: 'V', vac: 'V AC', vdc: 'V DC', kv: 'kV', uf: 'µF', mfd: 'µF' }[m[2]];
    return t;
  }
  /* Características que hacen falta para distinguir los artículos de una familia: primero las que todos
     tienen escritas y las que más separan; se omiten las que no agregan nada. */
  function clasesFamilia(fam) {
    var distintos = function (clases) {
      var vistos = {};
      fam.forEach(function (it) { vistos[clases.map(function (c) { return it.atr[c] || ''; }).join('|')] = 1; });
      return Object.keys(vistos).length;
    };
    var vacios = function (c) { return fam.filter(function (it) { return !it.atr[c]; }).length; };
    var cand = ATRIBUTOS.map(function (a) { return a[0]; }).filter(function (c) { return distintos([c]) > 1; });
    cand.sort(function (a, b) { return vacios(a) - vacios(b) || distintos([b]) - distintos([a]); });
    var elegidas = [];
    cand.forEach(function (c) { if (distintos(elegidas.concat(c)) > distintos(elegidas)) elegidas.push(c); });
    return ATRIBUTOS.map(function (a) { return a[0]; }).filter(function (c) { return elegidas.indexOf(c) !== -1; });
  }
  /* Orden natural de los valores: 1/2 < 3/4 < 1 < 1-1/4; en calibres, del más delgado al más grueso */
  function numeros(v) {
    return (v.match(/\d+[-\s]\d\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?/g) || []).map(function (x) {
      var m = x.match(/^(\d+)[-\s](\d)\/(\d+)$/);
      if (m) return +m[1] + m[2] / m[3];
      m = x.match(/^(\d+)\/(\d+)$/);
      return m ? m[1] / m[2] : parseFloat(x.replace(',', '.'));
    });
  }
  function compararValor(clase, a, b) {
    if (clase === 'Color') return a.localeCompare(b, 'es');
    var na = numeros(a), nb = numeros(b);
    if (clase === 'Calibre') {
      var ca = /\/0/.test(a) ? 100 + na[0] : -na[0], cb = /\/0/.test(b) ? 100 + nb[0] : -nb[0];
      return ca - cb;
    }
    for (var i = 0; i < Math.max(na.length, nb.length); i++) {
      if ((na[i] || 0) !== (nb[i] || 0)) return (na[i] || 0) - (nb[i] || 0);
    }
    return a.localeCompare(b, 'es');
  }
  /* ================= Estado de los datos ================= */
  var CAT = D ? D.enCache() : { productos: [], lineas: MYA.lineas, destacados: [], actualizado: 0, origen: 'semilla' };
  var IDX = indexar(CAT);
  var esperandoDatos = !!(D && D.modo === 'firebase' && CAT.origen === 'semilla');

  /* Mapa de líneas y subcategorías visibles, y productos que se pueden mostrar */
  function indexar(cat) {
    var info = {}, lineas = [], porLinea = {};
    cat.lineas.forEach(function (l, i) {
      if (l.oculta) return;
      var grupos = [];
      l.grupos.forEach(function (g, k) {
        if (g.oculta) return;
        grupos.push(g);
        info[l.id + '|' + g.nombre] = {
          l: l, g: g, k: k, pos: i * 100 + k,
          base: norm(l.nombre + ' ' + g.nombre + ' ' + (g.marcas || []).join(' ') + ' ' + (g.items || []).join(' '))
        };
      });
      if (grupos.length) { lineas.push(l); porLinea[l.id] = 0; }
    });
    var visibles = [];
    cat.productos.forEach(function (p, n) {
      var inf = info[p.linea + '|' + p.grupo];
      if (!inf || p.oculto) return;
      porLinea[p.linea]++;
      visibles.push({ p: p, inf: inf, n: n, texto: norm(p.nombre + ' ' + p.marca + ' ' + p.referencia + ' ' + p.descripcion) });
    });
    var porId = {};
    visibles.forEach(function (it) { porId[it.p.id] = it; });
    return { info: info, lineas: lineas, visibles: visibles, porId: porId, porLinea: porLinea, familias: null, conApodos: false };
  }
  /* Apodos y familias se calculan la primera vez que se necesitan (al buscar o al abrir una ficha),
     no al cargar cada página: así el inicio no paga ese trabajo. */
  function prepararApodos() {
    if (IDX.conApodos) return;
    IDX.visibles.forEach(function (it) { var a = apodosDe(it.p); if (a) it.texto += ' ' + norm(a); });
    IDX.conApodos = true;
  }
  function familias() {
    if (!IDX.familias) {
      IDX.familias = {};
      IDX.visibles.forEach(function (it) {
        var v = variante(it.p.nombre);
        it.fam = v.familia; it.atr = v.atr; it.ver = v.ver;
        (IDX.familias[v.familia] = IDX.familias[v.familia] || []).push(it);
      });
    }
    return IDX.familias;
  }

  function linea(id) { return IDX.lineas.filter(function (l) { return l.id === id; })[0]; }
  function hayPrecios() { return IDX.visibles.some(function (it) { return it.p.precio !== null; }); }

  /* Búsqueda por palabras: todas deben aparecer; el puntaje ordena por relevancia. Acepta plurales
     («breakers», «luces») y nombres populares. Si ningún producto tiene todas las palabras, devuelve los que
     tienen más (al menos la mitad) y marca el resultado como «parcial». */
  var VACIAS = { de: 1, del: 1, la: 1, el: 1, los: 1, las: 1, para: 1, con: 1, por: 1, un: 1, una: 1, y: 1, en: 1 };
  function formas(t) {
    var f = [t];
    if (t.length > 4 && /ces$/.test(t)) f.push(t.slice(0, -3) + 'z');
    if (t.length > 4 && /es$/.test(t)) f.push(t.slice(0, -2));
    if (t.length > 3 && /s$/.test(t)) f.push(t.slice(0, -1));
    return f;
  }
  function puntosTermino(it, nombre, marcaRef, t) {
    var f = formas(t), mejor = 0;
    for (var k = 0; k < f.length && mejor < 5; k++) {
      var x = f[k], i = nombre.indexOf(x);
      var pt = i === 0 ? 5 : i !== -1 ? 3 : marcaRef.indexOf(x) !== -1 ? 3 : it.texto.indexOf(x) !== -1 ? 2 : it.inf.base.indexOf(x) !== -1 ? 1 : 0;
      if (pt > mejor) mejor = pt;
    }
    return mejor;
  }
  function buscar(texto, lista) {
    var todos = norm(texto).split(/\s+/).filter(Boolean);
    var terminos = todos.filter(function (t) { return !VACIAS[t]; });
    if (!terminos.length) terminos = todos;
    if (!terminos.length) return lista.map(function (it) { return { it: it, puntos: 0 }; });
    prepararApodos();
    var out = [], candidatos = [], cuantos = terminos.map(function () { return 0; }), maximo = 0;
    lista.forEach(function (it) {
      var nombre = norm(it.p.nombre), marcaRef = norm(it.p.marca + ' ' + it.p.referencia), puntos = 0, cumple = 0, pts = [];
      for (var i = 0; i < terminos.length; i++) {
        var pt = puntosTermino(it, nombre, marcaRef, terminos[i]);
        pts.push(pt);
        if (pt) { puntos += pt; cumple++; cuantos[i]++; }
      }
      if (cumple === terminos.length) out.push({ it: it, puntos: puntos });
      else if (!out.length && cumple && terminos.length > 1) {
        candidatos.push({ it: it, pts: pts, cumple: cumple });
        if (cumple > maximo) maximo = cumple;
      }
    });
    if (out.length || maximo * 2 < terminos.length) return out;
    /* Parecidos: los que cumplen más palabras; primero los que tienen las palabras menos comunes */
    var peso = cuantos.map(function (n) { return Math.log(1 + lista.length / (n || 1)); });
    var parecidos = candidatos.filter(function (c) { return c.cumple === maximo; }).map(function (c) {
      return { it: c.it, puntos: c.pts.reduce(function (s, x, i) { return s + x * peso[i]; }, 0) };
    });
    parecidos.parcial = true;
    return parecidos;
  }

  /* ================= Fotos ================= */
  /* Fotos del sitio (img/prod): inmediatas. Fotos subidas: se piden solo cuando se ven. */
  function imgHtml(ref, tam, alt, clase) {
    var src = D ? D.urlFotoSync(ref, tam) : null;
    var pend = !src && ref && ref.indexOf('fs:') === 0;
    var dim = tam === 'grande' ? '' : ' width="360" height="360"';   /* las grandes van en el carrusel del inicio: sin tamaño para no pedirlas antes de tiempo */
    return '<img' + (clase ? ' class="' + clase + '"' : '') + ' src="' + esc(src || SIN_FOTO) + '"' + dim +
      (pend ? ' data-ref="' + esc(ref) + '" data-tam="' + tam + '"' : '') + ' alt="' + esc(alt || '') + '" loading="lazy" decoding="async">';
  }
  var observador = 'IntersectionObserver' in window ? new IntersectionObserver(function (entradas) {
    entradas.forEach(function (en) {
      if (!en.isIntersecting) return;
      observador.unobserve(en.target);
      cargarFoto(en.target);
    });
  }, { rootMargin: '300px' }) : null;
  function cargarFoto(img) {
    var ref = img.getAttribute('data-ref');
    if (!ref) return;
    img.removeAttribute('data-ref');
    D.urlFoto(ref, img.getAttribute('data-tam')).then(function (src) { if (src) img.src = src; });
  }
  function fotosPendientes(cont) {
    $$('img[data-ref]', cont).forEach(function (img) { if (observador) observador.observe(img); else cargarFoto(img); });
  }

  /* ================= Elementos comunes (una sola vez) ================= */
  function decorarWhatsApp(cont) {
    $$('.ico-wa', cont).forEach(function (el) { if (!el.querySelector('svg')) el.insertAdjacentHTML('afterbegin', ICONO_WA); });
    $$('[data-wa]', cont).forEach(function (a) { a.href = wa(a.getAttribute('data-wa')); a.target = '_blank'; a.rel = 'noopener'; });
  }
  decorarWhatsApp(document);
  $$('[data-whatsapp-visible]').forEach(function (el) { el.textContent = E.whatsappVisible; });
  var anio = $('#anio');
  if (anio) anio.textContent = new Date().getFullYear();

  /* Clics a WhatsApp: se cuentan en la analítica (si el visitante la aceptó) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="https://wa.me/"]');
    if (!a) return;
    var cont = a.closest('[data-pid]'), it = cont && IDX.porId[cont.getAttribute('data-pid')];
    var zona = a.closest('[data-zona]');
    evento('generate_lead', {
      method: 'whatsapp', ubicacion: zona ? zona.getAttribute('data-zona') : (a.className.indexOf('flot-wa') !== -1 ? 'flotante' : 'pagina'),
      item_id: it ? it.p.id : undefined, item_name: it ? it.p.nombre : undefined, item_category: it ? it.inf.l.nombre : undefined
    });
  });

  /* Menú principal */
  var panel = $('#menu-panel'), mb = $('.menu-btn');
  if (panel && mb) {
    var cerrarMenu = function () { panel.hidden = true; mb.setAttribute('aria-expanded', 'false'); };
    mb.addEventListener('click', function (e) {
      e.stopPropagation();
      panel.hidden = !panel.hidden;
      mb.setAttribute('aria-expanded', String(!panel.hidden));
    });
    panel.addEventListener('click', function (e) { if (e.target.closest('a')) cerrarMenu(); });
    document.addEventListener('click', function (e) { if (!panel.contains(e.target)) cerrarMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { cerrarMenu(); mb.focus(); } });
  }

  /* Pie: en celular las listas empiezan cerradas */
  if (window.matchMedia('(max-width: 600px)').matches) $$('.pie details').forEach(function (d) { d.open = false; });

  /* Formulario de cotización → WhatsApp */
  var form = $('#form-cotizar');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var msg = 'Hola, soy ' + d.get('nombre') + '.';
      if (d.get('ciudad')) msg += ' Escribo desde ' + d.get('ciudad') + '.';
      if (d.get('linea')) msg += '\nLínea de interés: ' + d.get('linea') + '.';
      msg += '\n' + d.get('mensaje');
      evento('generate_lead', { method: 'whatsapp', ubicacion: 'formulario' });
      window.open(wa(msg), '_blank', 'noopener');
    });
  }

  /* Formulario de PQR (terminos.html, #form-pqr) → WhatsApp. No guarda nada: arma el mensaje y abre WhatsApp. */
  var pqr = $('#form-pqr');
  if (pqr) {
    pqr.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (id) { return $('#' + id).value.replace(/\s+/g, ' ').trim(); };
      var error = $('#pqr-error'), falta = !v('pqr-nombre') ? 'pqr-nombre' : !$('#pqr-mensaje').value.trim() ? 'pqr-mensaje' : '';
      $$('input, textarea', pqr).forEach(function (c) { c.removeAttribute('aria-invalid'); });
      if (falta) {
        error.textContent = falta === 'pqr-nombre' ? 'Escriba su nombre completo.' : 'Escriba su mensaje.';
        error.hidden = false;
        $('#' + falta).setAttribute('aria-invalid', 'true');
        $('#' + falta).focus();
        return;
      }
      error.hidden = true;
      var msg = 'PQR · ' + v('pqr-tipo') + '\nNombre: ' + v('pqr-nombre') +
        (v('pqr-doc') ? '\nCédula o NIT: ' + v('pqr-doc') : '') +
        (v('pqr-factura') ? '\nFactura o pedido: ' + v('pqr-factura') : '') +
        '\n\n' + $('#pqr-mensaje').value.trim();
      /* «Enviar por correo» abre el programa de correo con el mismo texto; el otro botón, WhatsApp */
      if (e.submitter && e.submitter.getAttribute('data-via') === 'correo' && E.correo) {
        evento('generate_lead', { method: 'email', ubicacion: 'pqr' });
        location.href = 'mailto:' + E.correo + '?subject=' + encodeURIComponent('PQR · ' + v('pqr-tipo') + ' · ' + v('pqr-nombre')) + '&body=' + encodeURIComponent(msg);
        return;
      }
      evento('generate_lead', { method: 'whatsapp', ubicacion: 'pqr' });
      window.open(wa(msg), '_blank', 'noopener');
    });
  }

  /* Volver arriba */
  var arriba = $('.flot-arriba');
  if (arriba) {
    arriba.addEventListener('click', function () { window.scrollTo({ top: 0 }); });
    var verArriba = function () { arriba.hidden = window.scrollY < 600; };
    window.addEventListener('scroll', verArriba, { passive: true });
    verArriba();
  }

  /* Carruseles: flechas, puntos y, si tienen data-auto, avance automático con botón de pausa */
  var carruseles = [];
  $$('.carrusel').forEach(function (c) {
    var pista = $('.pista', c), puntos = $('.puntos', c);
    var auto = Number(c.getAttribute('data-auto')) || 0;
    /* Una página = el ancho visible más el espacio entre tarjetas; la última puede quedar incompleta */
    var paso = function () { return pista.clientWidth + (parseFloat(getComputedStyle(pista).columnGap) || 0); };
    var paginas = function () { return pista.clientWidth ? Math.max(1, Math.ceil((pista.scrollWidth - 2) / paso())) : 1; };
    var actual = function () {
      if (!pista.clientWidth) return 0;
      var max = pista.scrollWidth - pista.clientWidth;
      return max > 0 && pista.scrollLeft >= max - 2 ? paginas() - 1 : Math.round(pista.scrollLeft / paso());
    };
    var ir = function (i) { var n = paginas(); pista.scrollTo({ left: ((i % n) + n) % n * paso() }); };
    var pintar = function () {
      var n = paginas();
      $$('.ant, .sig', c).forEach(function (b) { b.hidden = n < 2; });
      if (!puntos) return;
      if (puntos.children.length !== n) {
        puntos.innerHTML = '';
        if (n > 1) {
          for (var i = 0; i < n; i++) {
            var b = document.createElement('button');
            b.type = 'button';
            b.setAttribute('aria-label', 'Ir a la página ' + (i + 1) + ' de ' + n);
            (function (k) { b.addEventListener('click', function () { ir(k); }); })(i);
            puntos.appendChild(b);
          }
        }
      }
      var a = Math.min(actual(), n - 1);
      for (var j = 0; j < puntos.children.length; j++) puntos.children[j].setAttribute('aria-current', String(j === a));
    };
    var ant = $('.ant', c), sig = $('.sig', c);
    if (ant) ant.addEventListener('click', function () { ir(actual() - 1); });
    if (sig) sig.addEventListener('click', function () { ir(actual() + 1); });
    pista.addEventListener('scroll', function () { window.requestAnimationFrame(pintar); }, { passive: true });
    window.addEventListener('resize', pintar);
    pintar();
    carruseles.push(pintar);
    if (auto && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var pausa = false, detenido = false;
      var boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'pausa-c';
      boton.setAttribute('aria-label', 'Pausar el carrusel');
      boton.setAttribute('aria-pressed', 'false');
      boton.addEventListener('click', function () {
        detenido = !detenido;
        boton.setAttribute('aria-pressed', String(detenido));
        boton.setAttribute('aria-label', detenido ? 'Reanudar el carrusel' : 'Pausar el carrusel');
      });
      c.appendChild(boton);
      c.addEventListener('pointerenter', function () { pausa = true; });
      c.addEventListener('pointerleave', function () { pausa = false; });
      c.addEventListener('focusin', function () { pausa = true; });
      c.addEventListener('focusout', function () { pausa = false; });
      setInterval(function () { if (!pausa && !detenido && !document.hidden) ir(actual() + 1); }, auto);
    }
  });
  function refrescarCarruseles() { carruseles.forEach(function (f) { f(); }); }
  /* Ajuste por tarjetas (scroll-snap) solo después de cargar: ver .snap en styles.css */
  if (carruseles.length) {
    var activarSnap = function () { setTimeout(function () { document.documentElement.classList.add('snap'); }, 0); };
    if (document.readyState === 'complete') activarSnap(); else window.addEventListener('load', activarSnap);
  }

  /* Datos de la empresa: solo se muestran los que están configurados en js/catalogo.js */
  (function pintarEmpresa() {
    $$('[data-empresa]').forEach(function (el) {
      var clave = el.getAttribute('data-empresa'), v = E[clave];
      if (!v) return;
      el.textContent = v;
      if (el.tagName === 'A' && /^correo/.test(clave)) el.href = 'mailto:' + v;   /* correo, correoDatos */
    });
    $$('[data-empresa-fila]').forEach(function (el) { el.hidden = !E[el.getAttribute('data-empresa-fila')]; });
    $$('[data-texto]').forEach(function (el) { var v = E[el.getAttribute('data-texto')]; if (v) el.textContent = v; });
    var horario = $('#contacto-horario');
    if (horario) horario.hidden = !E.horario;
    var pieEmp = $('#pie-empresa');
    if (pieEmp) {
      var filas = [['Horario', E.horario], ['NIT', E.nit]].filter(function (f) { return f[1]; });
      pieEmp.innerHTML = filas.map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('');
      pieEmp.hidden = !filas.length;
    }
    var redes = $('#pie-redes'), lista = (E.redes || []).filter(function (r) { return r && r.url && /^https:\/\//.test(r.url); });
    if (redes) {
      redes.innerHTML = lista.map(function (r) { return '<li><a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.nombre || r.url) + '</a></li>'; }).join('');
      redes.hidden = !lista.length;
    }
    var serv = $('#servicios-lista'), lservicios = (MYA.servicios || []).filter(Boolean);
    if (serv) {
      serv.innerHTML = lservicios.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
      serv.hidden = !lservicios.length;
    }
  })();

  /* ================= Lo que depende de los datos ================= */
  function pintarComunes() {
    if (panel) {
      panel.innerHTML = '<a class="solo-movil" href="index.html">Inicio</a>' +
        '<a class="solo-movil" href="productos.html">Todos los productos</a>' +
        IDX.lineas.map(function (l) { return '<a href="productos.html#' + esc(l.id) + '">' + esc(l.nombre) + ' <span class="n">' + num(IDX.porLinea[l.id] || 0) + '</span></a>'; }).join('') +
        '<a class="solo-movil" href="index.html#servicios">Servicios</a><a class="solo-movil" href="index.html#nosotros">Nosotros</a>' +
        '<a class="solo-movil" href="index.html#preguntas">Preguntas frecuentes</a><a class="solo-movil" href="index.html#contacto">Contacto</a>';
    }
    var pie = $('#pie-lineas');
    if (pie) pie.innerHTML = IDX.lineas.map(function (l) { return '<li><a href="productos.html#' + esc(l.id) + '">' + esc(l.nombre) + '</a></li>'; }).join('');
    var sel = $('#f-linea');
    if (sel) {
      var valor = sel.value;
      sel.innerHTML = '<option value="">Seleccione (opcional)</option>' + IDX.lineas.map(function (l) { return '<option>' + esc(l.nombre) + '</option>'; }).join('');
      sel.value = valor;
    }
  }

  function pintarInicio() {
    var circulos = $('#circulos');
    if (circulos) {
      circulos.innerHTML = IDX.lineas.map(function (l) {
        return '<a class="circulo" href="productos.html#' + esc(l.id) + '"><span class="foto">' + imgHtml(l.portada, 'mini', '') + '</span>' + esc(l.nombre) + '</a>';
      }).join('');
      fotosPendientes(circulos);
    }
    var grid = $('#lineas-grid');
    if (grid) {
      grid.innerHTML = IDX.lineas.map(function (l) {
        var n = IDX.porLinea[l.id] || 0;
        return '<a class="linea" href="productos.html#' + esc(l.id) + '"><span class="img">' + imgHtml(l.portada, 'mini', '') + '</span>' +
          '<span class="cuerpo"><h3>' + esc(l.nombre) + '</h3><span class="cant">' + num(n) + (n === 1 ? ' producto' : ' productos') + '</span></span></a>';
      }).join('') +
        '<a class="linea linea-cta" target="_blank" rel="noopener" data-zona="lineas" href="' + esc(wa('Hola, busco un producto que no encontré en el catálogo: ')) + '">' +
        '<span class="cuerpo"><h3>¿No encuentra lo que busca?</h3><span class="cant">Escríbanos y se lo conseguimos</span></span></a>';
      fotosPendientes(grid);
    }
    var ml = $('#marcas-linea');
    if (ml) {
      ml.innerHTML = (MYA.marcasPorLinea || []).filter(function (m) { return linea(m.linea); }).map(function (m, i) {
        var n = IDX.porLinea[m.linea] || 0;
        return '<a class="ml c' + (i % 4 + 1) + '" href="productos.html#' + esc(m.linea) + '"><div class="img"><span class="ml-cert">Certificados RETIE</span>' +
          m.fotos.map(function (f) { return imgHtml(f, 'mini', ''); }).join('') + '</div>' +
          '<div class="banda"><h3>' + esc(m.titulo) + '</h3><p class="marcas-txt">' +
          String(m.marcas || '').split(/\s*·\s*/).filter(Boolean).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</p>' +
          '<span class="ir">Ver ' + num(n) + (n === 1 ? ' producto' : ' productos') + '</span></div></a>';
      }).join('');
    }
    /* Banner principal: cuántos productos tiene la línea de cada diapositiva */
    $$('[data-cuenta-linea]').forEach(function (el) {
      var l = linea(el.getAttribute('data-cuenta-linea')), n = l && IDX.porLinea[l.id];
      if (!n) { el.hidden = true; return; }
      el.innerHTML = '<b>' + num(n) + '</b><span>productos en<br>' + esc(l.nombre.toLowerCase()) + '</span>';
      el.hidden = false;
    });
    pintarDestacados();
    var logos = $('#marcas-logos');
    if (logos && !logos.children.length) {
      logos.innerHTML = (MYA.marcasLogos || []).map(function (m) {
        return '<li><img src="img/marcas/' + m + '.png" alt="' + esc(m.replace(/-/g, ' ')) + '" loading="lazy"></li>';
      }).join('');
    }
    refrescarCarruseles();
  }

  function pintarDestacados() {
    var dest = $('#destacados');
    if (!dest) return;
    var sec = dest.closest('section');
    if (esperandoDatos) { dest.innerHTML = new Array(5).join('<div><div class="dest dest-cargando" aria-hidden="true"></div></div>'); return; }
    var items = CAT.destacados.map(function (id) { return IDX.porId[id]; }).filter(Boolean);
    if (sec) sec.hidden = !items.length;
    dest.innerHTML = items.map(function (it) {
      var p = it.p, ver = 'productos.html?p=' + encodeURIComponent(p.id);
      return '<div><article class="dest' + (p.agotado ? ' es-agotado' : '') + '" data-pid="' + esc(p.id) + '" data-zona="destacados">' +
        '<a class="img" href="' + ver + '" tabindex="-1" aria-hidden="true">' + (p.agotado ? '<span class="agotado">Agotado</span>' : '') + imgHtml(p.foto, 'mini', '') + '</a>' +
        '<div class="info"><p class="dest-cat">' + esc(it.inf.l.nombre) + '</p><h3><a href="' + ver + '">' + esc(p.nombre) + '</a></h3>' +
        (p.marca ? '<p class="dest-marca">' + esc(p.marca) + '</p>' : '') + precioHtml(p) +
        '<div class="dest-acc">' + linkWa(mensajeWa(p), 'btn btn-wa ico-wa', p.agotado ? 'Consultar' : 'Cotizar') +
        '<a class="btn btn-sec" href="' + ver + '" aria-label="Ver ' + esc(p.nombre) + '">Ver</a></div></div></article></div>';
    }).join('');
    decorarWhatsApp(dest);
    fotosPendientes(dest);
  }

  /* Precio y mensaje de WhatsApp de un producto (se usan en tarjetas, ficha y destacados) */
  function precioHtml(p, id) {
    var atr = id ? ' id="' + id + '"' : '';
    if (p.precio === null) return '<p' + atr + ' class="precio sin">Precio por cotización</p>';
    var u = D.porUnidad(p);
    return '<p' + atr + ' class="precio">' + D.precio(p.precio) + (u ? ' <small>' + esc(u) + '</small>' : '') + '</p>';
  }
  function mensajeWa(p) {
    var desc = p.nombre + (p.marca ? ', marca ' + p.marca : '') + (p.referencia ? ', ref. ' + p.referencia : '');
    if (p.agotado) return 'Hola, quiero saber cuándo vuelve a estar disponible: ' + desc + '.\n' + urlProducto(p);
    var u = D.porUnidad(p);
    return 'Hola, quiero cotizar: ' + desc + '.' +
      (p.precio !== null ? ' Precio publicado: ' + D.precio(p.precio) + (u ? ' ' + u : '') + '.' : '') + '\n' + urlProducto(p);
  }

  /* ================= Buscador de la cabecera con sugerencias ================= */
  var buscador = $('.cab .buscador'), campoQ = buscador && $('input', buscador);
  var enCatalogo = !!$('#catalogo');
  if (campoQ && !enCatalogo) {
    var caja = document.createElement('div');
    caja.className = 'sugerencias';
    caja.id = 'sugerencias';
    caja.setAttribute('role', 'listbox');
    caja.setAttribute('aria-label', 'Productos sugeridos');
    caja.hidden = true;
    buscador.appendChild(caja);
    campoQ.setAttribute('role', 'combobox');
    campoQ.setAttribute('aria-autocomplete', 'list');
    campoQ.setAttribute('aria-controls', 'sugerencias');
    campoQ.setAttribute('aria-expanded', 'false');
    var activa = -1, temporizador = null;
    var cerrarSug = function () { caja.hidden = true; campoQ.setAttribute('aria-expanded', 'false'); campoQ.removeAttribute('aria-activedescendant'); activa = -1; };
    var marcar = function (i) {
      var ops = $$('[role="option"]', caja);
      if (!ops.length) return;
      activa = (i + ops.length) % ops.length;
      ops.forEach(function (o, k) { o.setAttribute('aria-selected', String(k === activa)); });
      campoQ.setAttribute('aria-activedescendant', ops[activa].id);
      ops[activa].scrollIntoView({ block: 'nearest' });
    };
    var sugerir = function () {
      var t = campoQ.value.trim();
      if (t.length < 2) { cerrarSug(); return; }
      var todos = buscar(t, IDX.visibles), res = todos.slice().sort(function (a, b) { return b.puntos - a.puntos || a.it.inf.pos - b.it.inf.pos; }).slice(0, 6);
      caja.innerHTML = (todos.parcial ? '<p class="sug-vacio">Sin coincidencia exacta. Productos parecidos:</p>' : '') + res.map(function (r, i) {
        var p = r.it.p;
        return '<a role="option" id="sug-' + i + '" aria-selected="false" href="productos.html?p=' + encodeURIComponent(p.id) + '">' +
          imgHtml(p.foto, 'mini', '') + '<span><b>' + esc(p.nombre) + '</b><small>' + esc(r.it.inf.l.nombre) +
          (p.precio !== null ? ' · ' + esc(D.precio(p.precio)) : '') + '</small></span></a>';
      }).join('') +
        (res.length ? '' : '<p class="sug-vacio">Sin coincidencias. Pruebe con otra palabra o escríbanos por WhatsApp.</p>') +
        '<a role="option" id="sug-todos" aria-selected="false" class="sug-todos" href="productos.html?q=' + encodeURIComponent(t) + '">Ver todos los resultados para «' + esc(t) + '»</a>';
      fotosPendientes(caja);
      caja.hidden = false;
      campoQ.setAttribute('aria-expanded', 'true');
      activa = -1;
    };
    campoQ.addEventListener('input', function () { clearTimeout(temporizador); temporizador = setTimeout(sugerir, 120); });
    campoQ.addEventListener('focus', function () { if (campoQ.value.trim().length >= 2) sugerir(); });
    campoQ.addEventListener('keydown', function (e) {
      if (caja.hidden) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); marcar(activa + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); marcar(activa - 1); }
      else if (e.key === 'Escape') { cerrarSug(); }
      else if (e.key === 'Enter' && activa >= 0) { e.preventDefault(); $$('[role="option"]', caja)[activa].click(); }
    });
    document.addEventListener('click', function (e) { if (!buscador.contains(e.target)) cerrarSug(); });
    buscador.addEventListener('submit', function () { evento('search', { search_term: campoQ.value.trim() }); });
  }

  /* ================= Catálogo (productos.html) ================= */
  var cat = $('#catalogo');
  var catalogo = null;
  if (cat) catalogo = iniciarCatalogo();

  function iniciarCatalogo() {
    var lista = $('#cat-lista'), grid = $('#prods'), cuenta = $('#cuenta'), titulo = $('#cat-titulo'),
      refs = $('#refs'), orden = $('#orden'), campo = $('.cab .buscador input'), catBtn = $('.cat-btn'),
      mas = $('#ver-mas'), selMarca = $('#f-marca'), chkDisp = $('#f-disp'), chkPrecio = $('#f-precio'), avisoCarga = $('#aviso-carga');
    var POR_PAGINA = 24;
    var est = { linea: null, grupo: null, q: new URLSearchParams(location.search).get('q') || '', vista: 'grid', mostrar: POR_PAGINA, marca: '' };
    try { est.vista = localStorage.getItem('mya-vista') === 'lista' ? 'lista' : 'grid'; } catch (e) { /* sin almacenamiento */ }

    function pintarLista() {
      var porGrupo = {};   /* productos visibles por subcategoría (línea/índice) */
      IDX.visibles.forEach(function (it) { var c = it.inf.l.id + '/' + it.inf.k; porGrupo[c] = (porGrupo[c] || 0) + 1; });
      lista.innerHTML = '<li><a href="#todos" data-l="">Todos los productos <span class="n">' + num(IDX.visibles.length) + '</span></a></li>' + IDX.lineas.map(function (l) {
        var visibles = l.grupos.map(function (g, k) { return { g: g, k: k }; }).filter(function (x) { return !x.g.oculta; });
        var sub = visibles.length > 1 ? '<ul>' + visibles.map(function (x) {
          return '<li><a href="#' + esc(l.id) + '/' + x.k + '" data-l="' + esc(l.id) + '" data-g="' + x.k + '">' + esc(x.g.nombre) +
            ' <span class="n">' + num(porGrupo[l.id + '/' + x.k] || 0) + '</span></a></li>';
        }).join('') + '</ul>' : '';
        return '<li><a href="#' + esc(l.id) + '" data-l="' + esc(l.id) + '">' + esc(l.nombre) + ' <span class="n">' + num(IDX.porLinea[l.id]) + '</span></a>' + sub + '</li>';
      }).join('');
    }
    function leerHash() {
      var h = decodeURIComponent(location.hash.slice(1)).split('/');
      var l = linea(h[0]);
      est.linea = l ? l.id : null;
      var g = l && h[1] !== undefined ? l.grupos[Number(h[1])] : null;
      est.grupo = g && !g.oculta ? Number(h[1]) : null;
    }
    function resultados() {
      var base = IDX.visibles.filter(function (it) {
        if (est.q.trim()) return true;
        if (est.linea && it.p.linea !== est.linea) return false;
        if (est.grupo !== null && it.inf.k !== est.grupo) return false;
        return true;
      });
      var encontrados = buscar(est.q, base);
      var res = encontrados.filter(function (r) {
        var p = r.it.p;
        if (chkDisp.checked && p.agotado) return false;
        if (chkPrecio.checked && p.precio === null) return false;
        if (est.marca && norm(p.marca) !== norm(est.marca)) return false;
        return true;
      });
      var o = orden.value, buscando = !!est.q.trim();
      /* En el orden del catálogo, dentro de cada subcategoría van primero los productos con foto */
      var sinFoto = function (r) { return r.it.p.foto ? 0 : 1; };
      res.sort(function (a, b) {
        var pa = a.it.p, pb = b.it.p;
        if (o === 'az') return pa.nombre.localeCompare(pb.nombre, 'es');
        if (o === 'za') return pb.nombre.localeCompare(pa.nombre, 'es');
        if (o === 'pmin' || o === 'pmax') {
          if (pa.precio === null || pb.precio === null) return (pa.precio === null) - (pb.precio === null) || a.it.n - b.it.n;
          return o === 'pmin' ? pa.precio - pb.precio : pb.precio - pa.precio;
        }
        if (buscando && b.puntos !== a.puntos) return b.puntos - a.puntos;
        return a.it.inf.pos - b.it.inf.pos || sinFoto(a) - sinFoto(b) || a.it.n - b.it.n;
      });
      res.parcial = !!encontrados.parcial;
      return { res: res, base: base };
    }
    function tarjeta(it) {
      var p = it.p, ver = 'productos.html?p=' + encodeURIComponent(p.id);
      return '<article class="prod' + (p.agotado ? ' es-agotado' : '') + '" data-pid="' + esc(p.id) + '" data-zona="catalogo">' +
        '<a class="img prod-ver" href="' + ver + '" data-id="' + esc(p.id) + '" tabindex="-1" aria-hidden="true">' +
        (p.agotado ? '<span class="agotado">Agotado</span>' : '') + imgHtml(p.foto, 'mini', '') + '</a>' +
        '<div class="datos"><p class="prod-marca">' + esc(p.marca || p.grupo) + '</p>' +
        '<h3><a class="prod-ver" href="' + ver + '" data-id="' + esc(p.id) + '">' + esc(p.nombre) + '</a></h3>' +
        (p.referencia ? '<p class="disp">Ref. ' + esc(p.referencia) + '</p>' : '') + precioHtml(p) +
        linkWa(mensajeWa(p), 'btn btn-wa', ICONO_WA + (p.agotado ? 'Consultar' : 'Cotizar')) + '</div></article>';
    }
    function pintar() {
      var datosRes = resultados(), res = datosRes.res;
      var l = est.linea && linea(est.linea), buscando = !!est.q.trim();
      titulo.textContent = buscando ? 'Resultados para “' + est.q.trim() + '”'
        : !l ? 'Todos los productos'
        : est.grupo !== null ? l.grupos[est.grupo].nombre : l.nombre;

      /* Filtro de marca: solo las marcas presentes en lo que se está viendo */
      var marcas = {};
      datosRes.base.forEach(function (it) { if (it.p.marca) marcas[it.p.marca] = 1; });
      var nombresMarca = Object.keys(marcas).sort(function (a, b) { return a.localeCompare(b, 'es'); });
      selMarca.innerHTML = '<option value="">Todas las marcas</option>' + nombresMarca.map(function (m) { return '<option>' + esc(m) + '</option>'; }).join('');
      if (est.marca && !marcas[est.marca]) est.marca = '';
      selMarca.value = est.marca;
      selMarca.closest('.f-marca').hidden = !nombresMarca.length;

      if (esperandoDatos) {
        cuenta.textContent = 'Cargando precios…';
        grid.className = 'prods' + (est.vista === 'lista' ? ' en-lista' : '');
        grid.innerHTML = new Array(8).join('<div class="prod prod-cargando" aria-hidden="true"><span></span><span></span><span></span></div>');
        mas.hidden = true;
        $('#sin-resultados').hidden = true;
        refs.innerHTML = '';
      } else {
        var visibles = res.slice(0, est.mostrar);
        cuenta.textContent = !res.length ? 'Sin resultados'
          : res.parcial ? 'Ningún producto tiene todas las palabras. Estos son los ' + num(res.length) + ' más parecidos.'
          : 'Mostrando 1–' + num(visibles.length) + ' de ' + num(res.length) + (res.length === 1 ? ' producto' : ' productos');
        grid.className = 'prods' + (est.vista === 'lista' ? ' en-lista' : '');
        grid.innerHTML = visibles.map(function (r) { return tarjeta(r.it); }).join('');
        fotosPendientes(grid);
        mas.hidden = res.length <= visibles.length;
        mas.textContent = 'Ver más productos (' + Math.min(POR_PAGINA, res.length - visibles.length) + ' de ' + num(res.length - visibles.length) + ' restantes)';
        $('#sin-resultados').hidden = res.length > 0;

        var bloques = [];
        res.forEach(function (r) { if (bloques.indexOf(r.it.inf) === -1 && !bloques.some(function (b) { return b.g === r.it.inf.g; })) bloques.push(r.it.inf); });
        bloques.sort(function (a, b) { return a.pos - b.pos; });
        /* Recuadro "referencias que manejamos": solo para subcategorías con marcas o referencias escritas en el panel */
        refs.innerHTML = (buscando ? bloques.slice(0, 3) : est.linea ? bloques : []).filter(function (inf) {
          return inf.g.marcas.length || inf.g.items.length;
        }).map(function (inf) {
          var g = inf.g;
          return '<div class="refs"><h3>' + esc(g.nombre) + ': referencias que manejamos</h3>' +
            (g.marcas.length ? '<p class="marcas"><b>Marcas:</b> ' + esc(g.marcas.join(', ')) + '</p>' : '') +
            (g.items.length ? '<ul>' + g.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</div>';
        }).join('');
      }

      var actualizado = $('#actualizado');
      if (actualizado) {
        actualizado.hidden = !(CAT.fechaPrecios && hayPrecios());
        /* Mientras llegan los precios en línea la fecha ocupa su lugar sin verse: al aparecer no mueve los productos */
        actualizado.style.visibility = esperandoDatos ? 'hidden' : '';
        actualizado.textContent = 'Precios actualizados el ' + D.fecha(CAT.fechaPrecios) + '.';
      }
      $$('a', lista).forEach(function (a) {
        var al = a.getAttribute('data-l'), ag = a.getAttribute('data-g');
        var activo = !buscando && (al || null) === est.linea && (ag === null ? est.grupo === null : Number(ag) === est.grupo);
        a.classList.toggle('activo', activo);
        if (activo) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        if (ag === null) a.parentNode.classList.toggle('abierto', !buscando && !!al && al === est.linea);
      });
      $$('.vista button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === est.vista)); });
      document.title = (buscando ? 'Buscar «' + est.q.trim() + '»' : l ? (est.grupo !== null ? l.grupos[est.grupo].nombre : l.nombre) : 'Productos') + ' | M&A Eléctricos e Ingeniería';
    }
    function reiniciarPagina() { est.mostrar = POR_PAGINA; }

    /* ---------- Ficha de producto (productos.html?p=<id>) ---------- */
    var ficha = $('#ficha');
    function porId(id) { var it = IDX.porId[id]; return it ? it.p : null; }
    function fichaUrlSinP() {
      var q = new URLSearchParams(location.search); q.delete('p');
      var s = q.toString();
      return location.pathname + (s ? '?' + s : '') + location.hash;
    }
    function datosEstructurados(p, it, info) {
      var viejo = $('#ld-producto');
      if (viejo) viejo.remove();
      if (!p) return;
      var img = D.urlFotoSync(p.foto, 'grande');
      var ld = { '@context': 'https://schema.org', '@type': 'Product', name: p.nombre, url: urlProducto(p), category: it.inf.l.nombre + ' > ' + p.grupo };
      if (img && img.indexOf('data:') !== 0) ld.image = new URL(img, location.href).href;
      if (p.marca) ld.brand = { '@type': 'Brand', name: p.marca };
      if (p.referencia) ld.sku = p.referencia;
      var desc = p.descripcion || (info && info.d ? info.d.join(' ') : '');
      if (desc) ld.description = desc;
      if (info && info.g) {
        ld.additionalProperty = [];
        info.g.forEach(function (g) { g[1].forEach(function (f) { if (ld.additionalProperty.length < 30) ld.additionalProperty.push({ '@type': 'PropertyValue', name: f[0], value: f[1] }); }); });
      }
      if (p.precio !== null) {
        ld.offers = { '@type': 'Offer', priceCurrency: 'COP', price: p.precio, url: urlProducto(p),
          availability: p.agotado ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
          seller: { '@type': 'Organization', name: E.nombre } };
        if (E.ivaIncluido) ld.offers.priceSpecification = { '@type': 'PriceSpecification', price: p.precio, priceCurrency: 'COP', valueAddedTaxIncluded: true };
      }
      var s = document.createElement('script');
      s.type = 'application/ld+json';
      s.id = 'ld-producto';
      s.textContent = JSON.stringify(ld);
      document.head.appendChild(s);
    }
    function llenarFicha(p) {
      var it = IDX.porId[p.id], l = it.inf.l;
      ficha.setAttribute('data-id', p.id);
      ficha.setAttribute('data-pid', p.id);
      ficha.classList.toggle('es-agotado', p.agotado);
      $('#ficha-agotado').hidden = !p.agotado;
      var img = $('#ficha-img'), src = D.urlFotoSync(p.foto, 'grande');
      img.src = src || SIN_FOTO;
      img.alt = p.foto ? p.nombre : 'Foto no disponible';
      $('#ficha-foto-ref').hidden = !D.fotoGenerica(p.foto);
      if (!src && p.foto) D.urlFoto(p.foto, 'grande').then(function (s) { if (s && ficha.getAttribute('data-id') === p.id) img.src = s; });
      $('#ficha-cat').innerHTML = '<a href="#' + esc(l.id) + '">' + esc(l.nombre) + '</a>' +
        (l.grupos.filter(function (g) { return !g.oculta; }).length > 1 ? ' › <a href="#' + esc(l.id) + '/' + it.inf.k + '">' + esc(p.grupo) + '</a>' : '');
      $('#ficha-nombre').textContent = p.nombre;
      var filas = [['Marca', p.marca], ['Referencia', p.referencia], ['Unidad de venta', p.unidad]].filter(function (f) { return f[1]; });
      $('#ficha-tabla').innerHTML = filas.map(function (f) {
        var v = f[0] === 'Marca' ? '<a href="productos.html?q=' + encodeURIComponent(f[1]) + '" title="Ver todos los productos ' + esc(f[1]) + '">' + esc(f[1]) + '</a>' : esc(f[1]);
        return '<div><dt>' + f[0] + '</dt><dd>' + v + '</dd></div>';
      }).join('');
      $('#ficha-tabla').hidden = !filas.length;
      pintarVariantes(it);
      $('#ficha-precio').outerHTML = precioHtml(p, 'ficha-precio');
      $('#ficha-aviso').hidden = p.precio === null;
      $('#ficha-desc').textContent = p.descripcion;
      $('#ficha-desc').hidden = !p.descripcion;
      var enlaceWa = $('#ficha-wa');
      enlaceWa.href = wa(mensajeWa(p));
      enlaceWa.lastChild.textContent = p.agotado ? 'Consultar disponibilidad' : 'Cotizar por WhatsApp';
      $('#ficha-copiado').textContent = '';
      /* Otros productos de la misma subcategoría */
      var conOpciones = !$('#ficha-var').hidden;
      var otros = IDX.visibles.filter(function (o) { return o.inf.g === it.inf.g && o.p.id !== p.id; })
        .sort(function (a, b) {
          return (conOpciones ? (a.fam === it.fam) - (b.fam === it.fam) : 0) || (a.p.agotado - b.p.agotado) ||
            (b.p.precio !== null) - (a.p.precio !== null) || !a.p.foto - !b.p.foto || a.n - b.n;
        }).slice(0, 4);
      var rel = $('#ficha-rel'), info = $('#ficha-info');
      /* La ficha técnica y los relacionados aparecen juntos al final cuando llega la ficha (≈1,5 KB):
         así nada de lo que ya se ve cambia de lugar */
      rel.hidden = true;
      info.hidden = true;
      info.innerHTML = '';
      $('#ficha-rel-lista').innerHTML = otros.map(function (o) {
        return '<li><a class="prod-ver" href="productos.html?p=' + encodeURIComponent(o.p.id) + '" data-id="' + esc(o.p.id) + '">' +
          imgHtml(o.p.foto, 'mini', '') + '<span>' + esc(o.p.nombre) + '</span><small>' +
          (o.p.precio !== null ? esc(D.precio(o.p.precio)) : 'Por cotización') + '</small></a></li>';
      }).join('');
      fotosPendientes(rel);
      datosEstructurados(p, it);
      var mostrar = function (datos) {
        if (ficha.getAttribute('data-id') !== p.id) return;
        pintarInfo(datos);
        rel.hidden = !otros.length;
        if (datos) datosEstructurados(p, it, datos);
      };
      cargarInfo(p).then(mostrar, function () { mostrar(null); });
    }

    /* Ficha técnica (fichas/<referencia>.json): se pide al abrir la ficha y queda en memoria */
    var fichasCache = {};
    function cargarInfo(p) {
      var ref = String(p.referencia || '');
      if (!/^[A-Za-z0-9-]{1,20}$/.test(ref)) return Promise.resolve(null);
      if (!fichasCache[ref]) {
        fichasCache[ref] = fetch('fichas/' + ref + '.json').then(function (r) { return r.ok ? r.json() : null; })
          .catch(function () { delete fichasCache[ref]; return null; });
      }
      return fichasCache[ref];
    }
    function enlaceSeguro(u) { return /^https?:\/\/[^\s"<>]+$/.test(u) || /^documentos\/[a-z0-9._-]+$/.test(u) ? u : ''; }
    function listaHtml(a) {
      return a && a.length ? '<ul>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '';
    }
    function pintarInfo(f) {
      var cont = $('#ficha-info');
      if (!f) { cont.hidden = true; cont.innerHTML = ''; return; }
      var html = '';
      if (f.d && f.d.length) html += '<p class="fi-lead">' + esc(f.d.join(' ')) + '</p>';
      if (f.g && f.g.length) {
        html += '<section class="fi-tecnica" aria-labelledby="fi-tecnica-t"><h3 id="fi-tecnica-t">' + (f.r ? 'Características' : 'Ficha técnica') + '</h3>' +
          (f.r ? '<p class="fi-ayuda">Datos tomados del nombre del artículo. Si necesita la ficha del fabricante, pídala al cotizar.</p>' : '') +
          '<div class="fi-grupos">' + f.g.map(function (g) {
            return '<div class="fi-grupo">' + (f.r ? '' : '<h4>' + esc(g[0]) + '</h4>') + '<dl>' + g[1].map(function (r) {
              return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>';
            }).join('') + '</dl></div>';
          }).join('') + '</div></section>';
      }
      var bloque = function (titulo, cuerpo) { return cuerpo ? '<details class="fi-det"><summary>' + titulo + '</summary><div class="fi-cuerpo">' + cuerpo + '</div></details>' : ''; };
      html += bloque('Descripción técnica', (f.i || []).map(function (x) { return Array.isArray(x) ? listaHtml(x) : '<p>' + esc(x) + '</p>'; }).join(''));
      html += bloque('Usos', listaHtml(f.u));
      html += bloque('Recomendaciones de instalación', listaHtml(f.in));
      html += bloque('Contenido del empaque', listaHtml(f.e));
      var docs = (f.doc || []).filter(function (d) { return enlaceSeguro(d[1]); });
      html += bloque('Documentos del fabricante (' + docs.length + ')', docs.length ? '<ul class="fi-docs">' + docs.map(function (d) {
        var tipo = /\.pdf$/i.test(d[1]) ? 'PDF' : /\.(jpe?g|png|webp)$/i.test(d[1]) ? 'Imagen' : 'Enlace';
        return '<li><a href="' + esc(d[1]) + '" target="_blank" rel="noopener nofollow">' + esc(d[0]) + '</a> <small>' + tipo + (d[1].indexOf('documentos/') === 0 ? '' : ' · sitio del fabricante') + '</small></li>';
      }).join('') + '</ul>' : '');
      var fuentes = (f.f || []).map(function (x) {
        var u = enlaceSeguro(x[1]);
        return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener nofollow">' + esc(x[0]) + '</a>' : esc(x[0]);
      });
      html += '<div class="fi-notas">' + (f.n ? '<p>' + esc(f.n) + '</p>' : '') +
        '<p>La foto es ilustrativa: se entrega la referencia, la medida y la marca indicadas en el nombre. Los datos técnicos pueden variar entre lotes del fabricante; confírmelos al cotizar.</p>' +
        (fuentes.length ? '<p>Fuente' + (fuentes.length > 1 ? 's' : '') + ': ' + fuentes.join(' · ') + '.</p>' : '') + '</div>';
      cont.innerHTML = html;
      cont.hidden = false;
    }

    /* Opciones de la misma familia (calibre, color, medida…), como en una tienda: cada opción lleva a ese artículo */
    /* Muestra de color para las opciones de la característica «Color» (clases .m-<color> en styles.css) */
    function muestraColor(clave) {
      var k = String(clave || '').split(' ')[0].replace(/^(roj|negr|blanc|amarill|morad|rosad|dorad|platead)a$/, '$1o');
      return /^(azul|rojo|negro|blanco|verde|amarillo|gris|naranja|marron|cafe|morado|violeta|rosado|transparente|dorado|plateado|beige|crema|marfil|grafito|rgb|multicolor)$/.test(k)
        ? '<i class="muestra m-' + k + '" aria-hidden="true"></i>' : '';
    }
    function pintarVariantes(it) {
      var cont = $('#ficha-var'), fam = familias()[it.fam] || [];
      var clases = fam.length > 1 && fam.length <= 60 ? clasesFamilia(fam) : [];
      if (!clases.length) { cont.hidden = true; cont.innerHTML = ''; return; }
      cont.innerHTML = clases.map(function (c) {
        var porValor = {};
        fam.forEach(function (o) { var v = o.atr[c] || ''; (porValor[v] = porValor[v] || []).push(o); });
        var valores = Object.keys(porValor).sort(function (a, b) { return compararValor(c, a, b); });
        var parecido = function (o) { return clases.filter(function (x) { return x !== c && (o.atr[x] || '') === (it.atr[x] || ''); }).length; };
        var actual = it.atr[c] || '';
        return '<div class="var-fila" role="group" aria-label="' + esc(c) + '"><p class="var-t">' + esc(c) + ': <b>' + esc(etiquetaValor(c, actual, it.ver[c])) + '</b></p><div class="var-ops">' +
          valores.map(function (v) {
            var mejor = porValor[v].slice().sort(function (a, b) { return parecido(b) - parecido(a) || a.p.agotado - b.p.agotado || a.n - b.n; })[0];
            var otras = clases.filter(function (x) { return x !== c && (mejor.atr[x] || '') !== (it.atr[x] || ''); }).map(function (x) { return etiquetaValor(x, mejor.atr[x], mejor.ver[x]); });
            var texto = '<span class="var-n">' + (c === 'Color' ? muestraColor(v) : '') + esc(etiquetaValor(c, v, mejor.ver[c])) + '</span>',
              detalle = otras.concat(mejor.p.precio !== null ? [D.precio(mejor.p.precio)] : []);
            var precio = detalle.length ? '<small>' + esc(detalle.join(' · ')) + '</small>' : '';
            if (v === actual) return '<span class="var-op activo" aria-current="true">' + texto + precio + '</span>';
            return '<a class="var-op prod-ver' + (mejor.p.agotado ? ' es-agotado' : '') + '" href="productos.html?p=' + encodeURIComponent(mejor.p.id) + '" data-id="' + esc(mejor.p.id) + '"' +
              ' aria-label="' + esc(c + ' ' + etiquetaValor(c, v, mejor.ver[c]) + ': ' + mejor.p.nombre + (mejor.p.agotado ? ' (agotado)' : '')) + '">' + texto + precio + '</a>';
          }).join('') + '</div></div>';
      }).join('');
      cont.hidden = false;
    }

    /* Título, descripción y enlace propios del producto mientras su ficha está abierta (pestaña, compartir, buscadores) */
    var metaAntes = null;
    if (!$('link[rel="canonical"]')) {   /* productos.html no lo trae escrito (ver el comentario en su <head>) */
      var canon = document.createElement('link');
      canon.rel = 'canonical';
      canon.href = location.origin + location.pathname.replace(/[^/]*$/, '') + 'productos.html';
      document.head.appendChild(canon);
    }
    function meta(sel, attr, valor) { var el = $(sel); if (el && valor !== undefined) el.setAttribute(attr, valor); return el ? el.getAttribute(attr) : null; }
    function metaProducto(p) {
      if (!metaAntes) metaAntes = { t: document.title, d: meta('meta[name="description"]', 'content'), c: meta('link[rel="canonical"]', 'href'), ot: meta('meta[property="og:title"]', 'content'), od: meta('meta[property="og:description"]', 'content'), ou: meta('meta[property="og:url"]', 'content'), oi: meta('meta[property="og:image"]', 'content') };
      var url = urlProducto(p), img = D.urlFotoSync(p.foto, 'grande');
      var desc = p.nombre + (p.marca ? ', marca ' + p.marca : '') + (p.referencia ? '. Ref. ' + p.referencia : '') +
        (p.precio !== null ? '. ' + D.precio(p.precio) + (p.unidad ? ' por ' + p.unidad.toLowerCase() : '') : '') + '. Cotícelo por WhatsApp con ' + String(E.nombre || '').replace(/\.$/, '') + '.';
      document.title = p.nombre + ' | M&A Eléctricos e Ingeniería';
      meta('meta[name="description"]', 'content', desc);
      meta('link[rel="canonical"]', 'href', url);
      meta('meta[property="og:title"]', 'content', p.nombre);
      meta('meta[property="og:description"]', 'content', desc);
      meta('meta[property="og:url"]', 'content', url);
      if (img && img.indexOf('data:') !== 0) meta('meta[property="og:image"]', 'content', new URL(img, location.href).href);
    }
    function metaRestaurar() {
      if (!metaAntes) return;
      document.title = metaAntes.t;
      meta('meta[name="description"]', 'content', metaAntes.d);
      meta('link[rel="canonical"]', 'href', metaAntes.c);
      meta('meta[property="og:title"]', 'content', metaAntes.ot);
      meta('meta[property="og:description"]', 'content', metaAntes.od);
      meta('meta[property="og:url"]', 'content', metaAntes.ou);
      meta('meta[property="og:image"]', 'content', metaAntes.oi);
      metaAntes = null;
    }

    /* Lupa: en computador, al pasar el cursor por la foto se amplía la zona señalada */
    var cajaFoto = $('.ficha-img', ficha), fotoFicha = $('#ficha-img');
    if (window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      cajaFoto.addEventListener('mousemove', function (e) {
        if (!fotoFicha.src || fotoFicha.src.indexOf('data:') === 0) { cajaFoto.classList.remove('lupa'); return; }
        var r = fotoFicha.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { cajaFoto.classList.remove('lupa'); return; }
        fotoFicha.style.transformOrigin = ((e.clientX - r.left) / r.width * 100).toFixed(1) + '% ' + ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%';
        cajaFoto.classList.add('lupa');
      });
      cajaFoto.addEventListener('mouseleave', function () { cajaFoto.classList.remove('lupa'); });
    }
    function abrirFicha(p, empujar) {
      llenarFicha(p);
      metaProducto(p);
      cajaFoto.classList.remove('lupa');
      if (empujar) history.pushState({ ficha: p.id }, '', '?p=' + encodeURIComponent(p.id) + location.hash);
      if (!ficha.open) ficha.showModal();
      $('.ficha-cont', ficha).scrollTop = 0;
      ficha.scrollTop = 0;
      var it = IDX.porId[p.id];
      evento('view_item', { currency: 'COP', value: p.precio || 0, items: [{ item_id: p.id, item_name: p.nombre, item_brand: p.marca || undefined, item_category: it.inf.l.nombre, item_category2: p.grupo, price: p.precio || undefined }] });
    }
    ficha.addEventListener('close', function () {
      datosEstructurados(null);
      metaRestaurar();
      if (!new URLSearchParams(location.search).get('p')) return;
      if (history.state && history.state.ficha) history.back();
      else history.replaceState(null, '', fichaUrlSinP());
    });
    ficha.addEventListener('click', function (e) {
      if (e.target === ficha) { ficha.close(); return; }
      var otro = e.target.closest('#ficha-rel a.prod-ver, #ficha-var a.prod-ver');
      if (otro && !(e.ctrlKey || e.metaKey || e.shiftKey || e.button)) {
        var po = porId(otro.getAttribute('data-id'));
        if (po) { e.preventDefault(); abrirFicha(po, true); }
        return;
      }
      var a = e.target.closest('#ficha-cat a');
      if (!a) return;
      e.preventDefault();
      history.replaceState(null, '', fichaUrlSinP());
      ficha.close();
      est.q = ''; campo.value = '';
      location.hash = a.getAttribute('href');
    });
    $('#ficha-cerrar').addEventListener('click', function () { ficha.close(); });
    $('#ficha-compartir').textContent = navigator.share ? 'Compartir' : 'Copiar enlace';
    $('#ficha-compartir').addEventListener('click', function () {
      var p = porId(ficha.getAttribute('data-id')), url = urlProducto(p), aviso = $('#ficha-copiado');
      evento('share', { method: navigator.share ? 'compartir' : 'copiar', content_type: 'producto', item_id: p.id });
      if (navigator.share) { navigator.share({ title: p.nombre, url: url }).catch(function () {}); return; }
      var listo = function () { aviso.textContent = 'Enlace copiado.'; };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(listo, function () { aviso.textContent = url; });
      else aviso.textContent = url;
    });
    grid.addEventListener('click', function (e) {
      var a = e.target.closest('a.prod-ver');
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      var p = porId(a.getAttribute('data-id'));
      if (!p) return;
      e.preventDefault();
      abrirFicha(p, true);
    });
    window.addEventListener('popstate', function () {
      var id = new URLSearchParams(location.search).get('p'), p = id && porId(id);
      if (p) abrirFicha(p, false);
      else if (ficha.open) ficha.close();
    });
    function fichaDesdeUrl() {
      var id = new URLSearchParams(location.search).get('p');
      if (!id || esperandoDatos) return;
      var p = porId(id);
      if (p) abrirFicha(p, false);
      else if (!esperandoDatos) {
        if (ficha.open) ficha.close();
        else history.replaceState(null, '', fichaUrlSinP());
      }
    }
    var aviso = $('#aviso-precio');
    if (aviso) aviso.textContent = E.avisoPrecio || '';
    $('#ficha-aviso').textContent = E.avisoPrecio || '';

    /* ---------- Controles ---------- */
    lista.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a) return;
      est.q = ''; campo.value = ''; reiniciarPagina();
      if (location.search) history.replaceState(null, '', location.pathname + a.getAttribute('href'));
      if (window.matchMedia('(max-width: 900px)').matches) { lista.hidden = true; catBtn.setAttribute('aria-expanded', 'false'); }
      if (a.getAttribute('href') === location.hash) { leerHash(); pintar(); }
    });
    window.addEventListener('hashchange', function () {
      leerHash(); reiniciarPagina(); pintar();
      $('.resultados').scrollIntoView();
      if (est.linea) evento('view_item_list', { item_list_id: est.linea, item_list_name: titulo.textContent });
    });
    catBtn.addEventListener('click', function () {
      lista.hidden = !lista.hidden;
      catBtn.setAttribute('aria-expanded', String(!lista.hidden));
    });
    if (window.matchMedia('(max-width: 900px)').matches) { lista.hidden = true; catBtn.setAttribute('aria-expanded', 'false'); }
    orden.addEventListener('change', function () { reiniciarPagina(); pintar(); });
    [chkDisp, chkPrecio].forEach(function (c) { c.addEventListener('change', function () { reiniciarPagina(); pintar(); }); });
    selMarca.addEventListener('change', function () { est.marca = selMarca.value; reiniciarPagina(); pintar(); });
    $$('.vista button').forEach(function (b) {
      b.addEventListener('click', function () {
        est.vista = b.getAttribute('data-v');
        try { localStorage.setItem('mya-vista', est.vista); } catch (e) { /* sin almacenamiento */ }
        pintar();
      });
    });
    mas.addEventListener('click', function () {
      var antes = est.mostrar;
      est.mostrar += POR_PAGINA;
      pintar();
      var siguiente = grid.children[antes];
      if (siguiente) { var enlace = siguiente.querySelector('h3 a'); if (enlace) enlace.focus({ preventScroll: true }); }
    });
    var tBusqueda = null;
    campo.value = est.q;
    campo.addEventListener('input', function () {
      est.q = campo.value; reiniciarPagina(); pintar();
      clearTimeout(tBusqueda);
      tBusqueda = setTimeout(function () { if (est.q.trim().length >= 3) evento('search', { search_term: est.q.trim() }); }, 1500);
    });
    campo.form.addEventListener('submit', function (e) { e.preventDefault(); est.q = campo.value; reiniciarPagina(); pintar(); $('.resultados').scrollIntoView(); });

    leerHash();
    pintarLista();
    pintar();
    $('.resultados').classList.add('listo');   /* ver .resultados:not(.listo) en styles.css */
    fichaDesdeUrl();

    return {
      actualizar: function () {
        pintarLista(); leerHash(); pintar();
        if (ficha.open) {
          var p = porId(ficha.getAttribute('data-id'));
          if (p) llenarFicha(p); else ficha.close();
        } else fichaDesdeUrl();
      },
      avisar: function (texto) { avisoCarga.textContent = texto; avisoCarga.hidden = !texto; }
    };
  }

  /* ================= Carga de datos ================= */
  pintarComunes();
  pintarInicio();
  if (D) {
    var tope = esperandoDatos ? setTimeout(function () {
      /* Si Firebase tarda demasiado se muestra el catálogo base mientras tanto */
      esperandoDatos = false;
      pintarInicio();
      if (catalogo) { catalogo.actualizar(); catalogo.avisar('Los precios están tardando en cargar. Puede consultar cualquier producto por WhatsApp.'); }
    }, 6000) : null;
    D.cargar({ maxEdad: 5 * 60 * 1000 }).then(function (nuevo) {
      clearTimeout(tope);
      var cambio = JSON.stringify([nuevo.productos, nuevo.lineas, nuevo.destacados]) !== JSON.stringify([CAT.productos, CAT.lineas, CAT.destacados]);
      var estabaEsperando = esperandoDatos;
      esperandoDatos = false;
      if (cambio || estabaEsperando || nuevo.actualizado !== CAT.actualizado) {
        CAT = nuevo; IDX = indexar(CAT);
        pintarComunes(); pintarInicio();
        if (catalogo) catalogo.actualizar();
      }
      if (catalogo) {
        catalogo.avisar(nuevo.error ? (nuevo.origen === 'cache'
          ? 'Sin conexión con el catálogo en línea: se muestran los precios guardados en este equipo, que podrían no estar al día.'
          : 'No pudimos cargar los precios. Puede consultar cualquier producto por WhatsApp.') : '');
      }
    });
  }
})();
