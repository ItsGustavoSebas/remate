import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

/*
 * La trama del fondo: círculos, rombos y cuadrados casi del color del fondo, que crecen y se achican
 * en olas. Viene de la portada de Venduo (components/portada/trama.tsx, PR #53). Va detrás de lo que
 * la contiene (que necesita `relative isolate`) y toma su color de `text-*`. Se dibuja solo mientras
 * se ve; con «Reducir movimiento» queda quieta.
 */

const PASO = 19; // px entre un punto y el siguiente
const CUADRO = 1000 / 30; // ms: la ola es suave, a 30 por segundo se ve igual

/** Un número fijo entre 0 y 1 para cada casilla: decide su forma. */
function azar(columna: number, fila: number) {
  const n = Math.sin(columna * 127.1 + fila * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

/** Cuánto mide el punto en (x, y), de 0 a 1: dos olas que se cruzan. */
function ola(x: number, y: number, t: number) {
  const n = Math.sin(x * 0.0085 + t * 1.05 + Math.sin(y * 0.006 + t * 0.4)) * Math.cos(y * 0.0105 - t * 0.5 + Math.sin(x * 0.004) * 0.8);
  const k = Math.min(1, Math.max(0, (n + 0.25) / 1));
  return k * k * (3 - 2 * k);
}

export function Trama({ className }: { className?: string }) {
  const lienzo = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = lienzo.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;

    const quieta = matchMedia('(prefers-reduced-motion: reduce)');
    let ancho = 0;
    let alto = 0;
    let pedido = 0;
    let ultimo = 0;
    let aLaVista = false;

    const dibujar = (ms: number) => {
      const t = ms / 1000;
      ctx.clearRect(0, 0, ancho, alto);
      ctx.beginPath();
      for (let f = 0, y = PASO / 2; y < alto + PASO; f++, y += PASO) {
        // Desde el centro, para que al cambiar el ancho no salte.
        const columnas = Math.ceil(ancho / 2 / PASO);
        for (let k = -columnas; k <= columnas; k++) {
          const x = ancho / 2 + k * PASO;
          const r = 0.7 + ola(k * PASO, y, t) * 6.6;
          const forma = azar(k, f);
          if (forma < 0.4) {
            ctx.moveTo(x + r, y);
            ctx.arc(x, y, r, 0, Math.PI * 2);
          } else if (forma < 0.7) {
            ctx.moveTo(x, y - r * 1.15);
            ctx.lineTo(x + r * 1.15, y);
            ctx.lineTo(x, y + r * 1.15);
            ctx.lineTo(x - r * 1.15, y);
            ctx.closePath();
          } else {
            ctx.rect(x - r * 0.92, y - r * 0.92, r * 1.84, r * 1.84);
          }
        }
      }
      ctx.fill();
    };

    const latir = (ms: number) => {
      pedido = requestAnimationFrame(latir);
      if (ms - ultimo < CUADRO) return;
      ultimo = ms;
      dibujar(ms);
    };

    const decidir = () => {
      cancelAnimationFrame(pedido);
      if (aLaVista && !quieta.matches) pedido = requestAnimationFrame(latir);
    };

    const medir = new ResizeObserver(() => {
      const escala = Math.min(devicePixelRatio || 1, 2);
      ancho = c.clientWidth;
      alto = c.clientHeight;
      c.width = Math.round(ancho * escala);
      c.height = Math.round(alto * escala);
      ctx.setTransform(escala, 0, 0, escala, 0, 0);
      ctx.fillStyle = getComputedStyle(c).color;
      dibujar(performance.now());
      c.style.opacity = '1';
    });
    const mirar = new IntersectionObserver(([e]) => {
      aLaVista = e.isIntersecting;
      decidir();
    });
    medir.observe(c);
    mirar.observe(c);
    quieta.addEventListener('change', decidir);
    return () => {
      cancelAnimationFrame(pedido);
      medir.disconnect();
      mirar.disconnect();
      quieta.removeEventListener('change', decidir);
    };
  }, []);

  return (
    <canvas
      ref={lienzo}
      aria-hidden="true"
      className={cn('pointer-events-none absolute -z-10 opacity-0 transition-opacity duration-700 motion-reduce:transition-none', className)}
    />
  );
}
