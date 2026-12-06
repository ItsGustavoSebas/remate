/** The landing page in English. Same terms as the app (`src/idiomas/en.ts`): lot, partner, stall, seller. */
import type { TextosPortada } from './es';

export const en: TextosPortada = {
  cabecera: {
    inicio: 'Rescate del Abasto, home',
    principal: 'Main',
    enlaces: { demo: 'The demo', recorrido: 'How it works', aDondeVa: 'Where it goes', preguntas: 'Questions' },
    entrar: 'Sign in',
    misOfertas: 'My offers',
    probarApp: 'Try the app',
    abrirMenu: 'Open the menu',
    cerrarMenu: 'Close the menu',
  },

  entrada: {
    titular: ['The fruit left over at the Abasto, to whoever can ', 'use it', '.'],
    bajada: 'If you sell, a photo of your box is enough. If you receive, we tell you what there is, how much and in what state.',
    vendo: 'I sell at the market',
    vendoNota: 'Take a photo of your box',
    recibir: 'I want to receive fruit',
    recibirNota: 'Soup kitchen, farm or compost',
    gratis: 'Free for sellers, no sign-up.',
  },

  recorrido: {
    titular: ['From the leftover box to whoever ', 'receives it', ''],
    paradas: [
      { titulo: 'A photo of the box', texto: 'At closing time, no sign-up.' },
      { titulo: 'We see every fruit', texto: 'Mold included, offline.' },
      { titulo: 'We tell you who can use it', texto: 'And you hear it out loud.' },
      { titulo: 'They come to pick it up', texto: 'Whoever receives, on their schedule.' },
    ],
  },

  video: {
    titular: ['Watch it work, in ', 'one minute', ''],
    bajada: 'From the photo of the box to the accepted lot, no cuts.',
    reproducir: 'Play the video (not available yet)',
    nota: 'the demo video goes here',
  },

  historias: {
    titular: ['The same lot, seen from ', 'both sides', ''],
    momentos: 'Moments',
    lista: [
      {
        nombre: 'The photo',
        casera: 'We see every fruit and warn you if any has mold.',
        recibe: 'Nothing to do yet: we let you know when there is a lot.',
      },
      {
        nombre: 'The offer',
        casera: 'We tell you who can use it and what each one pays. You confirm.',
        recibe: 'You see the photo, the kilos and the state. You accept, or say why it is not for you.',
      },
      {
        nombre: 'The pick-up',
        casera: 'You know who is coming and when. Every hand-over leaves a record.',
        recibe: 'You combine several stalls in one trip, when it pays off.',
      },
    ],
    siVendes: 'If you sell at the Abasto',
    siVendesNota: 'At closing time, one-handed and with no signal.',
    siRecibes: 'If you receive fruit',
    siRecibesNota: 'Food banks, soup kitchens, pig farms, dairies and compost.',
    probarApp: 'Try the app',
    quieroRecibir: 'I want to receive fruit',
    ejemplo: 'Sample screens, stalls, kilos and partners, not contacted.',
  },

  pantallas: {
    barra: { foto: 'Take photo', lotes: 'My lots', convenios: 'Partners' },
    etapas: { verde: 'Unripe', punto: 'Ripe', madura: 'Very ripe' },
    moho: 'Mold',
    puesto: (n) => `Stall ${n}`,
    mandarinas: 'Tangerines',
    descCasera1: 'Seller screen: their box of tangerines, with the fruit counted by state and a warning that 2 have mold.',
    descRecibe1: 'Receiver screen: no lots for their partner yet.',
    tuCaja: 'Your leftover box.',
    avisoMoho: '2 items have mold. Take them out and retake the photo, so the rest can go to people or animals.',
    resumenCaja: '1 box · 18 kg · Lasts a few days',
    lotesParaTi: 'Lots for you.',
    fraseConvenio: 'Accept what you can use. The rest goes to the next partner.',
    sinOfertas: 'No lots for you right now. We will let you know.',
    descCasera2: 'Seller screen: we recommend the food bank and, if it does not answer, the soup kitchen or the pig farm, with what each one pays.',
    descRecibe2: 'Receiver screen: an 18 kg lot of tangerines from stall 112, to accept or decline.',
    otraFoto: 'New photo · 28 tangerines, no mold',
    aQuien: 'Who can use it?',
    recomendado: 'Recommended · People',
    banco: 'Banco de alimentos',
    sinPago: 'no payment',
    siNoResponde: 'If there is no answer, it goes to',
    comedor: 'Comedor popular · People',
    criadero: 'Criadero de cerdos · Animals',
    tePaga: 'pays you Bs 5',
    confirmar: 'Confirm and notify',
    ofrecido: 'Offered',
    respondeEn: 'answers in 14:20',
    kilosCaja: '18 kg · 1 box',
    aspecto: 'We judge by appearance only: check the fruit before handing it out.',
    noMeSirve: 'Not for me',
    aceptar: 'Accept',
    descCasera3: 'Seller screen: their lot was accepted by the food bank and gets picked up from 16:00 to 18:00.',
    descRecibe3: 'Receiver screen: the pick-up list for four stalls, 63 kg, and the trip already pays off.',
    tusLotes: 'Your lots today.',
    aceptado: 'Accepted',
    mandarinasKilos: 'Tangerines · 18 kg',
    destino: '→ Banco de alimentos · People',
    recoge: 'Pick-up 16:00–18:00',
    paraRecoger: 'To pick up today',
    valeViaje: 'The trip pays off · 63 kg',
    cupo: "Pick-up 16:00–18:00 · Today's capacity: 63 / 300 kg",
  },

  aDondeVa: {
    titular: ['Where the fruit goes, and where it ', 'never', ' goes'],
    bajada: 'We only go down a step when the one above cannot take it.',
    recibe: 'Takes',
    nunca: 'Never',
    verReglas: 'See the rules',
    escalones: [
      {
        nombre: 'People',
        quienes: 'Food banks and soup kitchens · do not pay',
        recibe: 'Unripe, ripe or very ripe, with no mold.',
        nunca: 'Overripe or moldy.',
        reglas: [
          'Bruised fruit, up to 20 % of the lot (figure to be confirmed).',
          'We judge by appearance only: check the fruit before handing it out.',
          'Every hand-over comes with the partner’s record.',
        ],
        cascada: '',
      },
      {
        nombre: 'Animals',
        quienes: 'Pig farms and dairies · pay a fixed price per kilo',
        recibe: 'What did not go to people, with no mold.',
        nunca: 'Unripe tomato. For pigs, food scraps with meat.',
        reglas: [
          'Unripe tomato, because of tomatine and solanine.',
          'Pigs only get plant waste, separated at the stall.',
          'Citrus in small amounts and without seeds.',
          'Cows get it cut up, little by little, with forage and never free access.',
        ],
        cascada: 'can’t go to people, or nobody takes it in time? one step down',
      },
      {
        nombre: 'Compost',
        quienes: 'The market’s worm farm and the municipal plant · do not pay',
        recibe: 'What has mold or is rotten, and what nobody else takes.',
        nunca: 'Citrus for the worm farm, bags or labels.',
        reglas: [
          'Mixed with dry material.',
          'In our proposal, the municipal plant (up to 7 t a day, according to Swisscontact) closes the route: no lot is left without a destination.',
        ],
        cascada: 'not there either? it goes to compost',
      },
    ],
    reglasEscritas: 'These rules are written down with their source: AI does not decide them. They still have to be reviewed with a vet and with SENASAG.',
  },

  preguntas: {
    titular: ['What people usually ', 'ask', ''],
    casera: {
      titulo: 'If you sell',
      lista: [
        ['Does it cost anything?', 'No. It is free for you and you do not need to sign up: we only ask for your stall number, once. How it pays for itself is still a proposal.'],
        ['Does it work offline?', 'Yes. The photo is checked on your phone. You only need signal to notify whoever receives; without it, we save the lot and notify them when it comes back.'],
        [
          'Do I get paid for the fruit?',
          'It depends on where it goes. Pig farms and dairies pay a fixed price per kilo, agreed in the partnership. Food banks, soup kitchens and compost do not pay. Before confirming, you see what each one pays.',
        ],
        ['What if it gets a fruit wrong?', 'When we are not sure, we ask you to check it. You fix it with a tap or with your voice. We judge by appearance only: it does not replace health regulations.'],
      ],
    },
    recibe: {
      titulo: 'If you receive',
      lista: [
        ['How do I join?', 'You sign up with your email at the bottom of the page. It is a demo: there are no signed partnerships yet and the email is not stored.'],
        [
          'How do I know what state the fruit is in?',
          'Every lot comes with its photo, the kilos and how many fruits are unripe, ripe, very ripe or overripe. We judge by appearance only: check the fruit before handing it out.',
        ],
        ['Do I have to go for a single box?', 'No. Each partner has a minimum of kilos per trip: you see how much has been gathered across stalls and go when the trip pays off.'],
        ['What if a lot is not for me?', 'You tap «Not for me» and say why. The lot goes to the next partner, and with every answer we learn what works for you.'],
        ['Who decides what an animal can eat?', 'Written rules, with their source, not AI. We are going to review them with a vet and with SENASAG.'],
      ],
    },
  },

  cierre: {
    titular: ['Today’s leftover box already has a ', 'destination', '.'],
    siVendes: 'If you sell',
    siVendesTexto: 'Take a photo of your box at closing time. We tell you who can use it.',
    probarApp: 'Try the app',
    siRecibes: 'If you receive',
    siRecibesTexto: 'Sign in with Google and choose your partner. You answer offers and see on the map which stall to go to.',
    entrasteComo: 'Signed in as',
    verMisOfertas: 'See my offers',
    abriendoGoogle: 'Opening Google…',
    entrarGoogle: 'Continue with Google',
    verOfertas: 'See the offers',
    errorGoogle: 'We could not open Google. Check your signal and try again.',
    ejemplo: 'Sample partners, not contacted.',
  },

  pie: {
    ejemplo: 'Sample screens, stalls, kilos and partners, not contacted.',
    dibujos: 'Drawings of our own and from',
    iconos: '(CC0), and icons from',
    fin: '(MIT).',
  },
};
