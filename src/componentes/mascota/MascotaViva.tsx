import { useEffect, useId, useRef, useState } from 'react';
import { Mascota } from './Mascota';
import type { ExpresionDeLaMascota, MotorDeLaMascota } from './motor';
import { CAJA, COLORES_DE_LA_MASCOTA } from '@/lib/mascota';
import { cn } from '@/lib/utils';

/**
 * La mascota viva: primero la quieta (SVG, se ve al instante) y después el motor
 * (`motor.ts`), que la reemplaza con un fundido en el mismo lugar y tamaño.
 *
 * Sin motor con ahorro de datos o con «Reducir movimiento»: queda la quieta.
 * Fuera de la vista, pausa su dibujo. Si el motor no carga (sin conexión la
 * primera vez, por ejemplo), también queda la quieta: es un adorno.
 *
 * `alListo` entrega el control para pedir expresiones (`motor.pedir('feliz')`).
 */
export function MascotaViva({
  lado,
  gestos = true,
  tinta,
  clave,
  className,
  alListo,
  sombra = true,
}: {
  /** Lado en píxeles: el motor necesita un tamaño fijo. */
  lado: number;
  /** Acariciar, apretar y arrastrar. Sin ellos, solo mira y parpadea. */
  gestos?: boolean;
  /** El color de los puntitos y las zetas, fuera del cuerpo. Sobre tinta: `#fffcf6`. */
  tinta?: string;
  clave?: string;
  className?: string;
  alListo?: (motor: MotorDeLaMascota) => void;
  /** La sombra en el piso. Sin ella en tamaños chicos. */
  sombra?: boolean;
}) {
  const caja = useRef<HTMLDivElement>(null);
  const [viva, setViva] = useState(false);
  const filtro = `mascota-piso-${useId().replace(/:/g, '')}`;
  const listo = useRef(alListo);
  listo.current = alListo;

  useEffect(() => {
    const contenedor = caja.current;
    if (!contenedor) return;
    const ahorro = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (ahorro || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let motor: MotorDeLaMascota | null = null;
    let cancelado = false;
    let mirar: IntersectionObserver | null = null;
    import('./motor')
      .then(({ crearMascotaViva }) => crearMascotaViva(contenedor, { lado: lado * 0.75, gestos, tinta }))
      .then((m) => {
        if (cancelado) return m.destruir();
        motor = m;
        // El motor dibuja en la caja de 240 de BoopFace: este lugar y este tamaño
        // (0,75 del lado) lo dejan exactamente sobre la quieta.
        Object.assign(m.elemento.style, { position: 'absolute', left: `${lado * 0.14}px`, top: `${lado * 0.17625}px` });
        setViva(true);
        listo.current?.(m);
        mirar = new IntersectionObserver(([e]) => (e.isIntersecting ? m.reanudar() : m.pausar()));
        mirar.observe(contenedor);
      })
      .catch((error) => console.warn('[mascota] el motor no cargó:', error));
    return () => {
      cancelado = true;
      mirar?.disconnect();
      motor?.destruir();
      setViva(false);
    };
  }, [lado, gestos, tinta]);

  return (
    <div ref={caja} className={cn('relative shrink-0 touch-pan-y', className)} style={{ width: lado, height: lado }}>
      <Mascota
        clave={clave}
        conSombra={sombra}
        className={cn('absolute inset-0 size-full transition-opacity duration-200', viva && 'opacity-0')}
      />
      {/* La sombra en el piso, la misma de la quieta: el motor no la dibuja. */}
      {sombra ? (
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${CAJA} ${CAJA}`}
          className={cn('pointer-events-none absolute inset-0 size-full transition-opacity duration-200', viva ? 'opacity-100' : 'opacity-0')}
        >
          <filter id={filtro} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
          <ellipse cx="100" cy="184" rx="52" ry="7" fill={COLORES_DE_LA_MASCOTA.tinta} opacity={0.1} filter={`url(#${filtro})`} />
        </svg>
      ) : null}
    </div>
  );
}

export type { ExpresionDeLaMascota, MotorDeLaMascota };
