import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { cn } from '@/lib/utils';

/*
 * Lo dibujado a mano, traído de la plantilla «Margen» y pintado con los tokens de
 * «Cajón de madera» (`src/estilos.css`). Cuándo se usa cada pieza: `DESIGN.md`,
 * «Lo dibujado a mano».
 *
 * - `DibujoAbierto`: una persona de Open Doodles (Pablo Stanley, CC0).
 * - `Subrayado`: el trazo debajo de la palabra que importa de un titular.
 * - `NotaAMano`: una nota en Kalam con su flechita.
 * - `Separador`: una línea a mano con una estrellita al medio.
 *
 * Todo tiembla con el filtro `temblor` (`BoilFilter`, montado una vez en `main.tsx`).
 */

/** Los dibujos que hay en `public/doodles/`. */
export const DIBUJOS = [
  'Doggie', 'ballet', 'bikini', 'chilling', 'clumsy', 'coffee', 'dancing', 'dog-jump', 'float', 'groovy', 'ice-cream',
  'jumping', 'laying', 'levitate', 'loving', 'meditating', 'moshing', 'petting', 'plant', 'reading-side', 'reading',
  'roller-skating', 'rolling', 'running', 'selfie', 'sitting-reading', 'sitting', 'sleek', 'sprinting', 'strolling',
  'swinging', 'unboxing', 'zombieing',
  // Propios del equipo (generados con IA y vectorizados): `recursos/doodles/FALTAN.md`.
  'casera-puesto',
  'recibe-cajas',
  'foto-caja',
  'animales-fruta',
  'decide-destino',
  'conversan',
] as const;
export type Dibujo = (typeof DIBUJOS)[number];

const cache = new Map<Dibujo, Promise<string>>();
const cargar = (nombre: Dibujo) => {
  if (!cache.has(nombre)) cache.set(nombre, fetch(`/doodles/${nombre}.svg`).then((r) => (r.ok ? r.text() : '')));
  return cache.get(nombre)!;
};

/**
 * Un dibujo de Open Doodles con los colores de la escena. Los SVG ya vienen
 * preparados: el trazo usa `currentColor` y el acento, `--acento` y
 * `--acento-sombra`. Por eso se insertan en la página y no van como `<img>`.
 * Decorativo (`aria-hidden`); el lugar queda reservado en 4:3 para que nada salte.
 */
