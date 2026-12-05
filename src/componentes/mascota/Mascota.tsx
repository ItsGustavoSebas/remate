import {
  CAJA,
  CONTORNO,
  COLORES_DE_LA_MASCOTA as C,
  OJOS,
  SILUETA,
  VARIANTES,
  bordeDelAccesorio,
  detallesDelCuerpo,
  dibujoDelAccesorio,
  type VarianteDeLaMascota,
} from '@/lib/mascota';
import { cn } from '@/lib/utils';

/**
 * La mascota quieta: la mandarina con su hoja, en SVG.
 *
 * Dos variantes: `papel` (borde de papel, derecha) y `sticker` (borde más fino,
 * sombra suave e inclinación). El dibujo sale de `lib/mascota.ts`, el mismo que
 * viste al motor. Es lo que se ve antes de que cargue el motor y lo que queda
 * con ahorro de datos.
 *
 * Si se repite la misma variante en una pantalla, cada una lleva su `clave`: los
 * recortes y los filtros se referencian por id.
 */
export function Mascota({
  variante = 'papel',
  clave,
  className,
  titulo,
  conSombra = true,
}: {
  variante?: VarianteDeLaMascota;
  /** Para repetir la misma variante sin chocar los ids del SVG. */
  clave?: string;
  className?: string;
  /** Si va sola, sin texto al lado: lo que lee un lector de pantalla. */
  titulo?: string;
  /** La sombra en el piso. Sin ella en tamaños chicos. */
  conSombra?: boolean;
}) {
  const base = `mascota-${clave ?? variante}`;
  const recorte = `${base}-cuerpo`;
  const suave = `${base}-suave`;
  const v = VARIANTES[variante];
  const sticker = variante === 'sticker';
  const borde = v.borde;

  return (
    <svg
      viewBox={`0 0 ${CAJA} ${CAJA}`}
      role={titulo ? 'img' : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      className={cn('size-12 shrink-0', className)}
    >
      <defs>
        <clipPath id={recorte}>
          <path d={SILUETA} />
        </clipPath>
        <filter id={suave} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      <g transform={`rotate(${v.rotacion} 100 100)`}>
        {conSombra || sticker ? (
          <ellipse cx="100" cy="184" rx="52" ry="7" fill={C.tinta} opacity={sticker ? 0.12 : 0.1} filter={`url(#${suave})`} />
        ) : null}
        {/* Detrás, el borde de papel del cuerpo y de la hoja juntos. */}
        <path d={SILUETA} fill={C.hoja} stroke={C.hoja} strokeWidth={borde} strokeLinejoin="round" />
        <g dangerouslySetInnerHTML={{ __html: bordeDelAccesorio(borde) }} />
        {CONTORNO ? (
          <path d={SILUETA} fill={C.contorno} stroke={C.contorno} strokeWidth={CONTORNO} strokeLinejoin="round" />
        ) : null}
        <path d={SILUETA} fill={C.cuerpo} />
        <g clipPath={`url(#${recorte})`} dangerouslySetInnerHTML={{ __html: detallesDelCuerpo() }} />
        <g fill={C.ojos}>
          {OJOS.map((ojo) => (
            <rect key={ojo.x} x={ojo.x} y={ojo.y} width={ojo.ancho} height={ojo.alto} rx={ojo.radio} />
          ))}
        </g>
        <g dangerouslySetInnerHTML={{ __html: dibujoDelAccesorio(base) }} />
      </g>
    </svg>
  );
}
