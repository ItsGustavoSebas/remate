import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { CausaDescarte, Defecto, Destino, Etapa, EstadoLote, MotivoRechazo, Producto, VidaUtil } from './tipos';
import { PRODUCTOS } from './tipos';
import type { RasgoAptitud } from './destino/aptitud';
import { NOMBRE_PRODUCTO } from './reglas';
import type { Advertencia, Motivo } from './destino/seguridad';
import type { NombreRasgo } from './destino/ordenador';

export type Idioma = 'es' | 'en';

const es = {
  app: 'Rescate del Abasto',
  lema: 'Cada caja que sobra, a quien le sirve.',
  puesto: 'Puesto',
  elegirPuesto: '¿Cuál es tu puesto?',
  elegirPuestoFrase: 'Lo pedimos una sola vez. No hace falta registrarse.',
  guardar: 'Guardar',
  tomarFoto: 'Tomar foto',
  elegirFoto: 'Elegir una foto',
  fotoEjemplo: 'Probar con una foto de ejemplo',
  tituloCamara: 'Tu caja que sobró.',
  fraseCamara: 'Centra la caja en el marco y toma la foto.',
  sinCamara: 'No pudimos abrir la cámara. Elige una foto de la galería.',
  analizando: 'Revisando la caja…',
  oscura: 'Hay poca luz. Acércate a la entrada del puesto y toma la foto de nuevo.',
  movida: 'La foto salió movida. Apoya los codos y toma la foto de nuevo.',
  quemada: 'Hay demasiado sol sobre la caja. Haz sombra con la mano e inténtalo de nuevo.',
  sinFrutas: 'No encontramos frutas en la foto. Centra la caja e inténtalo de nuevo.',
  frutas: (n: number) => (n === 1 ? '1 fruta' : `${n} frutas`),
  cajas: (n: number) => (n === 1 ? '1 caja' : `${n} cajas`),
  revisar: (n: number) => (n === 1 ? '1 fruta para revisar' : `${n} frutas para revisar`),
  tocaRevisar: 'Toca cada fruta marcada para decir cómo está.',
  vida: 'Vida útil',
  kilos: 'Kilos',
  destino: '¿A quién le sirve?',
  recomendado: 'Recomendado',
  otras: 'Si no responde, pasa a',
  noPuede: 'No puede ir',
  motivos: {
    moho: 'tiene moho',
    podredumbre: 'tiene podredumbre',
    revisar: 'hay unidades en duda: revísalas primero',
    verdeo: 'papa verde o brotada (solanina)',
    plaga: 'tiene bichos o larvas',
    cebolla: 'la cebolla daña a los animales',
    pasada: 'hay fruta pasada',
    dano: 'mucha fruta golpeada',
    verde: 'tomate verde, dañino para animales',
    producto: 'no recibe este producto',
    lleno: 'ya llenó su cupo de hoy',
  } satisfies Record<Motivo, string>,
  descartado: 'casi nunca acepta lotes así: no se le ofrece',
  pago: (bs: number) => (bs > 0 ? `te paga Bs ${bs}` : 'sin pago'),
  acepta: (p: number) => `acepta ${p} %`,
  aprendio: (n: number) => (n ? `según ${n === 1 ? '1 respuesta' : `${n} respuestas`}` : 'sin respuestas todavía'),
  razon: (r: NombreRasgo, signo: 1 | -1, producto: (p: Producto) => string) => {
    if (PRODUCTOS.includes(r as Producto)) return signo > 0 ? `suele aceptar ${producto(r as Producto)}` : `suele rechazar ${producto(r as Producto)}`;
    const textos: Partial<Record<NombreRasgo, [string, string]>> = {
      verde: ['prefiere fruta verde', 'rechaza fruta verde'],
      punto: ['prefiere fruta en punto', 'rechaza fruta en punto'],
      madura: ['acepta fruta madura', 'rechaza fruta madura'],
      pasada: ['acepta fruta pasada', 'rechaza fruta pasada'],
      dano: ['acepta fruta golpeada', 'rechaza fruta golpeada'],
      afectado: ['acepta fruta con manchas', 'rechaza fruta con manchas'],
      kilos: ['prefiere lotes grandes', 'prefiere lotes chicos'],
      hora: ['acepta más a última hora', 'prefiere temprano'],
    };
    return textos[r]?.[signo > 0 ? 0 : 1] ?? '';
  },
  porQue: 'Por qué este orden',
  explicacion:
    'Primero las personas, después los animales y al final el compost. Dentro de eso, va primero quien más probablemente acepte un lote así: lo aprende de cada sí, no o silencio.',
  pasadaAviso: (n: number) => `${n === 1 ? '1 fruta está pasada' : `${n} frutas están pasadas`}. Si las separas y tomas otra foto, lo demás puede donarse.`,
  confirmar: 'Confirmar y avisar',
  otraFoto: 'Otra foto',
  avisado: 'Avisamos a',
  siNoResponde: (tiempo: string, siguiente: string) => `Si no responde en ${tiempo}, pasa a ${siguiente}.`,
  misLotes: 'Mis lotes',
  tituloLotes: 'Tus lotes de hoy.',
  fraseLotes: 'A quién se ofreció cada uno y en qué quedó.',
  sinLotes: 'Todavía no mandaste nada hoy.',
  estados: { ofrecido: 'Ofrecido', aceptado: 'Aceptado', entregado: 'Recogido', 'sin-destino': 'Sin destino', descartado: 'Al relleno' } satisfies Record<EstadoLote, string>,
  esperando: 'Esperando a',
  respondeEn: 'responde en',
  recogeEn: 'Recoge',
  rechazos: (n: number) => (n === 1 ? '1 convenio dijo que no' : `${n} convenios dijeron que no`),
  entregar: 'Entregar con foto',
  coincide: 'Es el mismo lote. Recogido.',
  noCoincide: 'No parece el mismo lote. Revísalo antes de entregar.',
  entregarIgual: 'Entregar igual',
  constancia: 'Constancia',
  convenios: 'Convenios',
  tituloConvenio: 'Lotes para ti.',
  fraseConvenio: 'Acepta lo que te sirve. Lo que no, pasa al siguiente convenio.',
  verComo: 'Ver como',
  ejemplo: 'de ejemplo, sin contacto',
  aceptar: 'Aceptar',
  rechazar: 'No me sirve',
  motivoRechazo: '¿Por qué no te sirve?',
  motivosRechazo: { poco: 'Es muy poco', producto: 'No ese producto', estado: 'No en ese estado', lleno: 'No tengo espacio', otro: 'Otro motivo' } satisfies Record<MotivoRechazo, string>,
  sinOfertas: 'No hay lotes para ti ahora. Te avisamos cuando llegue uno.',
  listaRecojo: 'Para recoger hoy',
  juntados: (kg: number, min: number) => `${kg} kg juntados · desde ${min} kg vale el viaje`,
  valeViaje: 'Ya vale el viaje',
  cupo: 'Cupo de hoy',
  advertencias: {
    'revisar-personas': 'La app revisa solo por el aspecto: mira la fruta antes de repartirla.',
    'acta-donacion': 'En Bolivia no encontramos una ley de donación de alimentos: la entrega va con acta del convenio.',
    'bovinos-azucar': 'Vacas: como suplemento con forraje, de a poco y nunca a libre acceso (acidosis).',
    'bovinos-citricos': 'Vacas: los cítricos, cortados; enteros se atoran.',
    'cerdos-vegetal': 'Cerdos: solo residuo vegetal, separado en el puesto. Nada de restos de comida con carne.',
    'citricos-poco': 'Cítricos en poca cantidad y sin semillas.',
    'compost-plastico': 'Sin bolsas ni etiquetas. Mezclar con material seco.',
    'cerdos-papa': 'Papa: mejor cocida y en trozos; cruda se digiere peor. Nunca verde ni brotada.',
  } satisfies Record<Advertencia, string>,
  tituloEscenario: 'El rescate de hoy.',
  escaneaConvenio: 'Escanea y responde como un convenio',
  desviados: 'kg que no van al relleno',
  paraCaseras: 'para las caseras',
  loAprendido: 'Lo que aprendió',
  aceptaDe: (si: number, n: number) => (n ? `aceptó ${si} de ${n}` : 'sin respuestas'),
  sinLotesHoy: 'Todavía no hay lotes hoy.',
  sinConexion: 'Sin conexión: guardamos todo en el teléfono y avisamos cuando vuelva la señal.',
  hablar: 'Hablar',
  escuchando: 'Te escucho…',
  comparacion: 'Regla de color',
  red: 'Nuestra red',
  visibles: 'a la vista',
  idioma: 'EN',
  idiomaLargo: 'Cambiar a inglés',
  etapa: { verde: 'Verde', punto: 'En punto', madura: 'Madura', pasada: 'Pasada' } satisfies Record<Etapa, string>,
  defecto: { moho: 'Moho', podredumbre: 'Podredumbre', golpe: 'Golpe', herida: 'Herida', plaga: 'Bichos', verdeo: 'Verdeo', brote: 'Brotes' } satisfies Record<Defecto, string>,
  destinos: { personas: 'Personas', animales: 'Animales', compost: 'Compost', descarte: 'Relleno' } satisfies Record<Destino, string>,
  defectos: 'Defectos',
  afectado: (p: number) => `${p} % de la superficie con manchas`,
  dudaAviso: (n: number) =>
    `La IA no está segura de ${n === 1 ? '1 unidad' : `${n} unidades`} (moho, podredumbre o verdeo). Tócalas y dime si lo tienen: hasta entonces no van a personas ni a animales.`,
  peligroAviso: (n: number, d: string) =>
    `${n === 1 ? '1 unidad tiene' : `${n} unidades tienen`} ${d}. ${n === 1 ? 'Sácala' : 'Sácalas'} de la caja y toma otra foto: así lo demás puede ir a personas o a animales.`,
  noSirve: 'No sirve ni para compost',
  causaDescarte: '¿Por qué va al relleno?',
  causas: { quimico: 'Tiene químicos o aceite', 'no-organico': 'Está mezclada con plástico o vidrio', otro: 'Otro motivo' } satisfies Record<CausaDescarte, string>,
  avisoDescarte: 'La cámara no ve químicos: esto lo decides tú. El lote no se ofrece a ningún convenio.',
  descartadoListo: 'Anotado: va al relleno.',
  aptitudTitulo: 'Lo que dice el modelo',
  aptitudFrase: (n: number) => `Aprendido de ${n} cajas etiquetadas por personas con experiencia. Las reglas de seguridad mandan sobre el modelo.`,
  aptitudSugiereDescarte: 'El modelo cree que esto no sirve ni para compost. Si tiene químicos o basura, márcalo abajo.',
  rasgoAptitud: (r: RasgoAptitud, signo: 1 | -1, valor: number) => {
    const pct = Math.round(valor * 100);
    const nombres: Partial<Record<RasgoAptitud, string>> = {
      verde: 'verde', punto: 'en punto', madura: 'madura', pasada: 'pasada', moho: 'con moho', podredumbre: 'con podredumbre', golpe: 'con golpes',
      herida: 'con heridas', plaga: 'con bichos', verdeo: 'verdeada', brote: 'brotada', afectado: 'de superficie manchada', dano: 'dañada',
    };
    const n = nombres[r];
    if (!n) return '';
    return `${pct} % ${n} ${signo > 0 ? '↑' : '↓'}`;
  },
  vidas: { dias: 'Aguanta unos días', hoy: 'Para hoy', 'no-personas': 'Ya no es para personas' } satisfies Record<VidaUtil, string>,
  producto: (p: Producto, n = 2) => (n === 1 ? NOMBRE_PRODUCTO[p].uno : NOMBRE_PRODUCTO[p].varios),
  leerAnalisis: (conteo: number, p: string, vida: string, convenio: string, pago: string) =>
    `Encontramos ${conteo} ${p}. ${vida}. Te recomendamos ${convenio}, ${pago}. Di confirmar o elige otro.`,
  leerAvisado: (convenio: string) => `Listo. Avisamos a ${convenio}.`,
};