export function DibujoAbierto({
  nombre,
  acento = 'var(--color-pino)',
  acentoSombra,
  trazo = 'var(--color-tinta)',
  className,
  temblor = true,
  entrada,
}: {
  nombre: Dibujo;
  /** El color de acento: `pino` sobre papel; sobre lo oscuro también `pino`, a pleno. */
  acento?: string;
  /** La sombra del acento; si no se da, el acento mezclado con tinta. */
  acentoSombra?: string;
  /** El trazo: tinta sobre lo claro, `papel` sobre lo oscuro. */
  trazo?: string;
  className?: string;
  temblor?: boolean;
  /**
   * Si viene, el dibujo cae a su lugar la primera vez que se ve (la animación `caer` de
   * `estilos.css`), con esta espera en milisegundos. Sin él, aparece quieto, como siempre.
   */
  entrada?: number;
}) {
  const [svg, setSvg] = useState('');
  const caja = useRef<HTMLDivElement>(null);
  const cae = entrada !== undefined;
  const [visto, setVisto] = useState(!cae);
  useEffect(() => {
    const el = caja.current;
    if (!cae || !el) return;
    const o = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setVisto(true);
        o.disconnect();
      },
      // Espera a que esté bien adentro de la pantalla (la mitad a la vista y por encima del último
      // quinto): si cayera apenas asoma por abajo, con el scroll la caída pasaría fuera de la vista.
      { threshold: 0.5, rootMargin: '0px 0px -20% 0px' },
    );
    o.observe(el);
    return () => o.disconnect();
  }, [cae]);
  useEffect(() => {
    let vivo = true;
    cargar(nombre).then((t) => vivo && setSvg(t));
    return () => {
      vivo = false;
    };
  }, [nombre]);

  const estilo = {
    color: trazo,
    '--acento': acento,
    '--acento-sombra': acentoSombra ?? `color-mix(in oklab, ${acento} 78%, var(--color-tinta))`,
    filter: temblor ? 'url(#temblor)' : undefined,
    // Cae una sola vez, cuando ya cargó y está a la vista; hasta entonces, invisible en su lugar.
    ...(cae ? (visto && svg ? { animation: `caer 0.9s cubic-bezier(0.33, 1, 0.68, 1) ${entrada}ms both` } : { opacity: 0 }) : {}),
  } as unknown as CSSProperties;

  return (
    <div
      ref={caja}
      className={cn('pointer-events-none aspect-[4/3] select-none [&>svg]:h-full [&>svg]:w-full', cae && 'dibujo-cae', className)}
      style={estilo}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

/**
 * El subrayado a mano: una sola palabra por titular, la que dice lo que importa.
 * Se dibuja de izquierda a derecha la primera vez que entra a la vista.
 */
export function Subrayado({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visto, setVisto] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const o = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setVisto(true);
        o.disconnect();
      },
      { threshold: 1 },
    );
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return (
    <span ref={ref} className="relative whitespace-nowrap">
      {children}
      <svg viewBox="0 0 200 14" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-[0.08em] h-[0.2em] w-full overflow-visible" aria-hidden="true">
        <path
          d="M3 9C50 3 120 2 197 6"
          pathLength={1}
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          // Escondido hasta verse: con la punta redonda, el trazo en cero deja un punto.
          style={{
            strokeDasharray: 1,
            strokeDashoffset: visto ? 0 : 1,
            opacity: visto ? 1 : 0,
            transition: 'stroke-dashoffset 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.25s, opacity 0s 0.25s',
          }}
        />
      </svg>
    </span>
  );
}

/**
 * Una nota escrita a mano con su flechita, al lado de un dibujo. Corta y en
 * minúscula. Decorativa: lo que dice también tiene que estar en el texto.
 * Se posiciona con `className` (va `absolute`).
 */
export function NotaAMano({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('pointer-events-none absolute flex items-start gap-1 font-mano text-xl leading-snug', className)} aria-hidden="true">
      <span className="whitespace-nowrap">{children}</span>
      <svg viewBox="0 0 60 60" className="mt-3 size-12 shrink-0">
        <path d="M6 6c22 4 34 18 32 42M28 40l10 10 8-14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/** El corte entre dos bloques grandes: una línea a mano con una estrellita al medio. */
export function Separador({ className }: { className?: string }) {
  const trazo = (espejo = false) => (
    <svg viewBox="0 0 400 12" preserveAspectRatio="none" className={cn('h-3 min-w-0 flex-1', espejo && '-scale-x-100')}>
      <path
        d="M2 7C40 3 70 10 110 6S180 3 220 7S300 10 340 5S385 6 398 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
  return (
    <div className={cn('flex items-center gap-4 text-tinta/35', className)} style={{ filter: 'url(#temblor)' }} aria-hidden="true">
      {trazo()}
      <DoodleIcon name="star" size={24} boilId="temblor" className="shrink-0 text-tinta/60" />
      {trazo(true)}
    </div>
  );
}

/**
 * Una raya a mano, quieta: la que va encima de cada bloque, como las tablas de «A dónde va» de la portada.
 * Sin el temblor: en las pantallas de la casera nada se mueve detrás de lo que se lee.
 */
export function RayaAMano({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 12" preserveAspectRatio="none" className={cn('block h-3 w-full text-tinta', className)} aria-hidden="true">
      <path d="M2 7C60 3 140 9 200 5S280 6 298 6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
