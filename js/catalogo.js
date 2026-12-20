/*
 * Configuración del sitio de M&A Eléctricos e Ingeniería S.A.S.
 *
 * - empresa        → datos de contacto y textos legales. Los campos vacíos no se muestran en el sitio.
 * - servicios      → lista de servicios de ingeniería (se muestra en el inicio cuando tiene elementos).
 * - marcasPorLinea, marcasLogos → bloques de marcas del inicio.
 *
 * El catálogo inicial (categorías, productos con precio y destacados) está en js/catalogo-productos.js,
 * generado desde la lista de precios con herramientas/importar-tienda.py. Una vez se guarda desde el
 * panel (admin.html), el catálogo sale de Firebase y ese archivo solo se usa como respaldo.
 */
window.MYA = {
  empresa: {
    nombre: 'M&A Eléctricos e Ingeniería S.A.S.',
    whatsapp: '573018704924',
    whatsappVisible: '(301) 870 4924',
    correo: 'electricoseingenierias@hotmail.com',
    /* Aviso que acompaña los precios (lista L1 del sistema S.I.C). Cuando el contador confirme si incluyen IVA,
       agregarlo aquí, p. ej.: 'Precios de lista en pesos colombianos, IVA incluido. Sujetos a confirmación al cotizar.' */
    avisoPrecio: 'Precios de lista en pesos colombianos, sujetos a confirmación al cotizar.',

    /* Datos pendientes de la empresa: se muestran en el pie, en contacto y en las páginas legales solo cuando tienen valor. */
    razonSocial: 'M&A Eléctricos e Ingeniería S.A.S.',   // confirmar la razón social exacta del RUT
    nit: '',                                              // ej.: '900.123.456-7'
    domicilio: '',                                        // ciudad del domicilio principal, para la política de datos
    correoDatos: '',                                      // correo para solicitudes sobre datos personales (opcional)
    horario: '',                                          // ej.: 'Lunes a viernes de 7:30 a. m. a 5:30 p. m. · Sábados de 8:00 a. m. a 12:00 m.'
    redes: [
      /* { nombre: 'Facebook', url: 'https://www.facebook.com/…' },
         { nombre: 'Instagram', url: 'https://www.instagram.com/…' } */
    ]
  },

  /* Servicios de ingeniería concretos que ofrece la empresa (cuando los confirme). Ej.: 'Diseños eléctricos' */
  servicios: [],

  /* Tarjetas "línea + marcas" del inicio */
  marcasPorLinea: [
    { linea: 'cables', titulo: 'Cables y conductores', marcas: 'Centelsa · Procables · Nexxt', fotos: ['procables-adefd75a', 'centelsa-75364851'] },
    { linea: 'proteccion-tableros', titulo: 'Protección y tableros', marcas: 'Lumek · Tercol · Karluz · Siemens · Chint', fotos: ['lumek-fc28dee6', 'karluz-bd90015a'] },
    { linea: 'iluminacion', titulo: 'Iluminación', marcas: 'Lexmana · Vatio · Bayter · Sylvania · Munilux', fotos: ['sylvania-bafc6d06', 'bayter-34d87a4f'] },
    { linea: 'tomas-interruptores', titulo: 'Tomas e interruptores', marcas: 'Legrand · Codelca · Ciles · Leviton', fotos: ['codelca-3fc99ff4', 'ciles-781d34aa'] }
  ],

  marcasLogos: [
    'sylvania', 'deko', 'munilux', 'karluz', 'lexmana', 'pavco', 'gerfor', 'colmena', 'plastimec',
    'tecnosa', 'ipac', '3m', 'grupo-electrico-colombiano', 'inelca', 'tecun', 'cdm', 'nansen',
    'ultraline', 'exceline', 'magom'
  ]
};
