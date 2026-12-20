/*
 * Analítica con consentimiento (Google Analytics 4).
 *
 * - No se carga nada de Google hasta que el visitante pulsa «Aceptar». La respuesta queda guardada en su navegador.
 * - «Preferencias de cookies» (pie de página) vuelve a mostrar el aviso; si retira el permiso se borran las cookies _ga.
 * - El ID de medición está en js/firebase-config.js (window.MYA_GA4). Si se deja vacío, no hay aviso ni analítica.
 * - El resto del sitio registra eventos con MYA.evento(nombre, datos); sin permiso, la función no hace nada.
 */
(function () {
  'use strict';
  var MYA = window.MYA = window.MYA || {};
  var ID = window.MYA_GA4 || '';
  var CLAVE = 'mya-cookies';
  var cargado = false;

  function leer() { try { return localStorage.getItem(CLAVE); } catch (e) { return null; } }
  function guardar(v) { try { localStorage.setItem(CLAVE, v); } catch (e) { /* sin almacenamiento: se vuelve a preguntar */ } }
  function sinVacios(d) {
    var out = {};
    Object.keys(d || {}).forEach(function (k) { if (d[k] !== undefined && d[k] !== null && d[k] !== '') out[k] = d[k]; });
    return out;
  }

  function cargar() {
    if (cargado || !ID) return;
    cargado = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ID);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
    document.head.appendChild(s);
  }
  function borrarCookies() {
    document.cookie.split(';').forEach(function (c) {
      var nombre = c.split('=')[0].trim();
      if (nombre.indexOf('_ga') !== 0) return;
      var partes = location.hostname.split('.');
      for (var i = 0; i < partes.length; i++) {
        var dominio = partes.slice(i).join('.');
        document.cookie = nombre + '=; Max-Age=0; path=/; domain=' + dominio;
      }
      document.cookie = nombre + '=; Max-Age=0; path=/';
    });
  }

  MYA.evento = function (nombre, datos) {
    if (cargado && window.gtag) window.gtag('event', nombre, sinVacios(datos));
  };

  function aviso() {
    var b = document.getElementById('aviso-cookies');
    if (b) return b;
    b = document.createElement('section');
    b.className = 'aviso-cookies';
    b.id = 'aviso-cookies';
    b.setAttribute('aria-labelledby', 'aviso-cookies-t');
    b.innerHTML = '<h2 id="aviso-cookies-t">Cookies de analítica</h2>' +
      '<p>Con su permiso usamos Google Analytics para saber qué productos interesan más y mejorar el catálogo. ' +
      'No las usamos para publicidad. <a href="privacidad.html">Lea la política de tratamiento de datos</a>.</p>' +
      '<div class="aviso-cookies-acc"><button type="button" class="btn btn-sec" data-respuesta="no">Rechazar</button>' +
      '<button type="button" class="btn btn-cian" data-respuesta="si">Aceptar</button></div>';
    b.addEventListener('click', function (e) {
      var r = e.target.getAttribute('data-respuesta');
      if (!r) return;
      var antes = leer();
      guardar(r);
      b.hidden = true;
      if (r === 'si') cargar();
      else if (antes === 'si') { borrarCookies(); location.reload(); }
    });
    document.body.appendChild(b);
    return b;
  }
  function mostrar() { if (ID) aviso().hidden = false; }

  function iniciar() {
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-cookies]')) mostrar();
    });
    var cookies = document.querySelectorAll('[data-cookies]');
    for (var i = 0; i < cookies.length; i++) cookies[i].hidden = !ID;
    if (!ID) return;
    var r = leer();
    if (r === 'si') cargar();
    else if (r !== 'no') mostrar();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
