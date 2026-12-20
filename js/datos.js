/*
 * Capa de datos del catálogo editable.
 *
 * Firestore, documento catalogo/principal (1 lectura por visita):
 *   productos:  [{ id, nombre, linea, grupo, foto, precio, agotado, oculto, marca, referencia, unidad, descripcion }]
 *   lineas:     [{ id, nombre, resumen, portada, oculta, grupos: [{ nombre, marcas, items, oculta }] }]   (opcional)
 *   destacados: ['p00808', …]                                                                           (opcional)
 *   actualizado: milisegundos del último guardado (sirve para detectar cambios hechos desde otro equipo)
 *
 * Catálogo inicial: js/catalogo-productos.js (lista de precios importada). Se usa mientras el documento
 * no exista o no tenga categorías ("lineas"): así era el catálogo del brochure guardado antes de que las
 * categorías fueran editables, y se reemplaza completo por el inicial. El primer guardado desde el panel
 * escribe el catálogo completo y desde ese momento manda Firebase.
 *
 * Fotos subidas desde el panel: fotos/<id> (800 px) y fotos/<id>_m (miniatura de 320 px).
 * Se leen solo cuando se ven y quedan guardadas en el navegador (IndexedDB).
 *
 * Sin Firebase configurado (js/firebase-config.js en null) todo funciona en modo demostración con localStorage.
 */
