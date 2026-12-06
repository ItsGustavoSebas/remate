/**
 * La portada en aymara (Bolivia, La Paz y el altiplano). Los mismos términos que la app (`src/idiomas/ay.ts`):
 * caja, puesto, lote, convenio, foto, compost, moho e IA quedan como se dicen en el mercado.
 * Traducción hecha con IA: [POR REVISAR] con hablantes de aymara.
 */
import { es, type TextosPortada } from './es';

export const ay: TextosPortada = {
  ...es,
  cabecera: {
    inicio: 'Rescate del Abasto, qalltawi',
    principal: 'Nayriri',
    enlaces: { demo: 'Demo', recorrido: 'Thakhipa', aDondeVa: 'Kawkirus sari', preguntas: "Jiskt'anaka" },
    entrar: 'Mantaña',
    misOfertas: 'Lotenakaja',
    probarApp: "App yant'aña",
    abrirMenu: "Menú jist'araña",
    cerrarMenu: "Menú jist'antaña",
  },

  entrada: {
    titular: ["Abaston jilt'ir achux, ", 'apnaqiriru', '.'],
    bajada: 'Aljirïstaxa, cajaman mä fotopakiw wakisi. Katuqirïstaxa, kunas utji, qhawqhas, kunjamas uk yatiyapxäma.',
    vendo: 'Qhatun aljta',
    vendoNota: 'Cajaman foto apsum',
    recibir: 'Achu katuqañ munta',
    recibirNota: 'Comedor, criadero jan ukax compost',
    gratis: 'Caseratakix inakiwa, jan qillqantasa.',
  },

  recorrido: {
    titular: ["Jilt'ir cajat ", 'katuqiriru', ''],
    paradas: [
      { titulo: 'Cajat mä foto', texto: 'Jist\'antañ horasa, jan qillqantasa.' },
      { titulo: 'Sapa achu uñjapxta', texto: 'Mohompi, jan internetani.' },
      { titulo: 'Khititakis askïki uk sapxsma', texto: "Ukat jach'at ist'äta." },
      { titulo: 'Apiriw jutani', texto: 'Katuqirix horapanwa.' },
    ],
  },

  video: {
    titular: ['Irnaqatap uñjam, ', 'mä minutonxa', ''],
    bajada: 'Caja fotot katuqat lote kama, jan khuchhurasa.',
    reproducir: 'Video uñjaña (janïraw utjkiti)',
    nota: 'akan demo videox utjani',
  },

  historias: {
    titular: ['Pachpa lote, ', 'pä toqit', ' uñjata'],
    momentos: 'Pachanaka',
    lista: [
      {
        nombre: 'Foto',
        casera: 'Sapa achu uñjapxta, mohonïchi ukhax yatiyapxsma.',
        recibe: 'Ukhakamax janiw kuns luraña: mä lote utjani ukhax yatiyapxäma.',
      },
      {
        nombre: 'Yatiyäwi',
        casera: 'Khititakis askïki, sapa maynis qhawqhas payllani uk sapxsma. Jumaw iyaw sasma.',
        recibe: 'Foto, kilonaka, kunjamäskis uk uñjta. Katuqta jan ukax kunats jan askïki uk sta.',
      },
      {
        nombre: 'Apaña',
        casera: 'Khitis jutani, kuna horas uk yatta. Sapa katuyawix constancia jaytawayi.',
        recibe: 'Walja puestonak mä viajen tantachta, walikïchi ukhaxa.',
      },
    ],
    siVendes: 'Abaston aljirïstaxa',
    siVendesNota: 'Jist\'antañ horasa, mä amparampi, jan señalani.',
    siRecibes: 'Achu katuqirïstaxa',
    siRecibesNota: 'Bancos de alimentos, comedores, criaderos, lecherías ukat compost.',
    probarApp: "App yant'aña",
    quieroRecibir: 'Achu katuqañ munta',
    ejemplo: "Pantallanaka, puestonaka, kilonaka, convenionaka uñacht'äwikiwa, janïr parlatäki.",
  },

  pantallas: {
    barra: { foto: 'Foto apsuña', lotes: 'Lotenakaja', convenios: 'Convenios' },
    etapas: { verde: "Ch'uxña", punto: 'Puquta', madura: 'Sinti puquta' },
    moho: 'Moho',
    puesto: (n) => `Puesto ${n}`,
    mandarinas: 'Mandarina',
    descCasera1: 'Caseran pantallapa: mandarina cajapa, achunakax kunjamäskis ukham jakhuta, 2 achux mohoniwa sasaw yatiyi.',
    descRecibe1: 'Katuqirin pantallapa: conveniopatakix janïraw lotenakax utjkiti.',
    tuCaja: "Jilt'ir cajama.",
    avisoMoho: '2 achux mohoniwa. Cajat apsum, ukat yaqha foto apsum: ukhamat qhiparirix jaqinakar jan ukax uywanakar saraspa.',
    resumenCaja: '1 caja · 18 kg · Mä qawqha uruw aguanti',
    lotesParaTi: 'Lotenaka jumataki.',
    fraseConvenio: 'Askïki ukax katuqam. Jan askïki ukax yaqha convenior sari.',
    sinOfertas: 'Jichhax janiw lotenakax utjkiti jumataki. Mä lote purini ukhax yatiyapxäma.',
    descCasera2: "Caseran pantallapa: banco de alimentos iwxt'apxta, jan jaysani ukhaxa, comedor jan ukax criadero, sapa maynis qhawqhas payllani ukampi.",
    descRecibe2: 'Katuqirin pantallapa: 112 puestot 18 kg mandarina lote, katuqañataki jan ukax janiw sañataki.',
    otraFoto: 'Yaqha foto · 28 mandarina, jan mohoni',
    aQuien: '¿Khititakis askïspa?',
    recomendado: "Iwxt'ata · Jaqinaka",
    banco: 'Banco de alimentos',
    sinPago: 'jan payllani',
    siNoResponde: 'Jan jaysani ukhaxa, sari:',
    comedor: 'Comedor popular · Jaqinaka',
    criadero: 'Criadero de cerdos · Uywanaka',
    tePaga: 'Bs 5 payllätam',
    confirmar: 'Jisa, yatiyaña',
    ofrecido: "Uñacht'ayata",
    respondeEn: "jaysañatak qhipari 14:20",
    kilosCaja: '18 kg · 1 caja',
    aspecto: 'Uñnaqapakiw uñakipapxta: janïr churkasax achu uñjam.',
    noMeSirve: 'Janiw askïkiti',
    aceptar: 'Katuqaña',
    descCasera3: 'Caseran pantallapa: banco de alimentos lotep katuqi, 16:00 ukat 18:00 horanak taypin apani.',
    descRecibe3: 'Katuqirin pantallapa: pusi puestot apañ lista, 63 kg, sarañax walikixiwa.',
    tusLotes: 'Jichhürun lotenakama.',
    aceptado: 'Katuqata',
    mandarinasKilos: 'Mandarina · 18 kg',
    destino: '→ Banco de alimentos · Jaqinaka',
    recoge: 'Apani 16:00–18:00',
    paraRecoger: 'Jichhür apañataki',
    valeViaje: 'Sarañax walikiwa · 63 kg',
    cupo: 'Apani 16:00–18:00 · Jichhür cupo: 63 / 300 kg',
  },

  aDondeVa: {
    titular: ['Achux kawkirus sari, kawkirus ', 'janipuniw', ''],
    bajada: 'Patankir jan katuqkaspa ukhakiw mä escalón saraqapxta.',
    recibe: 'Katuqi',
    nunca: 'Janipuniw',
    verReglas: 'Reglanak uñjaña',
    escalones: [
      {
        nombre: 'Jaqinaka',
        quienes: 'Bancos de alimentos ukat comedores · janiw payllapkiti',
        recibe: "Ch'uxña, puquta jan ukax sinti puquta, jan mohoni.",
        nunca: 'Pasata ni mohoni.',
        reglas: [
          'Golpeni achu, lotet 20 % kama (cifra janïraw chiqanchatäkiti).',
          'Uñnaqapakiw uñakipapxta: janïr churkasax achu uñjam.',
          'Katuyawix convenio actampiw sari.',
        ],
        cascada: '',
      },
      {
        nombre: 'Uywanaka',
        quienes: 'Criaderos ukat lecherías · sapa kilo mä pachpa precio payllapxi',
        recibe: 'Jaqinakar jan sarki ukaxa, jan mohoni.',
        nunca: "Ch'uxña tomate. Khuchinakaru, aychani manq'a qhiparinaka.",
        reglas: [
          "Ch'uxña tomate, tomatina ukat solanina layku.",
          'Khuchinakaru, achunak qhiparki ukaki, puestonkam jaljata.',
          "Cítricos juk'akiwa, jan jathanïki.",
          "Vacanakaru, khuchhurata, juk'at juk'at, forrajempi, janipuniw munañapar manq'ayañati.",
        ],
        cascada: '¿jaqinakar janiw saraspati, jan ukax khitis jan katuqkiti? mä escalón saraqi',
      },
      {
        nombre: 'Compost',
        quienes: 'Lombricultura del mercado ukat planta municipal · janiw payllapkiti',
        recibe: 'Mohoni jan ukax ismuta, ukat jan khitis katuqki ukanaka.',
        nunca: 'Cítricos lombriculturaru, bolsas ni etiquetas.',
        reglas: [
          'Waña yänakampi mezclatawa sari.',
          'Amtasanxa, planta municipalaw (sapa uru 7 t kama, Swisscontact sapxiwa) thakhi tukuyi: janiw kuna lotes jan kawkirus qhiparkiti.',
        ],
        cascada: '¿ukhamaraki janicha? compostaruw sari',
      },
    ],
    reglasEscritas: 'Aka reglanakax fuentepampiw qillqatäxi: janiw IA-x amtkiti. Mä veterinariompi SENASAG ukampi uñakipañaw faltaski.',
  },

  preguntas: {
    titular: ["Juk'amp ", "jiskt'apki", ' ukanaka'],
    casera: {
      titulo: 'Aljirïstaxa',
      lista: [
        ['¿Kuns payllañajäti?', 'Janiwa. Jumatakix inakiwa, janiw qillqantañax wakiskiti: puestoman jakhupakiw mä kuti mayipxsma. Kunjams sayt\'ani ukax janïraw amtakiti.'],
        ['¿Jan internetani irnaqiti?', 'Jisa. Fotox telefonomanwa uñakipasi. Señalax katuqirir yatiyañatakikiw wakisi; jan utjkchi ukhaxa, lote imapxta, kutt\'ani ukhax yatiyapxta.'],
        [
          '¿Achut payllapxitaspati?',
          'Kawkirus sari ukarjamawa. Criaderos ukat lecherías sapa kilo mä pachpa precio payllapxi, convenion amtata. Bancos de alimentos, comedores ukat compost janiw payllapkiti. Janïr iyaw sasaw sapa maynis qhawqhas payllani uk uñjta.',
        ],
        ['¿Mä achumpi pantjasispa ukhaxa?', 'Jan suma yatipkta ukhaxa, uñakipañ mayipxsma. Mä llamkt\'añampi jan ukax arumpiw askichta. Uñnaqapakiw uñakipapxta: janiw sanidad normanak lantikiti.'],
      ],
    },
    recibe: {
      titulo: 'Katuqirïstaxa',
      lista: [
        ['¿Kunjams mantaspa?', 'Correomampiw qillqantasma, pagina tukuyapanxa. Demokiwa: janïraw convenionakax firmatäkiti, correox janiw imaskiti.'],
        [
          '¿Kunjamas achux purini uk kunjams yatta?',
          "Sapa lotex fotopampi, kilonakapampi purini, qhawqha achus ch'uxña, puquta, sinti puquta jan ukax pasata ukampi. Uñnaqapakiw uñakipapxta: janïr churkasax achu uñjam.",
        ],
        ['¿Mä cajakitak sarañajäti?', 'Janiwa. Sapa conveniox sapa viaje mä mínimo kiloniwa: puestonak taypin qhawqhas tantachasi uk uñjta, walikïchi ukhaw mistta.'],
        ['¿Mä lotex jan askïkchixa?', '«Janiw askïkiti» llamkt\'ta, kunats uk sta. Lotex yaqhar sari, sapa jaysawimpix kunas askïtam uk yatxatapxta.'],
        ['¿Khitis mä uywax kuns manq\'aspa uk amti?', 'Fuentepampi qillqat reglanaka, janiw IA-ki. Mä veterinariompi SENASAG ukampi uñakipapxäta.'],
      ],
    },
  },

  cierre: {
    titular: ["Jichhür jilt'ir cajax ", 'thakhinïxiwa', '.'],
    siVendes: 'Aljirïstaxa',
    siVendesTexto: "Jist'antañ horasa cajaman foto apsum. Khititakis askïki uk sapxsma.",
    probarApp: "App yant'aña",
    siRecibes: 'Katuqirïstaxa',
    siRecibesTexto: 'Google ukamp mantam, convenioma ajllim. Lotenakar jaysta, kawkïr puestor sarañas uk mapan uñjta.',
    entrasteComo: 'Mantta:',
    verMisOfertas: 'Lotenakaj uñjaña',
    abriendoGoogle: "Google jist'arasiski…",
    entrarGoogle: 'Google ukamp mantaña',
    verOfertas: 'Lotenak uñjaña',
    errorGoogle: "Janiw Google jist'arañ atipkti. Señal uñakipam, mayamp yant'am.",
    ejemplo: "Convenionaka uñacht'äwikiwa, janïr parlatäki.",
  },

  entrar: {
    volver: "Kutt'aña",
    titular: ['¿Kunjams ', 'mantta', '?'],
    bajada: "Abaston kawkïr toqinkastas uk ajllim, chiqak irpapxäma.",
    casera: 'Casera ukham mantaña',
    caseraTexto: "Qhatun aljta, achux jilt'ätam. Jan cuentani: puestoma jakhupakiw wakisi.",
    sinCuenta: 'Jan cuentani mantaña',
    convenio: 'Convenio ukham mantaña',
    convenioTexto: 'Comedor, criadero jan ukax compost. Lotenak katuqta, kawkïr puestor sarañas uk mapan uñjta.',
  },

  pie: {
    ejemplo: "Pantallanaka, puestonaka, kilonaka, convenionaka uñacht'äwikiwa, janïr parlatäki.",
    dibujos: 'Nanakan dibujonakasa, ukat',
    iconos: '(CC0) ukat íconos',
    fin: '(MIT) ukanaka.',
  },
};
