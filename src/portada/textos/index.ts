import { useIdioma, type Idioma } from '@/i18n';
import { es, type TextosPortada } from './es';
import { en } from './en';
import { qu } from './qu';
import { ay } from './ay';
import { gn } from './gn';

export type { TextosPortada };

const TEXTOS: Record<Idioma, TextosPortada> = { es, qu, ay, gn, en };

/** Los textos de la portada en el idioma elegido (el mismo que el de la app). */
export function usePortada() {
  return TEXTOS[useIdioma().idioma];
}
