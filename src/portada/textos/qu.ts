/**
 * La portada en quechua (runasimi), la variante sureña de Bolivia, con -sha- y el singular con números.
 * Traducción hecha con IA: [POR REVISAR] con hablantes. Los textos de los celulares dibujados son los de
 * `src/idiomas/qu.ts`. Nombres propios y préstamos del mercado (caja, puesto, kilo, convenio) sin traducir.
 */
import { es, type TextosPortada } from './es';

export const qu: TextosPortada = {
  ...es,
  cabecera: {
    inicio: 'Rescate del Abasto, qallariy',
    principal: 'Umalliq',
    enlaces: { demo: 'Demo', recorrido: 'Ñan', aDondeVa: 'Maymanchus rin', preguntas: 'Tapukuykuna' },
    entrar: 'Yaykuy',
    misOfertas: 'Quykusqakunay',
    probarApp: 'Appta llamiy',
    abrirMenu: 'Menúta kichay',
    cerrarMenu: 'Menúta wisq’ay',
  },

  entrada: {
    titular: ['Abastopi puchuq ruru, pipaqchus ', 'allin', ' chayman.'],
    bajada: 'Vendiqtiykiqa, cajaykiq huk fotonlla aypan. Chaskiqtiykiqa, ima kasqanta, hayk’a kasqanta, imayna kasqantapas willasqayku.',
    vendo: 'Mercadopi vendini',
    vendoNota: 'Cajaykiq fotonta hurquy',
    recibir: 'Ruruta chaskiyta munani',
    recibirNota: 'Comedor, criadero utaq compost',
    gratis: 'Caserapaqqa mana pagaspa, mana qillqachakuspa.',
  },

  recorrido: {
    titular: ['Puchuq cajamanta ', 'chaskiqman', ''],
    paradas: [
      { titulo: 'Cajaq huk foton', texto: 'Wisq’anapi, mana qillqachakuspa.' },
      { titulo: 'Sapa ruruta qhawayku', texto: 'Mohotapas, mana internetwan.' },
      { titulo: 'Pipaqchus allin niyku', texto: 'Kunkawantaq uyarinki.' },
      { titulo: 'Apaq hamunku', texto: 'Chaskiqqa, paypa horanpi.' },
    ],
  },

  video: {
    titular: ['Llamk’asqanta qhaway, ', 'huk minutopi', ''],
    bajada: 'Cajaq fotonmanta chaskisqa lotekama, mana kuchuspa.',
    reproducir: 'Videota qhaway (manaraq kanchu)',
    nota: 'kaypi demoq video kanqa',
  },

  historias: {
    titular: ['Kikin lote, ', 'iskaynin', ' ladomanta qhawasqa'],
    momentos: 'Pachakuna',
    lista: [
      {
        nombre: 'Foto',
        casera: 'Sapa ruruta qhawayku, mohoyuq kaqtintaq willasqayku.',
        recibe: 'Chaykama, mana imapas ruwanapaq: huk lote kaqtin willasqayku.',
      },
      {
        nombre: 'Willay',
        casera: 'Pipaqchus allin, hayk’atachus sapakama pagan niyku. Qan arí ninki.',
        recibe: 'Fotota, kilosta, imayna kasqantapas rikunki. Chaskinki utaq imanaqtin mana yanapasunkichu ninki.',
      },
      {
        nombre: 'Apay',
        casera: 'Pichus hamun, ima horapi ima yachanki. Sapa quykuy qillqapi qhipakun.',
        recibe: 'Achka puestokunata huk viajepi huñunki, valeqtin.',
      },
    ],
    siVendes: 'Abastopi vendiqtiykiqa',
    siVendesNota: 'Wisq’anapi, huk makilla, mana señalwan.',
    siRecibes: 'Ruruta chaskiqtiykiqa',
    siRecibesNota: 'Bancos de alimentos, comedores, criaderos, lecherías, compost ima.',
    probarApp: 'Appta llamiy',
    quieroRecibir: 'Ruruta chaskiyta munani',
    ejemplo: 'Pantallakuna, puestokuna, kilos, convenios ima qhawarinapaqlla, mana rimasqachu.',
  },

  pantallas: {
    barra: { foto: 'Foto hurquy', lotes: 'Lotesniy', convenios: 'Convenios' },
    etapas: { verde: 'Llullu', punto: 'Puqusqa', madura: 'Ancha puqusqa' },
    moho: 'Moho',
    puesto: (n) => `Puesto ${n}`,
    mandarinas: 'Mandarina',
    descCasera1: 'Caseraq pantallan: mandarina cajan, rurukuna imayna kasqankuman hina yupasqa, 2 mohoyuq kasqanmanta willaywan.',
    descRecibe1: 'Chaskiqpa pantallan: conveniopaq manaraq lotekuna kanchu.',
    tuCaja: 'Puchuq cajayki.',
    avisoMoho: '2 ruru: moho. Cajamanta hurquy, huk fotota hurquy: chhaynapi wakinqa runakunaman utaq uywakunaman riyta atin.',
    resumenCaja: '1 caja · 18 kg · Wakin p’unchaw aguantan',
    lotesParaTi: 'Qanpaq lotekuna.',
    fraseConvenio: 'Allin kaqta chaskiy. Mana kaqqa qhipa conveniomanña rin.',
    sinOfertas: 'Kunan mana lotekuna qanpaq kanchu. Huk chayamuqtin willasqayku.',
    descCasera2: 'Caseraq pantallan: banco de alimentosta niyku, mana kutichiqtintaq comedorta utaq criaderota, sapakama hayk’a pagasqanwan.',
    descRecibe2: 'Chaskiqpa pantallan: 112 puestomanta 18 kg mandarina lote, chaskinapaq utaq mana ninapaq.',
    otraFoto: 'Huk foto · 28 mandarina, mana mohoyuq',
    aQuien: '¿Pipaq allin?',
    recomendado: 'Kayta niyku · Runakuna',
    banco: 'Banco de alimentos',
    sinPago: 'mana pagaspa',
    siNoResponde: 'Mana kutichiqtinqa, kayman rin:',
    comedor: 'Comedor popular · Runakuna',
    criadero: 'Criadero de cerdos · Uywakuna',
    tePaga: 'Bs 5 pagasunki',
    confirmar: 'Arí, willay',
    ofrecido: 'Quykusqa',
    respondeEn: 'kutichinan: 14:20',
    kilosCaja: '18 kg · 1 caja',
    aspecto: 'Rikch’ayninllata qhawayku: manaraq rak’ispa ruruta qhaway.',
    noMeSirve: 'Mana yanapawanchu',
    aceptar: 'Chaskiy',
    descCasera3: 'Caseraq pantallan: lotenta banco de alimentos chaskirqa, 16:00 18:00 ukhupi apanqa.',
    descRecibe3: 'Chaskiqpa pantallan: tawa puestomanta apanapaq lista, 63 kg, puriyqa valeñam.',
    tusLotes: 'Kunan p’unchaw lotesniyki.',
    aceptado: 'Chaskisqa',
    mandarinasKilos: 'Mandarina · 18 kg',
    destino: '→ Banco de alimentos · Runakuna',
    recoge: 'Apanqa 16:00–18:00',
    paraRecoger: 'Kunan apanapaq',
    valeViaje: 'Puriyqa valeñam · 63 kg',
    cupo: 'Apanqa 16:00–18:00 · Kunan p’unchawpaq cupo: 63 / 300 kg',
  },

  aDondeVa: {
    titular: ['Maymanchus ruru rin, maymantaq ', 'mana hayk’aqpas', ''],
    bajada: 'Huk patallata uraykuyku, hanaq kaq mana chaskiyta atiqtinlla.',
    recibe: 'Chaskin',
    nunca: 'Mana hayk’aqpas',
    verReglas: 'Kamachikunata qhaway',
    escalones: [
      {
        nombre: 'Runakuna',
        quienes: 'Bancos de alimentos, comedores ima · mana pagankuchu',
        recibe: 'Llullu, puqusqa utaq ancha puqusqa, mana mohoyuq.',
        nunca: 'Ismushaqta nitaq mohoyuqta.',
        reglas: [
          'Waqtasqa, lotemanta 20 % kama (chay yupay manaraq chiqaqchasqa).',
          'Rikch’ayninllata qhawayku: manaraq rak’ispa ruruta qhaway.',
          'Quykuyqa convenioq actanwan rin.',
        ],
        cascada: '',
      },
      {
        nombre: 'Uywakuna',
        quienes: 'Criaderos, lecherías ima · sapa kilomanta huk chaninta pagaq',
        recibe: 'Runakunaman mana riq kaq, mana mohoyuq.',
        nunca: 'Llullu tomate. Khuchikunaman, aychayuq mikhuna puchu.',
        reglas: [
          'Llullu tomate, tomatina, solanina kasqanrayku.',
          'Khuchikunaman, puestopi t’aqasqa yura puchullata.',
          'Cítricokunata pisillata, muhunkuna mana kaqtin.',
          'Wakakunaman, kuchusqata, pisimanta pisi, forrajewan, mana hayk’aqpas munasqankama.',
        ],
        cascada: '¿runakunaman mana riyta atinchu, utaq pipas pachallanpi mana chaskinchu? huk pata uraykun',
      },
      {
        nombre: 'Compost',
        quienes: 'Mercadoq lombriculturan, planta municipal ima · mana pagankuchu',
        recibe: 'Mohoyuq utaq ismusqa kaq, pipas mana chaskisqanpas.',
        nunca: 'Cítricokunata lombriculturaman, bolsakunata nitaq etiquetakunata.',
        reglas: [
          'Ch’aki kaqwan chaqrusqa rin.',
          'Propuestaykupi, planta municipal (sapa p’unchaw 7 t kama, Swisscontact nisqanman hina) ñanta tukuchin: mana mayqin lotepas mana maymanpas qhipakunchu.',
        ],
        cascada: '¿nitaqchu? compostman rin',
      },
    ],
    reglasEscritas: 'Kay kamachikunaqa fuentenwan qillqasqa kanku: IA mana kamachinchu. Huk veterinariowan, SENASAG-wan ima qhawanaraq.',
  },

  preguntas: {
    titular: ['Sapa kuti ', 'tapukusqanku', ''],
    casera: {
      titulo: 'Vendiqtiykiqa',
      lista: [
        ['¿Imallapas pagakunchu?', 'Mana. Qanpaqqa mana pagaspa, mana qillqachakuspa: puestoykiq yupayllanta huk kutilla mañakuyku. Imaynatachus sayanqa, chayqa manaraq propuestalla.'],
        ['¿Mana internetwanchu llamk’an?', 'Arí. Fotoqa telefonoykipi qhawakun. Señalqa chaskiqman willanapaqlla; mana kaqtinqa, loteta waqaychayku, kutimuqtintaq willayku.'],
        [
          '¿Ruruymanta pagawankuchu?',
          'Maymanchus rinanmanta. Criaderos, lecherías ima sapa kilomanta huk chaninta pagaq, conveniopi rimanakusqata. Bancos de alimentos, comedores, compost ima mana pagankuchu. Manaraq arí nispa, sapakama hayk’a pagasqanta rikunki.',
        ],
        ['¿Huk rurupi pantaqtinri?', 'Mana seguro kaqtiykuqa, qhawanaykita mañakuyku. Huk llamiywan utaq kunkawan allinchanki. Rikch’ayninllata qhawayku: sanitario kamachikunata mana rantinchu.'],
      ],
    },
    recibe: {
      titulo: 'Chaskiqtiykiqa',
      lista: [
        ['¿Imaynata yapakuyman?', 'Páginaq tukukuyninpi correoykiwan qillqachakunki. Demolla: manaraq convenios firmasqachu kanku, correotaq mana waqaychakunchu.'],
        [
          '¿Imaynata yachani ruru imayna chayamusqanta?',
          'Sapa lote fotonwan, kilosninwan, hayk’a ruru llullu, puqusqa, ancha puqusqa utaq ismushaq kasqanwan chayamun. Rikch’ayninllata qhawayku: manaraq rak’ispa ruruta qhaway.',
        ],
        ['¿Huk cajallapaqchu riyman?', 'Mana. Sapa conveniopaq sapa viajepi aswan pisi kilos kan: puestokunapi hayk’a huñukusqanta rikunki, valeqtintaq lluqsinki.'],
        ['¿Huk lote mana yanapawaqtinri?', '«Mana yanapawanchu» nisqata llamiyunki, imanaqtintaq ninki. Loteqa qhipaman rin, sapa kutichiywantaq ima yanapasusqaykita yachakuyku.'],
        ['¿Pitaq kamachin uywa ima mikhunanta?', 'Fuentenwan qillqasqa kamachikuna, mana IA. Huk veterinariowan, SENASAG-wan ima qhawasaqku.'],
      ],
    },
  },

  cierre: {
    titular: ['Kunan puchuq cajapaqqa ', 'rinan', ' kapunña.'],
    siVendes: 'Vendiqtiykiqa',
    siVendesTexto: 'Wisq’anapi cajaykiq fotonta hurquy. Pipaqchus allin niyku.',
    probarApp: 'Appta llamiy',
    siRecibes: 'Chaskiqtiykiqa',
    siRecibesTexto: 'Googlewan yaykuy, convenioykita akllay. Quykusqakunaman kutichinki, mapapitaq ima puestoman rinaykita rikunki.',
    entrasteComo: 'Yaykurqanki:',
    verMisOfertas: 'Quykusqakunayta qhaway',
    abriendoGoogle: 'Googleta kichashan…',
    entrarGoogle: 'Googlewan yaykuy',
    verOfertas: 'Quykusqakunata qhaway',
    errorGoogle: 'Googleta mana kichayta atirqaykuchu. Señalta qhaway, watiqmanta ruway.',
    ejemplo: 'Convenios qhawarinapaqlla, mana rimasqachu.',
  },

  entrar: {
    volver: 'Kutiy',
    titular: ['¿Imaynata ', 'yaykunki', '?'],
    bajada: 'Abastopi mayqin ladopichus kanki akllay, chiqantataq pusasqayku.',
    casera: 'Casera hina yaykuy',
    caseraTexto: 'Mercadopi vendinki, rurutaq puchusunki. Mana cuentayuq: puestoykiq numerollan.',
    sinCuenta: 'Mana cuentayuq yaykuy',
    convenio: 'Convenio hina yaykuy',
    convenioTexto: 'Comedor, criadero utaq compost. Quykusqakunata chaskinki, mapapitaq ima puestoman rinaykita rikunki.',
  },

  pie: {
    ejemplo: 'Pantallakuna, puestokuna, kilos, convenios ima qhawarinapaqlla, mana rimasqachu.',
    dibujos: 'Dibujokuna kikiykuqmanta,',
    iconos: '(CC0) nisqamantapas; íconokunataq',
    fin: '(MIT) nisqamanta.',
  },
};
