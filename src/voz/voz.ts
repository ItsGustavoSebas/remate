/** Hablar y escuchar con lo que trae el navegador. Sin servidor. */
import type { Idioma } from '@/i18n';

const LOCALE: Record<Idioma, string> = { es: 'es-BO', en: 'en-US' };

let silencio = localStorage.getItem('remate:voz') === 'no';
export const vozActiva = () => !silencio;
export function cambiarVoz(si: boolean) {
  silencio = !si;
  localStorage.setItem('remate:voz', si ? 'si' : 'no');
  if (!si) speechSynthesis?.cancel();
}

function elegirVoz(idioma: Idioma): SpeechSynthesisVoice | undefined {
  const voces = speechSynthesis.getVoices();
  const pref = idioma === 'es' ? ['es-BO', 'es-419', 'es-US', 'es-MX', 'es-AR', 'es'] : ['en-US', 'en'];
  for (const p of pref) {
    const v = voces.find((v) => v.lang.toLowerCase().startsWith(p.toLowerCase()));
    if (v) return v;
  }
}

export function hablar(texto: string, idioma: Idioma) {
  if (silencio || typeof speechSynthesis === 'undefined') return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texto);
  u.lang = LOCALE[idioma];
  const v = elegirVoz(idioma);
  if (v) u.voice = v;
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
  r.lang = LOCALE[idioma];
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
