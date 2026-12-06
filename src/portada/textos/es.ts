/**
 * Los textos de la portada, en castellano: el idioma base. Los demás idiomas tienen las mismas claves
 * (`TextosPortada`). Un titular con subrayado va en tres partes: `[antes, subrayado, después]`.
 * Los nombres propios (Rescate del Abasto, los convenios, SENASAG, Swisscontact, Open Doodles, Oreo) no se traducen.
 */
export const es = {
  cabecera: {
    inicio: 'Rescate del Abasto, inicio',
    principal: 'Principal',
    enlaces: { demo: 'La demo', recorrido: 'El recorrido', aDondeVa: 'A dónde va', preguntas: 'Preguntas' },
    entrar: 'Entrar',
    misOfertas: 'Mis ofertas',
    probarApp: 'Probar la app',
    abrirMenu: 'Abrir el menú',
    cerrarMenu: 'Cerrar el menú',
  },

  entrada: {
    titular: ['La fruta que sobra en el Abasto, a quien la ', 'aprovecha', '.'] as [string, string, string],
    bajada: 'Si vendes, una foto de tu caja basta. Si recibes, te avisamos qué hay, cuánto y en qué estado.',
    vendo: 'Vendo en el mercado',
    vendoNota: 'Toma la foto de tu caja',
    recibir: 'Quiero recibir fruta',
    recibirNota: 'Comedor, criadero o compost',
    gratis: 'Para la casera es gratis y sin registro.',
  },

  recorrido: {
    titular: ['De la caja que sobra a quien la ', 'recibe', ''] as [string, string, string],
    paradas: [
      { titulo: 'Una foto de la caja', texto: 'Al cierre, sin registrarte.' },
      { titulo: 'Vemos cada fruta', texto: 'Moho incluido, sin internet.' },
      { titulo: 'Te decimos a quién le sirve', texto: 'Y lo oyes en voz alta.' },
      { titulo: 'Pasan a recoger', texto: 'Quien recibe, en su horario.' },
    ],
  },

  video: {
    titular: ['Míralo funcionar, en ', 'un minuto', ''] as [string, string, string],
    bajada: 'De la foto de la caja al lote aceptado, sin cortes.',
    reproducir: 'Reproducir el video (todavía no está)',
    nota: 'aquí va el video de la demo',
  },

  historias: {
    titular: ['El mismo lote, visto desde los ', 'dos lados', ''] as [string, string, string],
    momentos: 'Momentos',
    lista: [
      {
        nombre: 'La foto',
        casera: 'Vemos cada fruta y te avisamos si alguna tiene moho.',
        recibe: 'Mientras tanto, nada que hacer: te avisamos cuando haya un lote.',
      },
      {
        nombre: 'El aviso',
        casera: 'Te decimos a quién le sirve y cuánto paga cada uno. Confirmas tú.',
        recibe: 'Ves la foto, los kilos y el estado. Aceptas o dices por qué no te sirve.',
      },
      {
        nombre: 'El recojo',
        casera: 'Sabes quién pasa y a qué hora. Cada entrega deja constancia.',
        recibe: 'Juntas varios puestos en un viaje, cuando vale la pena.',
      },
    ],
    siVendes: 'Si vendes en el Abasto',
    siVendesNota: 'Al cierre, con una mano y sin señal.',
    siRecibes: 'Si recibes fruta',
    siRecibesNota: 'Bancos de alimentos, comedores, criaderos, lecherías y compost.',
    probarApp: 'Probar la app',
    quieroRecibir: 'Quiero recibir fruta',
    ejemplo: 'Pantallas, puestos, kilos y convenios de ejemplo, sin contacto.',
  },

  /** Lo que se lee dentro de los celulares dibujados: los textos tal como están en la app. */
  pantallas: {
    barra: { foto: 'Tomar foto', lotes: 'Mis lotes', convenios: 'Convenios' },
    etapas: { verde: 'Verde', punto: 'En punto', madura: 'Madura' },
    moho: 'Moho',
    puesto: (n: number) => `Puesto ${n}`,
    mandarinas: 'Mandarinas',
    // 1. La foto
    descCasera1: 'Pantalla de la casera: su caja de mandarinas, con las frutas contadas por estado y el aviso de que 2 tienen moho.',
    descRecibe1: 'Pantalla de quien recibe: todavía no hay lotes para su convenio.',
    tuCaja: 'Tu caja que sobró.',
    avisoMoho: '2 unidades tienen moho. Sácalas de la caja y toma otra foto: así lo demás puede ir a personas o a animales.',
    resumenCaja: '1 caja · 18 kg · Aguanta unos días',
    lotesParaTi: 'Lotes para ti.',
    fraseConvenio: 'Acepta lo que te sirve. Lo que no, pasa al siguiente convenio.',
    sinOfertas: 'No hay lotes para ti ahora. Te avisamos cuando llegue uno.',
    // 2. El aviso
    descCasera2: 'Pantalla de la casera: le recomendamos el banco de alimentos y, si no responde, el comedor o el criadero, con lo que paga cada uno.',
    descRecibe2: 'Pantalla de quien recibe: un lote de 18 kg de mandarinas del puesto 112, para aceptar o rechazar.',
    otraFoto: 'Otra foto · 28 mandarinas, sin moho',
    aQuien: '¿A quién le sirve?',
    recomendado: 'Recomendado · Personas',
    banco: 'Banco de alimentos',
    sinPago: 'sin pago',
    siNoResponde: 'Si no responde, pasa a',
    comedor: 'Comedor popular · Personas',
    criadero: 'Criadero de cerdos · Animales',
    tePaga: 'te paga Bs 5',
    confirmar: 'Confirmar y avisar',
    ofrecido: 'Ofrecido',
    respondeEn: 'responde en 14:20',
    kilosCaja: '18 kg · 1 caja',
    aspecto: 'Revisamos solo por el aspecto: mira la fruta antes de repartirla.',
    noMeSirve: 'No me sirve',
    aceptar: 'Aceptar',
    // 3. El recojo
    descCasera3: 'Pantalla de la casera: su lote fue aceptado por el banco de alimentos y lo recogen de 16:00 a 18:00.',
    descRecibe3: 'Pantalla de quien recibe: la lista de recojo de cuatro puestos, 63 kg, que ya vale el viaje.',
    tusLotes: 'Tus lotes de hoy.',
    aceptado: 'Aceptado',
    mandarinasKilos: 'Mandarinas · 18 kg',
    destino: '→ Banco de alimentos · Personas',
    recoge: 'Recoge 16:00–18:00',
    paraRecoger: 'Para recoger hoy',
    valeViaje: 'Ya vale el viaje · 63 kg',
    cupo: 'Recoge 16:00–18:00 · Cupo de hoy: 63 / 300 kg',
  },

  aDondeVa: {
    titular: ['A dónde va la fruta, y a dónde ', 'nunca', ''] as [string, string, string],
    bajada: 'Bajamos un escalón solo cuando el de arriba no puede recibirla.',
    recibe: 'Recibe',
    nunca: 'Nunca',
    verReglas: 'Ver reglas',
    escalones: [
      {
        nombre: 'Personas',
        quienes: 'Bancos de alimentos y comedores · no pagan',
        recibe: 'Verde, en punto o madura, sin moho.',
        nunca: 'Pasada ni con moho.',
        reglas: [
          'Con golpes, hasta el 20 % del lote (cifra por confirmar).',
          'Revisamos solo por el aspecto: mira la fruta antes de repartirla.',
          'La entrega va con acta del convenio.',
        ],
        cascada: '',
      },
      {
        nombre: 'Animales',
        quienes: 'Criaderos y lecherías · pagan un precio fijo por kilo',
        recibe: 'Lo que no fue a personas, sin moho.',
        nunca: 'Tomate verde. A los cerdos, restos de comida con carne.',
        reglas: [
          'El tomate verde, por la tomatina y la solanina.',
          'A los cerdos, solo residuo vegetal separado en el puesto.',
          'Cítricos en poca cantidad y sin semillas.',
          'A las vacas, cortados, de a poco, con forraje y nunca a libre acceso.',
        ],
        cascada: '¿no puede ir a personas, o nadie la recibe a tiempo? baja un escalón',
      },
      {
        nombre: 'Compost',
        quienes: 'Lombricultura del mercado y planta municipal · no pagan',
        recibe: 'Lo que tiene moho o está podrido, y lo que nadie más recibe.',
        nunca: 'Cítricos a la lombricultura, bolsas ni etiquetas.',
        reglas: [
          'Va mezclado con material seco.',
          'En nuestra propuesta, la planta municipal (hasta 7 t por día, según Swisscontact) cierra la ruta: ningún lote se queda sin destino.',
        ],
        cascada: '¿tampoco? va al compost',
      },
    ],
    reglasEscritas: 'Estas reglas están escritas con su fuente: no las decide la IA. Falta revisarlas con un veterinario y con el SENASAG.',
  },

  preguntas: {
    titular: ['Lo que suelen ', 'preguntar', ''] as [string, string, string],
    casera: {
      titulo: 'Si vendes',
      lista: [
        ['¿Me cuesta algo?', 'No. Para ti es gratis y no tienes que registrarte: solo te pedimos el número de tu puesto, una vez. Cómo se sostiene todavía es una propuesta.'],
        ['¿Funciona sin internet?', 'Sí. La foto se revisa en tu teléfono. La señal hace falta solo para avisar a quien recibe; si no hay, guardamos el lote y avisamos cuando vuelva.'],
        [
          '¿Me pagan por la fruta?',
          'Depende de a dónde vaya. Los criaderos y las lecherías pagan un precio fijo por kilo, acordado en el convenio. Los bancos de alimentos, los comedores y el compost no pagan. Antes de confirmar ves cuánto paga cada uno.',
        ],
        ['¿Y si se equivoca con una fruta?', 'Cuando no estamos seguros, te pedimos revisarla. La corriges con un toque o con la voz. Revisamos solo por el aspecto: no reemplaza las normas sanitarias.'],
      ] as [string, string][],
    },
    recibe: {
      titulo: 'Si recibes',
      lista: [
        ['¿Cómo me sumo?', 'Te registras con tu correo al final de la página. Es una demo: todavía no hay convenios firmados y el correo no se guarda.'],
        [
          '¿Cómo sé en qué estado viene la fruta?',
          'Cada lote llega con su foto, los kilos y cuántas frutas están verdes, en punto, maduras o pasadas. Lo revisamos solo por el aspecto: mira la fruta antes de repartirla.',
        ],
        ['¿Tengo que ir por una sola caja?', 'No. Cada convenio tiene un mínimo de kilos por viaje: ves cuánto se juntó entre los puestos y sales cuando vale el viaje.'],
        ['¿Y si un lote no me sirve?', 'Tocas «No me sirve» y dices por qué. El lote pasa al siguiente, y con cada respuesta aprendemos qué te sirve.'],
        ['¿Quién decide qué puede comer un animal?', 'Reglas escritas, con su fuente, no la IA. Las vamos a revisar con un veterinario y con el SENASAG.'],
      ] as [string, string][],
    },
  },

  cierre: {
    titular: ['La caja que sobra hoy ya tiene ', 'destino', '.'] as [string, string, string],
    siVendes: 'Si vendes',
    siVendesTexto: 'Toma la foto de tu caja al cierre. Te decimos a quién le sirve.',
    probarApp: 'Probar la app',
    siRecibes: 'Si recibes',
    siRecibesTexto: 'Entra con Google y elige tu convenio. Respondes a las ofertas y ves en el mapa a qué puesto ir.',
    entrasteComo: 'Entraste como',
    verMisOfertas: 'Ver mis ofertas',
    abriendoGoogle: 'Abriendo Google…',
    entrarGoogle: 'Entrar con Google',
    verOfertas: 'Ver las ofertas',
    errorGoogle: 'No pudimos abrir Google. Revisa la señal y vuelve a intentar.',
    ejemplo: 'Convenios de ejemplo, sin contacto.',
  },

  // «Entrar» (`#/entrar`): elegir el lado. Lo de Google y la sesión sale de `cierre`.
  entrar: {
    volver: 'Volver',
    titular: ['¿Cómo ', 'entras', '?'] as [string, string, string],
    bajada: 'Elige tu lado del Abasto y te llevamos directo.',
    casera: 'Entrar como casera',
    caseraTexto: 'Vendes en el mercado y te sobró fruta. Sin cuenta: solo tu número de puesto.',
    sinCuenta: 'Entrar sin cuenta',
    convenio: 'Entrar como convenio',
    convenioTexto: 'Comedor, criadero o compost. Recibes las ofertas y ves en el mapa a qué puesto ir.',
  },

  pie: {
    ejemplo: 'Pantallas, puestos, kilos y convenios de ejemplo, sin contacto.',
    // «Dibujos propios y de Open Doodles (CC0) e íconos de Oreo Doodle Icons (MIT).»
    dibujos: 'Dibujos propios y de',
    iconos: '(CC0) e íconos de',
    fin: '(MIT).',
  },
};

export type TextosPortada = typeof es;