type Textos = typeof es;

const en: Textos = {
  ...es,
  app: 'Rescate del Abasto',
  lema: 'Every leftover box, to whoever can use it.',
  puesto: 'Stall',
  elegirPuesto: 'What is your stall number?',
  elegirPuestoFrase: 'We ask only once. No sign-up needed.',
  guardar: 'Save',
  tomarFoto: 'Take photo',
  elegirFoto: 'Choose a photo',
  fotoEjemplo: 'Try a sample photo',
  tituloCamara: 'Your leftover box.',
  fraseCamara: 'Center the box in the frame and take the photo.',
  sinCamara: 'We could not open the camera. Pick a photo from the gallery.',
  analizando: 'Checking the box…',
  oscura: 'Too dark. Move closer to the stall entrance and try again.',
  movida: 'The photo is blurry. Steady your arms and try again.',
  quemada: 'Too much sun on the box. Shade it with your hand and try again.',
  sinFrutas: 'We found no fruit in the photo. Center the box and try again.',
  frutas: (n) => (n === 1 ? '1 fruit' : `${n} fruits`),
  cajas: (n) => (n === 1 ? '1 box' : `${n} boxes`),
  revisar: (n) => (n === 1 ? '1 fruit to check' : `${n} fruits to check`),
  tocaRevisar: 'Tap each marked fruit to say how it is.',
  vida: 'Shelf life',
  kilos: 'Kilos',
  destino: 'Who can use it?',
  recomendado: 'Recommended',
  otras: 'If there is no answer, it goes to',
  noPuede: 'Cannot go',
  motivos: {
    moho: 'it has mold',
    podredumbre: 'it has rot',
    revisar: 'some items are uncertain: check them first',
    verdeo: 'green or sprouted potato (solanine)',
    plaga: 'it has bugs or larvae',
    cebolla: 'onion harms animals',
    pasada: 'some fruit is overripe',
    dano: 'too much bruised fruit',
    verde: 'green tomato, harmful to animals',
    producto: 'does not take this product',
    lleno: 'already full for today',
  },
  descartado: 'almost never accepts lots like this: skipped',
  pago: (bs) => (bs > 0 ? `pays you Bs ${bs}` : 'no payment'),
  acepta: (p) => `accepts ${p} %`,
  aprendio: (n) => (n ? `based on ${n === 1 ? '1 answer' : `${n} answers`}` : 'no answers yet'),
  razon: (r, signo, producto) => {
    if (PRODUCTOS.includes(r as Producto)) return signo > 0 ? `usually takes ${producto(r as Producto)}` : `usually turns down ${producto(r as Producto)}`;
    const textos: Partial<Record<NombreRasgo, [string, string]>> = {
      verde: ['prefers unripe fruit', 'turns down unripe fruit'],
      punto: ['prefers ripe fruit', 'turns down ripe fruit'],
      madura: ['takes very ripe fruit', 'turns down very ripe fruit'],
      pasada: ['takes overripe fruit', 'turns down overripe fruit'],
      dano: ['takes bruised fruit', 'turns down bruised fruit'],
      afectado: ['takes spotted fruit', 'turns down spotted fruit'],
      kilos: ['prefers large lots', 'prefers small lots'],
      hora: ['takes more late in the day', 'prefers early'],
    };
    return textos[r]?.[signo > 0 ? 0 : 1] ?? '';
  },
  porQue: 'Why this order',
  explicacion:
    'People first, then animals, compost last. Within that, whoever is most likely to accept a lot like this goes first: it learns from every yes, no or silence.',
  pasadaAviso: (n) => `${n === 1 ? '1 fruit is' : `${n} fruits are`} overripe. Set them apart and retake the photo, so the rest can be donated.`,
  confirmar: 'Confirm and notify',
  otraFoto: 'New photo',
  avisado: 'We notified',
  siNoResponde: (tiempo, siguiente) => `If there is no answer in ${tiempo}, it goes to ${siguiente}.`,
  misLotes: 'My lots',
  tituloLotes: 'Your lots today.',
  fraseLotes: 'Who each one was offered to and how it went.',
  sinLotes: 'Nothing sent today yet.',
  estados: { ofrecido: 'Offered', aceptado: 'Accepted', entregado: 'Picked up', 'sin-destino': 'No destination', descartado: 'To landfill' },
  esperando: 'Waiting for',
  respondeEn: 'answers in',
  recogeEn: 'Pick-up',
  rechazos: (n) => (n === 1 ? '1 partner said no' : `${n} partners said no`),
  entregar: 'Hand over with photo',
  coincide: 'Same lot. Picked up.',
  noCoincide: 'This does not look like the same lot. Check it before handing over.',
  entregarIgual: 'Hand over anyway',
  constancia: 'Receipt',
  convenios: 'Partners',
  tituloConvenio: 'Lots for you.',
  fraseConvenio: 'Accept what you can use. The rest goes to the next partner.',
  verComo: 'View as',
  ejemplo: 'sample, not contacted',
  aceptar: 'Accept',
  rechazar: 'Not for me',
  motivoRechazo: 'Why not?',
  motivosRechazo: { poco: 'Too little', producto: 'Not that product', estado: 'Not in that state', lleno: 'No room', otro: 'Other reason' },
  sinOfertas: 'No lots for you right now. We will let you know.',
  listaRecojo: 'To pick up today',
  juntados: (kg, min) => `${kg} kg gathered · the trip pays off from ${min} kg`,
  valeViaje: 'The trip pays off',
  cupo: "Today's capacity",
  advertencias: {
    'revisar-personas': 'The app judges by appearance only: check the fruit before handing it out.',
    'acta-donacion': 'We found no food donation law in Bolivia: each delivery goes with a signed record.',
    'bovinos-azucar': 'Cattle: as a supplement with forage, little by little, never free access (acidosis).',
    'bovinos-citricos': 'Cattle: cut citrus; whole fruit can choke them.',
    'cerdos-vegetal': 'Pigs: plant waste only, separated at the stall. No food scraps with meat.',
    'citricos-poco': 'Citrus in small amounts, without seeds.',
    'compost-plastico': 'No bags or stickers. Mix with dry material.',
    'cerdos-papa': 'Potato: best cooked and cut; raw is poorly digested. Never green or sprouted.',
  },
  tituloEscenario: "Today's rescue.",
  escaneaConvenio: 'Scan and answer as a partner',
  desviados: 'kg kept out of the landfill',
  paraCaseras: 'for the vendors',
  loAprendido: 'What it learned',
  aceptaDe: (si, n) => (n ? `accepted ${si} of ${n}` : 'no answers'),
  sinLotesHoy: 'No lots yet today.',
  sinConexion: 'Offline: everything is saved on the phone and sent when signal returns.',
  hablar: 'Speak',
  escuchando: 'Listening…',
  comparacion: 'Color rule',
  red: 'Our network',
  visibles: 'in sight',
  idioma: 'ES',
  idiomaLargo: 'Switch to Spanish',
  etapa: { verde: 'Unripe', punto: 'Ripe', madura: 'Very ripe', pasada: 'Overripe' },
  defecto: { moho: 'Mold', podredumbre: 'Rot', golpe: 'Bruise', herida: 'Cut', plaga: 'Bugs', verdeo: 'Greening', brote: 'Sprouts' },
  destinos: { personas: 'People', animales: 'Animals', compost: 'Compost', descarte: 'Landfill' },
  defectos: 'Defects',
  afectado: (p) => `${p} % of the surface spotted`,
  dudaAviso: (n) =>
    `The AI is not sure about ${n === 1 ? '1 item' : `${n} items`} (mold, rot or greening). Tap them and tell us: until then they won't go to people or animals.`,
  peligroAviso: (n, d) => `${n === 1 ? '1 item has' : `${n} items have`} ${d}. Take ${n === 1 ? 'it' : 'them'} out and retake the photo, so the rest can go to people or animals.`,
  noSirve: 'Not even for compost',
  causaDescarte: 'Why does it go to the landfill?',
  causas: { quimico: 'It has chemicals or oil', 'no-organico': 'Mixed with plastic or glass', otro: 'Other reason' },
  avisoDescarte: 'The camera cannot see chemicals: you decide this. The lot is not offered to any partner.',
  descartadoListo: 'Noted: it goes to the landfill.',
  aptitudTitulo: 'What the model says',
  aptitudFrase: (n) => `Learned from ${n} boxes labeled by experienced people. Safety rules override the model.`,
  aptitudSugiereDescarte: 'The model thinks this is not even good for compost. If it has chemicals or trash, mark it below.',
  rasgoAptitud: (r, signo, valor) => {
    const pct = Math.round(valor * 100);
    const nombres: Partial<Record<RasgoAptitud, string>> = {
      verde: 'unripe', punto: 'ripe', madura: 'very ripe', pasada: 'overripe', moho: 'moldy', podredumbre: 'rotten', golpe: 'bruised',
      herida: 'cut', plaga: 'with bugs', verdeo: 'greened', brote: 'sprouted', afectado: 'spotted surface', dano: 'damaged',
    };
    const n = nombres[r];
    if (!n) return '';
    return `${pct} % ${n} ${signo > 0 ? '↑' : '↓'}`;
  },
  vidas: { dias: 'Lasts a few days', hoy: 'Use today', 'no-personas': 'Not for people anymore' },
  producto: (p, n = 2) => (n === 1 ? NOMBRE_PRODUCTO[p].en.replace(/e?s$/, '') : NOMBRE_PRODUCTO[p].en),
  leerAnalisis: (conteo, p, vida, convenio, pago) => `We found ${conteo} ${p}. ${vida}. We recommend ${convenio}, ${pago}. Say confirm or pick another.`,
  leerAvisado: (convenio) => `Done. We notified ${convenio}.`,
};

const TEXTOS: Record<Idioma, Textos> = { es, en };

const Ctx = createContext<{ t: Textos; idioma: Idioma; cambiar: () => void }>({ t: es, idioma: 'es', cambiar: () => {} });

export function ProveedorIdioma({ children }: { children: ReactNode }) {
  const [idioma, setIdioma] = useState<Idioma>(() => (localStorage.getItem('idioma') as Idioma) || 'es');
  useEffect(() => {
    localStorage.setItem('idioma', idioma);
    document.documentElement.lang = idioma;
  }, [idioma]);
  return (
    <Ctx.Provider value={{ t: TEXTOS[idioma], idioma, cambiar: () => setIdioma((i) => (i === 'es' ? 'en' : 'es')) }}>
      {children}
    </Ctx.Provider>
  );
}

export const useIdioma = () => useContext(Ctx);
