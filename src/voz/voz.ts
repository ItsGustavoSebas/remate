/** Hablar y escuchar con lo que trae el navegador. Sin servidor. */
import type { Idioma } from '@/i18n';

/**
 * El idioma de la voz. Los navegadores casi nunca traen voz ni reconocimiento en quechua, aymara o
 * guaraní: si no hay una voz de esa lengua, el texto se lee con la voz en castellano (las tres se
 * escriben con un alfabeto cercano al del castellano) y se escucha en castellano.
 */
const LOCALE: Record<Idioma, string> = { es: 'es-BO', qu: 'qu', ay: 'ay', gn: 'gn', en: 'en-US' };
const CASTELLANO = ['es-BO', 'es-419', 'es-US', 'es-MX', 'es-AR', 'es'];
const PREFERIDAS: Record<Idioma, string[]> = { es: CASTELLANO, qu: ['qu', 'quz', 'quh'], ay: ['ay', 'ayr'], gn: ['gn', 'gug', 'grn'], en: ['en-US', 'en'] };

let silencio = localStorage.getItem('remate:voz') === 'no';
export const vozActiva = () => !silencio;
export function cambiarVoz(si: boolean) {
  silencio = !si;
  localStorage.setItem('remate:voz', si ? 'si' : 'no');
  if (!si) speechSynthesis?.cancel();
  // La cabecera muestra el ícono según esto: el asistente también puede cambiarlo.
  dispatchEvent(new Event('remate:voz'));
}

function buscarVoz(pref: string[]): SpeechSynthesisVoice | undefined {
  const voces = speechSynthesis.getVoices();
  for (const p of pref) {
    const v = voces.find((v) => v.lang.toLowerCase().startsWith(p.toLowerCase()));
    if (v) return v;
  }
}

/** La voz de esa lengua o, si no hay, la de castellano. */
function elegirVoz(idioma: Idioma): { voz?: SpeechSynthesisVoice; lang: string } {
  const propia = buscarVoz(PREFERIDAS[idioma]);
  if (propia || idioma === 'es' || idioma === 'en') return { voz: propia, lang: LOCALE[idioma] };
  return { voz: buscarVoz(CASTELLANO), lang: LOCALE.es };
}

export function hablar(texto: string, idioma: Idioma) {
  if (silencio || typeof speechSynthesis === 'undefined') return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texto);
  const { voz, lang } = elegirVoz(idioma);
  u.lang = lang;
  if (voz) u.voice = voz;
  u.rate = 1.02;
  speechSynthesis.speak(u);
}

type Reconocedor = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  processLocally?: boolean;
  start(): void;
  stop(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function crearReconocedor(): Reconocedor | null {
  const w = window as unknown as { SpeechRecognition?: new () => Reconocedor; webkitSpeechRecognition?: new () => Reconocedor };
  const C = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return C ? new C() : null;
}

export const puedeEscuchar = () => crearReconocedor() !== null;

/** Escucha una frase. Pide reconocimiento en el dispositivo cuando el navegador lo permite. */
export function escuchar(idioma: Idioma, alOir: (texto: string) => void, alTerminar: (error?: string) => void): () => void {
  const r = crearReconocedor();
  if (!r) {
    alTerminar('sin-soporte');
    return () => {};
  }
  // Sin reconocimiento en las lenguas originarias: se escucha en castellano, que en el mercado se mezcla con ellas.
  r.lang = idioma === 'en' ? LOCALE.en : LOCALE.es;
  r.interimResults = false;
  r.maxAlternatives = 1;
  r.continuous = false;
  try {
    r.processLocally = !navigator.onLine;
  } catch {
    /* no soportado */
  }
  let error: string | undefined;
  r.onresult = (e) => alOir(e.results[0][0].transcript);
  r.onerror = (e) => (error = e.error);
  r.onend = () => alTerminar(error);
  speechSynthesis?.cancel();
  r.start();
  return () => r.stop();
}
