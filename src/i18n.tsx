import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { es, type Textos } from './idiomas/es';
import { en } from './idiomas/en';
import { qu } from './idiomas/qu';
import { ay } from './idiomas/ay';
import { gn } from './idiomas/gn';

export type { Textos };
export type Idioma = 'es' | 'qu' | 'ay' | 'gn' | 'en';

/**
 * Los idiomas, en el orden en que se eligen. Cada uno se nombra en su propia lengua.
 * Quechua, aymara y guaraní: traducción hecha con IA, por revisar con hablantes (`revisar`).
 */
export const IDIOMAS: { id: Idioma; nombre: string; nota?: string; corto: string; revisar?: boolean }[] = [
  { id: 'es', nombre: 'Castellano', corto: 'ES' },
  { id: 'qu', nombre: 'Runasimi', nota: 'Quechua', corto: 'QU', revisar: true },
  { id: 'ay', nombre: 'Aymar aru', nota: 'Aymara', corto: 'AY', revisar: true },
  { id: 'gn', nombre: 'Guaraní', nota: 'Guaraní', corto: 'GN', revisar: true },
  { id: 'en', nombre: 'English', nota: 'Inglés', corto: 'EN' },
];

const TEXTOS: Record<Idioma, Textos> = { es, qu, ay, gn, en };

/** Los textos de un idioma, aunque no sea el actual (el asistente confirma el cambio en la lengua nueva). */
export const textosDe = (i: Idioma) => TEXTOS[i];

/** Fechas y números: en inglés, los de Estados Unidos; en las lenguas de Bolivia, los de Bolivia. */
export const localeDe = (i: Idioma) => (i === 'en' ? 'en-US' : 'es-BO');

const Ctx = createContext<{ t: Textos; idioma: Idioma; elegir: (i: Idioma) => void }>({ t: es, idioma: 'es', elegir: () => {} });

function leerGuardado(): Idioma {
  const g = localStorage.getItem('idioma');
  return IDIOMAS.some((i) => i.id === g) ? (g as Idioma) : 'es';
}

export function ProveedorIdioma({ children }: { children: ReactNode }) {
  const [idioma, setIdioma] = useState<Idioma>(leerGuardado);
  useEffect(() => {
    localStorage.setItem('idioma', idioma);
    document.documentElement.lang = idioma;
  }, [idioma]);
  return <Ctx.Provider value={{ t: TEXTOS[idioma], idioma, elegir: setIdioma }}>{children}</Ctx.Provider>;
}

export const useIdioma = () => useContext(Ctx);
