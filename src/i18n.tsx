import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Destino, Etapa, Producto, VidaUtil } from './tipos';
import { NOMBRE_PRODUCTO } from './reglas';

export type Idioma = 'es' | 'en';

const es = {
  app: 'Remate del Abasto',
  lema: 'Lo que sobra hoy, vendido antes del cierre.',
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
  destino: 'Destino',
  precio: 'Precio',
  kilos: 'Kilos',
  confirmar: 'Confirmar y publicar',
  otraFoto: 'Otra foto',
  publicado: 'Publicado',
  misLotes: 'Mis lotes',
  tituloLotes: 'Tus lotes de hoy.',
  fraseLotes: 'Lo que publicaste y en qué quedó.',
  sinLotes: 'Todavía no publicaste nada hoy.',
  pizarra: 'Pizarra',
  tituloPizarra: 'El remate de hoy.',
  frasePizarra: 'El precio baja solo hasta el cierre. Reserva y recoge en el puesto.',
  sinPizarra: 'No hay lotes en remate por ahora.',
  reservar: 'Reservar',
  reservado: 'Reservado',
  entregado: 'Entregado',
  aCompost: 'A compost',
  ofrecido: 'Ofrecido al convenio',
  enPizarra: 'En la pizarra',
  aceptar: 'Aceptar el lote',
  convenio: 'Convenio',
  cierreEn: 'Cierra en',
  bajaEn: 'Baja en',
  precioMinimo: 'Precio mínimo',
  nombreNegocio: 'Nombre de tu negocio',
  nombreNegocioFrase: 'Lo ve solo la casera del puesto.',
  rescatados: 'kg rescatados',
  paraCaseras: 'para las caseras',
  escaneaReserva: 'Escanea y reserva un lote',
  sinConexion: 'Sin conexión: guardamos todo en el teléfono y lo publicamos cuando vuelva la señal.',
  entregar: 'Entregar con foto',
  fotoEntrega: 'Toma una foto del lote al entregarlo.',
  coincide: 'Es el mismo lote. Entregado.',
  noCoincide: 'No parece el mismo lote. Revísalo antes de entregar.',
  hablar: 'Hablar',
  escuchando: 'Te escucho…',
  comparacion: 'Regla de color',
  red: 'Nuestra red',
  verComo: 'Ver como',
  publico: 'Cualquier comprador',
  ejemplo: 'de ejemplo',
  idioma: 'English',
  etapa: { verde: 'Verde', punto: 'En punto', madura: 'Madura', pasada: 'Pasada' } satisfies Record<Etapa, string>,
  destinos: { mesa: 'Para mesa', jugo: 'Para jugo o cocina', animales: 'Para animales', compost: 'Para compost' } satisfies Record<Destino, string>,
  vidas: { hoy: 'Para hoy', manana: 'Aguanta a mañana', 'no-mesa': 'Ya no es para mesa' } satisfies Record<VidaUtil, string>,
  producto: (p: Producto, n = 2) => (n === 1 ? NOMBRE_PRODUCTO[p].uno : NOMBRE_PRODUCTO[p].varios),
  leerLote: (n: number, p: string, d: string, precio: number, puesto: string) =>
    `Listo. ${n === 1 ? '1 caja' : `${n} cajas`} de ${p}, ${d.toLowerCase()}, ${precio} bolivianos, puesto ${puesto}.`,
  leerAnalisis: (conteo: number, p: string, vida: string, d: string, precio: number) =>
    `Encontramos ${conteo} ${p}. ${vida}. Te sugerimos ${d.toLowerCase()}, a ${precio} bolivianos. Di confirmar o corrige el precio.`,
};

type Textos = typeof es;

const en: Textos = {
  ...es,
  app: 'Remate del Abasto',
  lema: 'What is left today, sold before closing time.',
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
  destino: 'Destination',
  precio: 'Price',
  kilos: 'Kilos',
  confirmar: 'Confirm and publish',
  otraFoto: 'New photo',
  publicado: 'Published',
  misLotes: 'My lots',
  tituloLotes: 'Your lots today.',
  fraseLotes: 'What you published and how it went.',
  sinLotes: 'Nothing published today yet.',
  pizarra: 'Board',
  tituloPizarra: "Today's sale.",
  frasePizarra: 'Prices drop on their own until closing. Reserve and pick up at the stall.',
  sinPizarra: 'No lots on sale right now.',
  reservar: 'Reserve',
  reservado: 'Reserved',
  entregado: 'Delivered',
  aCompost: 'To compost',
  ofrecido: 'Offered to partner',
  enPizarra: 'On the board',
  aceptar: 'Accept lot',
  convenio: 'Partner',
  cierreEn: 'Closes in',
  bajaEn: 'Drops in',
  precioMinimo: 'Lowest price',
  nombreNegocio: 'Your business name',
  nombreNegocioFrase: 'Only the stall owner sees it.',
  rescatados: 'kg rescued',
  paraCaseras: 'back to vendors',
  escaneaReserva: 'Scan and reserve a lot',
  sinConexion: 'Offline: everything is saved on the phone and published when signal returns.',
  entregar: 'Deliver with photo',
  fotoEntrega: 'Take a photo of the lot when handing it over.',
  coincide: 'Same lot. Delivered.',
  noCoincide: 'This does not look like the same lot. Check it before delivering.',
  hablar: 'Speak',
  escuchando: 'Listening…',
  comparacion: 'Color rule',
  red: 'Our network',
  verComo: 'View as',
  publico: 'Any buyer',
  ejemplo: 'sample',
  idioma: 'Español',
  etapa: { verde: 'Unripe', punto: 'Ripe', madura: 'Very ripe', pasada: 'Overripe' },
  destinos: { mesa: 'For the table', jugo: 'For juice or cooking', animales: 'For animal feed', compost: 'For compost' },
  vidas: { hoy: 'Sell today', manana: 'Lasts until tomorrow', 'no-mesa': 'Not for the table' },
  producto: (p, n = 2) => (n === 1 ? NOMBRE_PRODUCTO[p].en.replace(/e?s$/, '') : NOMBRE_PRODUCTO[p].en),
  leerLote: (n, p, d, precio, puesto) =>
    `Done. ${n === 1 ? '1 box' : `${n} boxes`} of ${p}, ${d.toLowerCase()}, ${precio} bolivianos, stall ${puesto}.`,
  leerAnalisis: (conteo, p, vida, d, precio) =>
    `We found ${conteo} ${p}. ${vida}. We suggest ${d.toLowerCase()}, at ${precio} bolivianos. Say confirm or change the price.`,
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
