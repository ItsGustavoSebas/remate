import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Mic } from 'lucide-react';
import { cn } from '@/lib/utils';

/*
 * El micrófono del asistente, que se puede arrastrar. Al soltarlo, un imán lo lleva al costado más cercano
 * (izquierda o derecha) a la altura donde quedó, así nunca tapa el medio de la pantalla. Se recuerda dónde
 * quedó (en este teléfono). Un toque sin mover lo abre, como siempre; con el teclado, también.
 *
 * Mientras no se movió nunca, va en su lugar de siempre: en el celular sobre la barra de abajo (o sobre la
 * de confirmar, `alto`), en la PC en la esquina de abajo a la derecha.
 */

const CLAVE = 'remate:mic';
const TAM = 64;
/** Cuánto hay que mover el dedo para que cuente como arrastre y no como toque. */
const UMBRAL = 6;

type Lugar = { lado: 'izq' | 'der'; abajo: number };

function leer(): Lugar | null {
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE) ?? 'null');
    return g && (g.lado === 'izq' || g.lado === 'der') && typeof g.abajo === 'number' ? g : null;
  } catch {
    return null;
  }
}

const esPC = () => innerWidth >= 1024;
const margen = () => (esPC() ? 32 : 16);
/** Hasta dónde puede ir: sin tapar la cápsula de abajo en el celular ni la cabecera arriba. */
function limites(alto: boolean): [number, number] {
  const min = esPC() ? 32 : alto ? 192 : 112;
  const max = innerHeight - TAM - 96;
  return [min, Math.max(min, max)];
}
const entre = (v: number, [a, b]: [number, number]) => Math.min(b, Math.max(a, v));

export function MicArrastrable({ etiqueta, alto, alTocar }: { etiqueta: string; alto: boolean; alTocar: () => void }) {
  const [lugar, setLugar] = useState<Lugar | null>(leer);
  // Mientras se arrastra: la esquina de arriba a la izquierda del botón, en px de la ventana.
  const [arrastre, setArrastre] = useState<{ x: number; y: number } | null>(null);
  const inicio = useRef<{ px: number; py: number; dx: number; dy: number; movio: boolean } | null>(null);
  const ignorarClick = useRef(false);
  const [, refrescar] = useState(0);

  // Al cambiar el tamaño de la ventana, el imán vuelve a calcular el costado y los límites.
  useEffect(() => {
    const f = () => refrescar((n) => n + 1);
    addEventListener('resize', f);
    return () => removeEventListener('resize', f);
  }, []);

  const bajar = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    inicio.current = { px: e.clientX, py: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, movio: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const mover = (e: PointerEvent<HTMLButtonElement>) => {
    const i = inicio.current;
    if (!i) return;
    if (!i.movio && Math.hypot(e.clientX - i.px, e.clientY - i.py) < UMBRAL) return;
    i.movio = true;
    setArrastre({
      x: Math.min(innerWidth - TAM, Math.max(0, e.clientX - i.dx)),
      y: Math.min(innerHeight - TAM, Math.max(0, e.clientY - i.dy)),
    });
  };
  const soltar = (e: PointerEvent<HTMLButtonElement>) => {
    const i = inicio.current;
    inicio.current = null;
    if (!i?.movio) return;
    ignorarClick.current = true;
    const x = Math.min(innerWidth - TAM, Math.max(0, e.clientX - i.dx));
    const y = Math.min(innerHeight - TAM, Math.max(0, e.clientY - i.dy));
    // El imán: al costado más cercano, a la altura donde se soltó.
    const nuevo: Lugar = { lado: x + TAM / 2 < innerWidth / 2 ? 'izq' : 'der', abajo: entre(innerHeight - (y + TAM), limites(alto)) };
    setLugar(nuevo);
    setArrastre(null);
    try {
      localStorage.setItem(CLAVE, JSON.stringify(nuevo));
    } catch {
      /* sin almacenamiento, se pega igual hasta recargar */
    }
  };

  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Siempre con left/top: así el paso del arrastre al imán se anima.
  const estilo = arrastre
    ? { left: arrastre.x, top: arrastre.y, transition: 'none' }
    : lugar
      ? {
          left: lugar.lado === 'izq' ? margen() : innerWidth - margen() - TAM,
          top: innerHeight - entre(lugar.abajo, limites(alto)) - TAM,
          transition: quieto ? 'none' : 'left 0.35s cubic-bezier(0.22, 1, 0.36, 1), top 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
        }
      : undefined;

  return (
    // La posición va en un envoltorio: `.boton-vivo` pone el botón en `relative` (para su capa de fondo).
    <div
      style={estilo}
      className={cn(
        'fixed z-40',
        !estilo && cn('right-4 sm:right-[max(1rem,calc(50%-17rem))] lg:right-8 lg:bottom-8', alto ? 'bottom-48' : 'bottom-28'),
      )}
    >
      <button
        type="button"
        onPointerDown={bajar}
        onPointerMove={mover}
        onPointerUp={soltar}
        onPointerCancel={() => {
          inicio.current = null;
          setArrastre(null);
        }}
        onClick={() => {
          if (ignorarClick.current) {
            ignorarClick.current = false;
            return;
          }
          alTocar();
        }}
        aria-label={etiqueta}
        data-asistente-boton
        className={cn(
          'boton-vivo grid size-16 touch-none place-items-center rounded-full bg-tinta text-crema ring-1 ring-tinta/10 select-none',
          'shadow-[inset_0_-3px_0_0_rgb(0_0_0/0.4),0_2px_6px_rgb(42_28_18/0.07),0_18px_40px_-18px_rgb(42_28_18/0.32)]',
          arrastre ? 'cursor-grabbing' : 'cursor-pointer',
        )}
      >
        <Mic className="size-7" aria-hidden />
      </button>
    </div>
  );
}
