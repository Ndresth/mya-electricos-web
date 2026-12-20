/*
 * Fotos del panel: preparación automática y asignación sugerida.
 * - procesar(archivo): recorta el fondo blanco o transparente sobrante, centra el producto en un cuadrado
 *   blanco y devuelve dos JPG en base64: grande (800 px, ficha) y mini (320 px, tarjetas).
 * - mini(dataURL): miniatura de una foto ya cuadrada (para respaldos antiguos sin miniatura).
 * - sugerir(nombreArchivo, productos): producto más probable según la referencia o el nombre del archivo.
 */
(function () {
  'use strict';
  var MYA = window.MYA;
  var VACIAS = { de: 1, del: 1, la: 1, el: 1, los: 1, las: 1, con: 1, sin: 1, para: 1, por: 1, en: 1, y: 1, a: 1, un: 1, una: 1, img: 1, foto: 1, jpg: 1, jpeg: 1, png: 1, webp: 1, heic: 1, copia: 1 };

  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

  function viaImg(fuente) {
    return new Promise(function (ok, mal) {
      var esTexto = typeof fuente === 'string';
      var url = esTexto ? fuente : URL.createObjectURL(fuente);
      var img = new Image();
      img.onload = function () { if (!esTexto) URL.revokeObjectURL(url); ok(img); };
      img.onerror = function () {
        if (!esTexto) URL.revokeObjectURL(url);
        mal(new Error('El archivo no es una imagen compatible. Use fotos JPG o PNG.'));
      };
      img.src = url;
    });
  }
  function cargar(fuente) {
    if (typeof fuente !== 'string' && window.createImageBitmap) {
      return createImageBitmap(fuente, { imageOrientation: 'from-image' }).catch(function () { return viaImg(fuente); });
    }
    return viaImg(fuente);
  }

  /* Caja que contiene el producto (se ignora el blanco casi puro y lo transparente) */
  function recorte(img) {
    var w = img.width, h = img.height;
    var esc = Math.min(1, 400 / Math.max(w, h));
    var cw = Math.max(1, Math.round(w * esc)), ch = Math.max(1, Math.round(h * esc));
    var c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    var x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, 0, 0, cw, ch);
    var d = x.getImageData(0, 0, cw, ch).data;
    var minX = cw, minY = ch, maxX = -1, maxY = -1;
    for (var y = 0; y < ch; y++) {
      for (var i = 0; i < cw; i++) {
        var o = (y * cw + i) * 4;
        var fondo = d[o + 3] < 24 || (d[o] > 238 && d[o + 1] > 238 && d[o + 2] > 238);
        if (!fondo) {
          if (i < minX) minX = i;
          if (i > maxX) maxX = i;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < 0) return { x: 0, y: 0, w: w, h: h };
    var m = 3;
    minX = Math.max(0, minX - m); minY = Math.max(0, minY - m);
    maxX = Math.min(cw - 1, maxX + m); maxY = Math.min(ch - 1, maxY + m);
    return { x: minX / esc, y: minY / esc, w: (maxX - minX + 1) / esc, h: (maxY - minY + 1) / esc };
  }

  /* Dibuja el recorte centrado en un cuadrado blanco */
  function cuadrado(img, r, lado, calidad, util) {
    var c = document.createElement('canvas');
    c.width = lado; c.height = lado;
    var x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, lado, lado);
    /* Mismo encuadre en ambos tamaños; una foto pequeña se amplía como máximo 3 veces */
    var k = Math.min(800 * util / r.w, 800 * util / r.h, 3) * lado / 800;
    var dw = r.w * k, dh = r.h * k;
    x.imageSmoothingEnabled = true;
    x.imageSmoothingQuality = 'high';
    x.drawImage(img, r.x, r.y, r.w, r.h, (lado - dw) / 2, (lado - dh) / 2, dw, dh);
    return c.toDataURL('image/jpeg', calidad);
  }

  function tokens(s) {
    return norm(s).replace(/\.[a-z0-9]{2,4}$/, '').split(/[^a-z0-9]+/).filter(function (t) {
      return t && !VACIAS[t] && (t.length > 1 || /\d/.test(t));
    });
  }

  MYA.fotos = {
    procesar: function (archivo) {
      return cargar(archivo).then(function (img) {
        var r = recorte(img);
        var out = { grande: cuadrado(img, r, 800, 0.85, 0.88), mini: cuadrado(img, r, 320, 0.8, 0.88) };
        if (img.close) img.close();
        return out;
      });
    },
    mini: function (dataUrl) {
      return cargar(dataUrl).then(function (img) {
        return cuadrado(img, { x: 0, y: 0, w: img.width, h: img.height }, 320, 0.8, 1);
      });
    },
    sugerir: function (nombreArchivo, productos) {
      var base = norm(nombreArchivo).replace(/\.[a-z0-9]{2,4}$/, '');
      var compacto = base.replace(/[^a-z0-9]/g, '');
      var t1 = tokens(base), mejor = null, puntos = 0;
      productos.forEach(function (p) {
        var ref = norm(p.referencia).replace(/[^a-z0-9]/g, ''), s = 0;
        if ((ref.length >= 4 && compacto.indexOf(ref) !== -1) || compacto === norm(p.id)) s = 1;
        else {
          var t2 = tokens(p.nombre + ' ' + p.marca);
          if (!t1.length || !t2.length) return;
          var comunes = t1.filter(function (t) { return t2.indexOf(t) !== -1; }).length;
          var union = t1.length + t2.length - comunes;
          s = comunes / union;
        }
        if (s > puntos) { puntos = s; mejor = p; }
      });
      return puntos >= 0.4 ? mejor : null;
    }
  };
})();
