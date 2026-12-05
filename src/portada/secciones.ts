/**
 * Los `id` de las secciones de la portada. La app los usa para saber que un `#video`
 * o un `#preguntas` en la dirección es la portada y no una pantalla de trabajo.
 * Se cambian junto con `ENLACES` de `Cabecera.tsx` y las secciones de `Portada.tsx`.
 */
export const SECCIONES_DE_LA_PORTADA = ['video', 'como-funciona', 'historias', 'a-donde-va', 'preguntas', 'empezar'] as const;

/** La portada es la vista inicial: sin nada en la dirección, o con una de sus secciones. */
export function esLaPortada(hash: string) {
  const id = hash.replace(/^#/, '');
  return id === '' || (SECCIONES_DE_LA_PORTADA as readonly string[]).includes(id);
}