(function () {
  'use strict';
  var MYA = window.MYA;
  var CFG = window.MYA_FIREBASE || null;
  var BASE = 'https://www.gstatic.com/firebasejs/10.14.1/';
  var K_DEMO = 'mya-demo-v2', K_DEMO_V1 = 'mya-demo-catalogo', K_FOTO = 'mya-demo-foto-';
  var K_CACHE = 'mya-cache-v3', K_CACHES_VIEJAS = ['mya-cache-v2', 'mya-cache-catalogo'];
  var conexion = null;
  var versionCargada;          // undefined = no se ha leído; null = el documento no existía; número = "actualizado" leído
  var memo = {};               // fotos ya resueltas en esta página: "ref|tam" -> url
  var FECHA_SEMILLA = (function () {   // fecha de la lista de precios del catálogo inicial (mediodía en Colombia)
    var t = Date.parse(String(MYA.fechaCatalogo || '') + 'T12:00:00-05:00');
    return isNaN(t) ? 0 : t;
  })();

  function leer(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function escribir(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function quitar(k) { try { localStorage.removeItem(k); } catch (e) { /* sin almacenamiento */ } }
  function txt(v, max) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max); }
  function lista(v, max, largo) {
    return (Array.isArray(v) ? v : []).map(function (x) { return txt(x, largo); }).filter(Boolean).slice(0, max);
  }
  function slug(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'linea';
  }

  /* ---------- Limpieza de datos (todo lo que se guarda o se lee pasa por aquí) ---------- */
  function limpiarProducto(p) {
    p = p || {};
    var precio = p.precio === '' || p.precio === null || p.precio === undefined || isNaN(Number(p.precio)) ? null : Math.max(0, Math.round(Number(p.precio)));
    return {
      id: String(p.id), nombre: txt(p.nombre, 120), linea: String(p.linea || ''), grupo: txt(p.grupo, 80),
      foto: String(p.foto || ''), precio: precio, agotado: !!p.agotado, oculto: !!p.oculto,
      marca: txt(p.marca, 60), referencia: txt(p.referencia, 60), unidad: txt(p.unidad, 30),
      descripcion: String(p.descripcion || '').trim().slice(0, 600)
    };
  }
  function limpiarLinea(l) {
    l = l || {};
    return {
      id: slug(l.id || l.nombre), nombre: txt(l.nombre, 60) || 'Sin nombre', resumen: txt(l.resumen, 200),
      portada: String(l.portada || ''), oculta: !!l.oculta,
      grupos: (Array.isArray(l.grupos) ? l.grupos : []).map(function (g) {
        return { nombre: txt(g.nombre, 80) || 'Sin nombre', marcas: lista(g.marcas, 40, 60), items: lista(g.items, 60, 160), oculta: !!g.oculta };
      })
    };
  }

  /* ---------- Catálogo inicial: js/catalogo-productos.js ----------
   * Cada artículo: [código, nombre, marca, precio, unidad, foto]; su id es "p" + código. */
  function semillaProductos() {
    var out = [];
    (MYA.lineas || []).forEach(function (l) {
      (l.grupos || []).forEach(function (g) {
        (g.productos || []).forEach(function (f) {
          out.push(limpiarProducto({ id: 'p' + f[0], referencia: f[0], nombre: f[1], marca: f[2], precio: f[3], unidad: f[4], foto: f[5], linea: l.id, grupo: g.nombre }));
        });
      });
    });
    return out;
  }
  function semillaLineas() { return (MYA.lineas || []).map(limpiarLinea); }
  function semillaDestacados() { return lista(MYA.destacados, 24, 40); }

  /* Un documento sin categorías es el catálogo anterior (o no hay documento): se usa el inicial completo. */
  function esCompleto(doc) { return !!(doc && Array.isArray(doc.lineas) && doc.lineas.length); }
  function normalizar(doc, origen) {
    doc = doc || {};
    var completo = esCompleto(doc), actualizado = Number(doc.actualizado) || 0;
    return {
      productos: completo && Array.isArray(doc.productos) && doc.productos.length ? doc.productos.map(limpiarProducto) : semillaProductos(),
      lineas: completo ? doc.lineas.map(limpiarLinea) : semillaLineas(),
      destacados: completo && Array.isArray(doc.destacados) ? lista(doc.destacados, 24, 40) : semillaDestacados(),
      actualizado: actualizado,
      completo: completo,                                  // false: lo que se ve no está guardado en Firebase
      fechaPrecios: completo ? actualizado : FECHA_SEMILLA,
      origen: origen
    };
  }
  /* Lo que se guarda en modo demostración (sin los campos calculados) */
  function paraGuardar(cat) {
    return { productos: cat.productos, lineas: cat.lineas, destacados: cat.destacados, actualizado: cat.actualizado };
  }
  /* Caché del sitio: copia de Firebase. Si Firebase aún no tiene el catálogo completo, solo se anota la
     versión: el catálogo inicial ya viene en js/catalogo-productos.js y así nunca queda uno viejo guardado. */
  function guardarCache(cat) {
    var c = cat.completo ? paraGuardar(cat) : { actualizado: cat.actualizado, incompleto: true };
    c.leido = Date.now();
    escribir(K_CACHE, c);
    K_CACHES_VIEJAS.forEach(quitar);
  }
  /* Modo demostración. Versión anterior: solo un arreglo de productos */
  function leerGuardado(k, kViejo) {
    var c = leer(k);
    if (c && Array.isArray(c.productos)) return c;
    var v = leer(kViejo);
    return Array.isArray(v) && v.length ? { productos: v } : null;
  }

  /* ---------- Conexión con Firebase (se carga solo cuando hace falta) ---------- */
  function conectar(conAuth) {
    if (!CFG) return Promise.resolve(null);
    if (!conexion) {
      conexion = Promise.all([import(BASE + 'firebase-app.js'), import(BASE + 'firebase-firestore-lite.js')]).then(function (m) {
        var app = m[0].initializeApp(CFG);
        return { app: app, fs: m[1], db: m[1].getFirestore(app) };
      });
      conexion.catch(function () { conexion = null; });
    }
    if (!conAuth) return conexion;
    return conexion.then(function (c) {
      if (c.auth) return c;
      return import(BASE + 'firebase-auth.js').then(function (a) {
        c.A = a; c.auth = a.getAuth(c.app); c.auth.languageCode = 'es'; return c;
      });
    });
  }
  function refCatalogo(c) { return c.fs.doc(c.db, 'catalogo', 'principal'); }
  function errorConflicto() {
    var e = new Error('El catálogo se modificó desde otro equipo o pestaña después de abrir el panel.');
    e.code = 'conflicto';
    return e;
  }
  function errorIncompleto() {
    var e = new Error('El catálogo en línea no tiene categorías: recargue el panel y guarde el catálogo completo.');
    e.code = 'incompleto';
    return e;
  }

  /* ---------- Fotos: caché persistente en el navegador ---------- */
  var idb = (function () {
    var abierta = null;
    function db() {
      if (!abierta) {
        abierta = new Promise(function (ok, mal) {
          if (!window.indexedDB) { mal(new Error('sin IndexedDB')); return; }
          var r = indexedDB.open('mya-fotos', 1);
          r.onupgradeneeded = function () { r.result.createObjectStore('fotos'); };
          r.onsuccess = function () { ok(r.result); };
          r.onerror = function () { mal(r.error); };
        }).catch(function () { return null; });
      }
      return abierta;
    }
    function op(modo, fn) {
      return db().then(function (d) {
        if (!d) return null;
        return new Promise(function (ok) {
          try {
            var q = fn(d.transaction('fotos', modo).objectStore('fotos'));
            q.onsuccess = function () { ok(q.result === undefined ? null : q.result); };
            q.onerror = function () { ok(null); };
          } catch (e) { ok(null); }
        });
      });
    }
    return {
      get: function (k) { return op('readonly', function (s) { return s.get(k); }); },
      set: function (k, v) { return op('readwrite', function (s) { return s.put(v, k); }); },
      del: function (k) { return op('readwrite', function (s) { return s.delete(k); }); }
    };
  })();

  var datos = {
    modo: CFG ? 'firebase' : 'demo',
    slug: slug,
    limpiar: limpiarProducto,
    limpiarLinea: limpiarLinea,
    semilla: function () { return normalizar({}, 'semilla'); },

    fechaSemilla: FECHA_SEMILLA,

    /* Lo disponible al instante para pintar sin esperar la red */
    enCache: function () {
      var c = CFG ? leer(K_CACHE) : leerGuardado(K_DEMO, K_DEMO_V1);
      return c && typeof c === 'object' && !Array.isArray(c) ? normalizar(c, 'cache') : normalizar({}, 'semilla');
    },

    /*
     * opciones.maxEdad (ms): si la copia del navegador se leyó de Firebase hace menos que eso, se usa sin
     * volver a leer (el sitio público, para no repetir la lectura en cada página). El panel siempre lee.
     */
    cargar: function (opciones) {
      if (!CFG) {
        var demo = datos.enCache();
        versionCargada = demo.actualizado || null;
        return Promise.resolve(demo);
      }
      var maxEdad = opciones && opciones.maxEdad, copia = maxEdad ? leer(K_CACHE) : null;
      if (copia && copia.leido && Date.now() - copia.leido >= 0 && Date.now() - copia.leido < maxEdad) {
        return Promise.resolve(normalizar(copia, 'cache'));
      }
      return conectar().then(function (c) { return c.fs.getDoc(refCatalogo(c)); }).then(function (snap) {
        var d = snap.exists() ? snap.data() : null;
        versionCargada = d ? (Number(d.actualizado) || 0) : null;
        var cat = normalizar(d, 'red');
        guardarCache(cat);
        return cat;
      }).catch(function (e) {
        console.warn('No se pudo leer el catálogo en línea; se usa la copia local.', e);
        var cat = datos.enCache();
        cat.error = e;
        return cat;
      });
    },

    /*
     * Guarda solo las partes que cambian: { productos?, lineas?, destacados? }.
     * Si alguien guardó desde otro equipo después de cargar el panel, falla con code = 'conflicto'.
     * Mientras Firebase no tenga el catálogo completo (cat.completo = false) hay que enviar las tres partes;
     * si no, falla con code = 'incompleto' para no dejar productos sin sus categorías.
     */
    guardar: function (cambios) {
      var datosNuevos = {};
      if (cambios.productos) datosNuevos.productos = cambios.productos.map(limpiarProducto);
      if (cambios.lineas) datosNuevos.lineas = cambios.lineas.map(limpiarLinea);
      if (cambios.destacados) datosNuevos.destacados = lista(cambios.destacados, 24, 40);
      if (!CFG) {
        var actual = leerGuardado(K_DEMO, K_DEMO_V1) || {};
        if (versionCargada !== undefined && (Number(actual.actualizado) || null) !== versionCargada) return Promise.reject(errorConflicto());
        var nuevo = paraGuardar(normalizar(actual, 'demo'));
        Object.keys(datosNuevos).forEach(function (k) { nuevo[k] = datosNuevos[k]; });
        nuevo.actualizado = Math.max(Date.now(), (Number(actual.actualizado) || 0) + 1);
        if (!escribir(K_DEMO, nuevo)) return Promise.reject(new Error('Sin espacio en este navegador.'));
        quitar(K_DEMO_V1);
        versionCargada = nuevo.actualizado;
        return Promise.resolve(nuevo.actualizado);
      }
      return conectar(true).then(function (c) {
        var ref = refCatalogo(c);
        return c.fs.runTransaction(c.db, function (tx) {
          return tx.get(ref).then(function (snap) {
            var d = snap.exists() ? snap.data() : null;
            var enServidor = d ? (Number(d.actualizado) || 0) : null;
            if (versionCargada !== undefined && enServidor !== versionCargada) throw errorConflicto();
            if (!esCompleto(d) && !(datosNuevos.productos && datosNuevos.lineas && datosNuevos.destacados)) throw errorIncompleto();
            var nuevo = Math.max(Date.now(), (enServidor || 0) + 1);
            tx.set(ref, Object.assign({}, datosNuevos, { actualizado: nuevo }), { merge: true });
            return nuevo;
          });
        });
      }).then(function (nuevo) {
        versionCargada = nuevo;
        var cache = leer(K_CACHE) || {};
        Object.keys(datosNuevos).forEach(function (k) { cache[k] = datosNuevos[k]; });
        cache.actualizado = nuevo;
        cache.leido = Date.now();
        delete cache.incompleto;
        if (esCompleto(cache)) escribir(K_CACHE, cache); else quitar(K_CACHE);
        return nuevo;
      });
    },
    version: function () { return versionCargada; },

    /* ---------- Fotos ----------
     * ref: ""          sin foto
     *      "ref-reflector", "016"…  foto del sitio: img/prod/<ref>.webp (600 px) y img/prod/m/<ref>.webp (360 px)
     *      "fs:<id>"   foto subida desde el panel (Firestore)
     * tam: "mini" (tarjetas) o "grande" (ficha)
     */
    esSubida: function (p) { return String(p && p.foto || '').indexOf('fs:') === 0; },
    /* Fotos por tipo de producto de la lista importada ("ref-…", "generico-…"): no muestran el artículo exacto */
    fotoGenerica: function (ref) { return /^(ref|generico)-/.test(ref || ''); },
    urlFotoSync: function (ref, tam) {
      if (!ref) return null;
      if (ref.indexOf('fs:') !== 0) return 'img/prod/' + (tam === 'mini' ? 'm/' : '') + ref + '.webp';
      return memo[ref + '|' + (tam || 'grande')] || (tam === 'mini' ? null : memo[ref + '|mini']) || null;
    },
    urlFoto: function (ref, tam) {
      tam = tam === 'mini' ? 'mini' : 'grande';
      var listo = ref && (ref.indexOf('fs:') !== 0 ? datos.urlFotoSync(ref, tam) : memo[ref + '|' + tam]);
      if (listo || !ref) return Promise.resolve(listo || null);
      var id = ref.slice(3), clave = ref + '|' + tam, docId = tam === 'mini' ? id + '_m' : id;
      return idb.get(clave).then(function (guardada) {
        if (guardada) return guardada;
        var desdeRed = CFG
          ? conectar().then(function (c) { return c.fs.getDoc(c.fs.doc(c.db, 'fotos', docId)); })
            .then(function (s) { return s.exists() ? s.data().data : null; })
          : Promise.resolve(leer(K_FOTO + docId));
        return desdeRed.then(function (src) {
          if (!src && tam === 'mini') return datos.urlFoto(ref, 'grande');   // fotos subidas antes de que existieran miniaturas
          if (src) idb.set(clave, src);
          return src;
        });
      }).then(function (src) { if (src) memo[clave] = src; return src || null; })
        .catch(function () { return null; });
    },
    /* fotos = { grande: dataURL, mini: dataURL } → "fs:<id>" */
    subirFoto: function (fotos) {
      var id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      return datos.guardarFoto('fs:' + id, fotos.grande, fotos.mini).then(function () { return 'fs:' + id; });
    },
    guardarFoto: function (ref, grande, mini) {
      if (!ref || ref.indexOf('fs:') !== 0) return Promise.resolve();
      var id = ref.slice(3);
      var pr;
      if (CFG) {
        pr = conectar(true).then(function (c) {
          var b = c.fs.writeBatch(c.db);
          b.set(c.fs.doc(c.db, 'fotos', id), { data: grande });
          if (mini) b.set(c.fs.doc(c.db, 'fotos', id + '_m'), { data: mini });
          return b.commit();
        });
      } else {
        pr = escribir(K_FOTO + id, grande) && (!mini || escribir(K_FOTO + id + '_m', mini))
          ? Promise.resolve() : Promise.reject(new Error('Sin espacio en este navegador para más fotos.'));
      }
      return pr.then(function () {
        memo[ref + '|grande'] = grande;
        if (mini) memo[ref + '|mini'] = mini;
      });
    },
    borrarFoto: function (ref) {
      if (!ref || ref.indexOf('fs:') !== 0) return Promise.resolve();
      var id = ref.slice(3);
      delete memo[ref + '|grande']; delete memo[ref + '|mini'];
      idb.del(ref + '|grande'); idb.del(ref + '|mini');
      if (!CFG) { quitar(K_FOTO + id); quitar(K_FOTO + id + '_m'); return Promise.resolve(); }
      return conectar(true).then(function (c) {
        var b = c.fs.writeBatch(c.db);
        b.delete(c.fs.doc(c.db, 'fotos', id));
        b.delete(c.fs.doc(c.db, 'fotos', id + '_m'));
        return b.commit();
      }).catch(function () { /* si no se pudo borrar queda huérfana, no afecta el sitio */ });
    },

    /* ---------- Respaldo completo: catálogo + fotos subidas ---------- */
    respaldo: function (cat) {
      var refs = {};
      cat.productos.forEach(function (p) { if (datos.esSubida(p)) refs[p.foto] = 1; });
      cat.lineas.forEach(function (l) { if (String(l.portada).indexOf('fs:') === 0) refs[l.portada] = 1; });
      var lista = Object.keys(refs);
      return Promise.all(lista.map(function (r) { return datos.urlFoto(r, 'grande'); })).then(function (srcs) {
        var fotos = {};
        lista.forEach(function (r, i) { if (srcs[i]) fotos[r] = srcs[i]; });
        return {
          tipo: 'respaldo-catalogo-mya', version: 3, fecha: new Date().toISOString(),
          productos: cat.productos.map(limpiarProducto), lineas: cat.lineas.map(limpiarLinea),
          destacados: cat.destacados.slice(), fotos: fotos
        };
      });
    },
    leerRespaldo: function (texto) {
      var r;
      try { r = JSON.parse(texto); } catch (e) { throw new Error('El archivo no es un respaldo válido.'); }
      if (!r || r.tipo !== 'respaldo-catalogo-mya' || !Array.isArray(r.productos)) throw new Error('El archivo no es un respaldo del catálogo de M&A.');
      var productos = r.productos.filter(function (p) { return p && p.id && p.nombre; }).map(limpiarProducto);
      if (!productos.length) throw new Error('El respaldo no tiene productos.');
      return {
        fecha: r.fecha || '', productos: productos,
        lineas: Array.isArray(r.lineas) && r.lineas.length ? r.lineas.map(limpiarLinea) : null,
        destacados: Array.isArray(r.destacados) ? lista(r.destacados, 24, 40) : null,
        fotos: r.fotos && typeof r.fotos === 'object' ? r.fotos : {}
      };
    },

    /* ---------- Sesión del panel ---------- */
    alCambiarSesion: function (cb) {
      if (!CFG) { cb({ demo: true }); return; }
      conectar(true).then(function (c) { c.A.onAuthStateChanged(c.auth, cb); }).catch(function (e) { cb(null, e); });
    },
    entrar: function (correo, clave) {
      return conectar(true).then(function (c) { return c.A.signInWithEmailAndPassword(c.auth, correo, clave); });
    },
    recuperarClave: function (correo) {
      if (!CFG) return Promise.reject(new Error('No disponible en modo demostración.'));
      return conectar(true).then(function (c) { return c.A.sendPasswordResetEmail(c.auth, correo); });
    },
    salir: function () {
      if (!CFG) return Promise.resolve();
      return conectar(true).then(function (c) { return c.A.signOut(c.auth); });
    },

    /* ---------- Formato ---------- */
    precio: function (n) {
      return n === null || n === undefined ? '' : '$ ' + new Intl.NumberFormat('es-CO').format(n);
    },
    porUnidad: function (p) { return p.unidad ? 'por ' + p.unidad.toLowerCase() : ''; },
    fecha: function (ms) {
      return ms ? new Date(ms).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
    }
  };

  MYA.datos = datos;
})();
