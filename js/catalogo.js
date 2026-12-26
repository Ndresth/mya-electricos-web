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
    /* Aviso que acompaña los precios (lista L1 del sistema S.I.C). IVA incluido: aprobado el 26-dic-2026. */
    avisoPrecio: 'Precios de lista en pesos colombianos con IVA incluido, sujetos a confirmación al cotizar.',
    ivaIncluido: true,                                    // los datos estructurados de producto lo declaran (valueAddedTaxIncluded)

    /* Datos legales: se muestran en el pie, en contacto y en las páginas legales solo cuando tienen valor.
       Razón social y NIT como los publica la tienda anterior; aprobados el 26-dic-2026. */
    razonSocial: 'Eléctricos e Ingeniería M&A S.A.S.',
    nit: '901.751.650-8',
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
