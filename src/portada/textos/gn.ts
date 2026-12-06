/**
 * La portada en guaraní (de Bolivia). Traducción hecha con IA, POR REVISAR con hablantes.
 * Misma escritura que la app (`src/idiomas/gn.ts`): sin puso, «ï» para la vocal central, plural con `reta`.
 * Los textos de los celulares dibujados repiten los de la app en guaraní.
 */
import { es, type TextosPortada } from './es';

export const gn: TextosPortada = {
  ...es,
  cabecera: {
    inicio: 'Rescate del Abasto, ñepïrüa',
    principal: 'Tenondegua',
    enlaces: { demo: 'Demo', recorrido: 'Mbaeicha oiko', aDondeVa: 'Kiape oo', preguntas: 'Porandu' },
    entrar: 'Eike',
    misOfertas: 'Che lote',
    probarApp: 'Eñeaä app',
    abrirMenu: 'Eipeä menú',
    cerrarMenu: 'Emboty menú',
  },

  entrada: {
    titular: ['Ïva opïtavae Abasto pe, ', 'oiporuvae', ' peguarä.'],
    bajada: 'Revende ramo, peteï foto nde caja pegua ikavi ma. Reipïsï ramo, romombeu ndeve mbae oï, mbovi ha mbaeicha oï.',
    vendo: 'Aïvende mercado pe',
    vendoNota: 'Ejapo nde caja foto',
    recibir: 'Aipota aipïsï ïva',
    recibirNota: 'Comedor, criadero térä compost',
    gratis: 'Casera peguarä rei ha mbaeti oñeikuatia.',
  },

  recorrido: {
    titular: ['Caja opïtavae guive ', 'oipïsïvae', ' peve'],
    paradas: [
      { titulo: 'Peteï foto caja pegua', texto: 'Opa ramo, mbaeti reñeikuatia.' },
      { titulo: 'Romaë opaete ïva', texto: 'Moho avei, internet mbaeti.' },
      { titulo: 'Romombeu mavae peguarä ikavi', texto: 'Ha rehendu ñee pe.' },
      { titulo: 'Ou oeka', texto: 'Oipïsïvae, iaravo pe.' },
    ],
  },

  video: {
    titular: ['Emaë mbaeicha omba apo, ', 'peteï minuto', ' pe'],
    bajada: 'Caja foto guive lote oipotavae peve, mbaeti oñekïtï.',
    reproducir: 'Emaë video (mbaeti oï gueteri)',
    nota: 'kuape oïta demo video',
  },

  historias: {
    titular: ['Jae ete lote, ', 'mokoi', ' lado guive'],
    momentos: 'Ara reta',
    lista: [
      {
        nombre: 'Foto',
        casera: 'Romaë opaete ïva ha romombeu ndeve oguereko ramo moho.',
        recibe: 'Jokuae ramo, mbaeti mbaeve rejapo: romombeuta ndeve lote ou ramo.',
      },
      {
        nombre: 'Ñemombeu',
        casera: 'Romombeu ndeve mavae peguarä ikavi ha mbovi ome peteï peteï. Nde ere jee.',
        recibe: 'Reecha foto, kilo ha mbaeicha oï. Ere jee térä ere maera mbaeti ikavi ndeve.',
      },
      {
        nombre: 'Ñemboaty',
        casera: 'Reikuaa mavae ou ha mbovi aravo pe. Opaete ñeme oeja constancia.',
        recibe: 'Rembyaty eta puesto peteï viaje pe, ikavi ramo.',
      },
    ],
    siVendes: 'Revende ramo Abasto pe',
    siVendesNota: 'Opa ramo, peteï po ndive ha señal mbaeti.',
    siRecibes: 'Reipïsï ramo ïva',
    siRecibesNota: 'Banco de alimentos, comedor, criadero, lechería ha compost.',
    probarApp: 'Eñeaä app',
    quieroRecibir: 'Aipota aipïsï ïva',
    ejemplo: 'Pantalla, puesto, kilo ha convenio techaukarä, mbaeti romombeu ichupe.',
  },

  pantallas: {
    barra: { foto: 'Ejapo foto', lotes: 'Che lote', convenios: 'Convenio' },
    etapas: { verde: 'Aki', punto: 'Iaju', madura: 'Iaju ete' },
    moho: 'Moho',
    puesto: (n) => `Puesto ${n}`,
    mandarinas: 'Mandarina',
    descCasera1: 'Casera pantalla: icaja mandarina, ïva oñemboaty mbaeicha oï rupi, ha 2 oguereko moho.',
    descRecibe1: 'Oipïsïvae pantalla: mbaeti oï gueteri lote iconvenio peguarä.',
    tuCaja: 'Nde caja opïtavae.',
    avisoMoho: '2 ïva oguereko moho. Enose caja guive ha ejapo jevi foto: jokorai opïtavae ikatu oo ava reta pe térä mïmba reta pe.',
    resumenCaja: '1 caja · 18 kg · Ojeko mbovi ara',
    lotesParaTi: 'Lote ndeve.',
    fraseConvenio: 'Ere jee ikavivae ndeve. Ambuevae oo ambue convenio pe.',
    sinOfertas: 'Mbaeti oï lote ndeve kuae ramo. Romombeuta ndeve.',
    descCasera2: 'Casera pantalla: romombeu banco de alimentos, ha mbaeti ombovairamo, comedor térä criadero, mbovi ome peteï peteï ndive.',
    descRecibe2: 'Oipïsïvae pantalla: peteï lote 18 kg mandarina puesto 112 pegua, ere vaerä jee térä mbaeti.',
    otraFoto: 'Ambue foto · 28 mandarina, moho mbaeti',
    aQuien: '¿Mavae peguarä ikavi?',
    recomendado: 'Kuae ikaviete · Ava reta',
    banco: 'Banco de alimentos',
    sinPago: 'mbaeti ome',
    siNoResponde: 'Mbaeti ombovairamo, oo',
    comedor: 'Comedor popular · Ava reta',
    criadero: 'Criadero de cerdos · Mïmba reta',
    tePaga: 'ome ndeve Bs 5',
    confirmar: 'Jee, emombeu',
    ofrecido: 'Romee ma',
    respondeEn: 'ombovai 14:20 pe',
    kilosCaja: '18 kg · 1 caja',
    aspecto: 'Romaë año ïva ape: emaë ïva reme mbove ava reta pe.',
    noMeSirve: 'Mbaeti aipota',
    aceptar: 'Jee, aipota',
    descCasera3: 'Casera pantalla: banco de alimentos oipota ilote ha ou oeka 16:00 guive 18:00 peve.',
    descRecibe3: 'Oipïsïvae pantalla: irundi puesto oeka vaerä, 63 kg, ikavi ma oo.',
    tusLotes: 'Nde lote kuae ara.',
    aceptado: 'Oipota',
    mandarinasKilos: 'Mandarina · 18 kg',
    destino: '→ Banco de alimentos · Ava reta',
    recoge: 'Ou oeka 16:00–18:00',
    paraRecoger: 'Reeka vaerä kuae ara',
    valeViaje: 'Ikavi ma reo · 63 kg',
    cupo: 'Ou oeka 16:00–18:00 · Kuae ara peguarä: 63 / 300 kg',
  },

  aDondeVa: {
    titular: ['Kiape oo ïva, ha kiape ', 'arakaeve', ''],
    bajada: 'Roguejy peteï escalón año yvategua mbaeti ikatu oipïsï ramo.',
    recibe: 'Oipïsï',
    nunca: 'Arakaeve',
    verReglas: 'Emaë regla reta',
    escalones: [
      {
        nombre: 'Ava reta',
        quienes: 'Banco de alimentos ha comedor · mbaeti ome',
        recibe: 'Aki, iaju térä iaju ete, moho mbaeti.',
        nunca: 'Pasada ni moho ndive.',
        reglas: [
          'Golpe ndive, 20 % lote pegua peve (oñemoneï vaerä gueteri).',
          'Romaë año ïva ape: emaë ïva reme mbove ava reta pe.',
          'Oñeme acta convenio pegua ndive.',
        ],
        cascada: '',
      },
      {
        nombre: 'Mïmba reta',
        quienes: 'Criadero ha lechería · ome peteï repi opaete kilo',
        recibe: 'Mbaeti oovae ava reta pe, moho mbaeti.',
        nunca: 'Tomate aki. Kuchi pe, tembiu opïtavae soo ndive.',
        reglas: [
          'Tomate aki, tomatina ha solanina rupi.',
          'Kuchi pe, ïva año, oñemboyke puesto pe.',
          'Cítrico michimi año ha semilla ïre.',
          'Vaca pe, oñekïtï, michimi michimi, kapii ndive ha arakaeve opaete ramo.',
        ],
        cascada: '¿mbaeti ikatu oo ava reta pe, térä mavave mbaeti oipïsï? oguejy peteï escalón',
      },
      {
        nombre: 'Compost',
        quienes: 'Lombricultura del mercado ha planta municipal · mbaeti ome',
        recibe: 'Oguerekovae moho térä ine ma, ha mavave mbaeti oipïsïvae.',
        nunca: 'Cítrico lombricultura pe, bolsa ni etiqueta.',
        reglas: [
          'Oo oñemboyere mbae ipiruvae ndive.',
          'Ore propuesta pe, planta municipal (7 t peve opaete ara, Swisscontact ere) omboty tape: mbaeti lote opïtavae mbaeti oo kiave.',
        ],
        cascada: '¿avei mbaeti? oo compost pe',
      },
    ],
    reglasEscritas: 'Kuae regla reta oñeikuatia ifuente ndive: IA mbaeti oiporavo. Oñemaë vaerä gueteri veterinario ha SENASAG ndive.',
  },

  preguntas: {
    titular: ['Mbae ', 'oporandu', ' eta jave'],
    casera: {
      titulo: 'Revende ramo',
      lista: [
        ['¿Ovale mbae?', 'Mbaeti. Ndeve rei ha mbaeti reñeikuatia: roporandu año nde puesto número, peteï vese. Mbaeicha oñemboguata gueteri peteï propuesta.'],
        ['¿Omba apo internet mbaeti?', 'Jee. Foto oñemaë nde teléfono pe. Señal oikotevë año romombeu vaerä oipïsïvae pe; mbaeti oï ramo, roñongatu lote ha romombeu señal ou jevi ramo.'],
        [
          '¿Ome chëve ïva rese?',
          'Kiape oo rupi. Criadero ha lechería ome peteï repi opaete kilo, convenio pe oñemoneïvae. Banco de alimentos, comedor ha compost mbaeti ome. Ere jee mbove, reecha mbovi ome peteï peteï.',
        ],
        ['¿Ha ojavi ramo peteï ïva rese?', 'Mbaeti roikuaa porä ramo, roporandu ndeve remaë vaerä. Remoïporä peteï poko térä nde ñee ndive. Romaë año ïva ape: mbaeti omyengovia norma sanitaria.'],
      ],
    },
    recibe: {
      titulo: 'Reipïsï ramo',
      lista: [
        ['¿Mbaeicha aike?', 'Reñeikuatia nde correo ndive página païpe. Peteï demo: mbaeti oï gueteri convenio ofirmavae ha correo mbaeti oñeñongatu.'],
        [
          '¿Mbaeicha aikuaa mbaeicha ou ïva?',
          'Opaete lote ou ifoto, ikilo ha mbovi ïva aki, iaju, iaju ete térä pasada ndive. Romaë año ïva ape: emaë ïva reme mbove ava reta pe.',
        ],
        ['¿Aa vaerä peteï caja año rese?', 'Mbaeti. Opaete convenio oguereko peteï kilo michivete opaete viaje: reecha mbovi oñemboaty puesto reta pe ha reo ikavi ramo viaje.'],
        ['¿Ha peteï lote mbaeti ikavi ramo chëve?', 'Repoko «Mbaeti aipota» ha ere maera. Lote oo ambue pe, ha opaete mbovai ndive roikuaa mbae ikavi ndeve.'],
        ['¿Mavae oiporavo mbae ikatu ou mïmba?', 'Regla oñeikuatiavae, ifuente ndive, mbaeti IA. Romaëta veterinario ha SENASAG ndive.'],
      ],
    },
  },

  cierre: {
    titular: ['Caja opïtavae kuae ara oguereko ma ', 'kiape oo', '.'],
    siVendes: 'Revende ramo',
    siVendesTexto: 'Ejapo nde caja foto opa ramo. Romombeu ndeve mavae peguarä ikavi.',
    probarApp: 'Eñeaä app',
    siRecibes: 'Reipïsï ramo',
    siRecibesTexto: 'Eike Google ndive ha eiporavo nde convenio. Rembovai lote reta ha reecha mapa pe kiape puesto reo.',
    entrasteComo: 'Reike',
    verMisOfertas: 'Emaë che lote',
    abriendoGoogle: 'Oipeä Google…',
    entrarGoogle: 'Eike Google ndive',
    verOfertas: 'Emaë lote reta',
    errorGoogle: 'Mbaeti ikatu roipeä Google. Emaë señal ha eñeaä jevi.',
    ejemplo: 'Convenio techaukarä, mbaeti romombeu ichupe.',
  },

  entrar: {
    volver: 'Ejeyi',
    titular: ['¿Mbaeicha ', 'reike', '?'],
    bajada: 'Eiporavo nde lado Abasto pe ha rogueraa ndeve jokuape.',
    casera: 'Eike casera rami',
    caseraTexto: 'Revende mercado pe ha opïta ndeve ïva. Cuenta mbaeti: nde puesto número año.',
    sinCuenta: 'Eike cuenta mbaeti',
    convenio: 'Eike convenio rami',
    convenioTexto: 'Comedor, criadero térä compost. Reipïsï lote reta ha reecha mapa pe kiape puesto reo.',
  },

  pie: {
    ejemplo: 'Pantalla, puesto, kilo ha convenio techaukarä, mbaeti romombeu ichupe.',
    dibujos: 'Ore dibujo ha',
    iconos: '(CC0) ha ícono',
    fin: '(MIT) pegua.',
  },
};
