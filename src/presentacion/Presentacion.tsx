import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ChevronLeft, ChevronRight, Maximize } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DIAPOSITIVAS, DIAPOSITIVAS_VIVO } from './diapositivas';

/*
 * La presentación de la final, en dos versiones:
 * - `#/presentacion`: la demo es el video, al final;
 * - `#/presentacion-en-vivo`: más corta, el video va antes como previa y la demo oficial se hace en vivo.
 * `#/presentacion/3` (o `#/presentacion-en-vivo/3`) va a una diapositiva.
 * Va en el mundo de la portada (`.margen`): kraft, Geist 500, lo dibujado a mano y las fotos en
 * duotono de madera. Cada diapositiva mide 1600 × 900 y se escala entera a la pantalla, así se ve
 * igual en el proyector y en la laptop. Funciona sin internet (todo sale de la app).
 *
 * Al entrar a una diapositiva:
 * - `data-entra`: sube y aparece, en orden;
 * - `data-trazo`: un trazo a mano (`pathLength={1}`, `stroke-dasharray: 1`) que se dibuja;
 * - `data-cuenta`: un número que cuenta hasta su valor (`data-decimales`).
 * Con «Reducir movimiento», todo aparece quieto.
 *
 * Teclas: → / espacio / Av Pág avanzan; ← / Re Pág vuelven; Inicio y Fin; F, pantalla completa.
 * El guion de cada diapositiva está en `docs/pitch.md`.
 */

const ANCHO = 1600;
const ALTO = 900;

const VERSIONES = {
  video: { base: 'presentacion', diapositivas: DIAPOSITIVAS },
  vivo: { base: 'presentacion-en-vivo', diapositivas: DIAPOSITIVAS_VIVO },
};

function leerNumero(total: number) {
  const n = Number(location.hash.split('/')[2]);
  return Number.isInteger(n) && n >= 1 && n <= total ? n - 1 : 0;
}

const formato = (valor: number, decimales: number) =>
  valor.toLocaleString('es-BO', { minimumFractionDigits: decimales, maximumFractionDigits: decimales });

export function Presentacion({ version = 'video' }: { version?: keyof typeof VERSIONES }) {
  const { base, diapositivas: DIAPOSITIVAS } = VERSIONES[version];
  const [actual, setActual] = useState(() => leerNumero(DIAPOSITIVAS.length));
  const [escala, setEscala] = useState(1);
  const [quieto, setQuieto] = useState(false);
  const escenario = useRef<HTMLDivElement>(null);
  const hoja = useRef<HTMLDivElement>(null);

  const ir = useCallback((i: number) => {
    const n = Math.max(0, Math.min(DIAPOSITIVAS.length - 1, i));
    history.replaceState(null, '', `#/${base}/${n + 1}`);
    setActual(n);
  }, [base, DIAPOSITIVAS.length]);

  // La hoja de 1600 × 900, escalada para que entre entera.
  useLayoutEffect(() => {
    const el = escenario.current;
    if (!el) return;
    const medir = () => setEscala(Math.min(el.clientWidth / ANCHO, el.clientHeight / ALTO));
    medir();
    const o = new ResizeObserver(medir);
    o.observe(el);
    return () => o.disconnect();
  }, []);

  useEffect(() => {
    const teclas = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLVideoElement) return;
      if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) {
        e.preventDefault();
        ir(actual + 1);
      } else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) {
        e.preventDefault();
        ir(actual - 1);
      } else if (e.key === 'Home') ir(0);
      else if (e.key === 'End') ir(DIAPOSITIVAS.length - 1);
      else if (e.key === 'f' || e.key === 'F') void pantallaCompleta();
    };
    const alCambiarHash = () => setActual(leerNumero(DIAPOSITIVAS.length));
    addEventListener('keydown', teclas);
    addEventListener('hashchange', alCambiarHash);
    return () => {
      removeEventListener('keydown', teclas);
      removeEventListener('hashchange', alCambiarHash);
    };
  }, [actual, ir, DIAPOSITIVAS.length]);

  // Los controles se esconden si el mouse no se mueve: en el proyector solo queda la diapositiva.
  useEffect(() => {
    let t = setTimeout(() => setQuieto(true), 2500);
    const mover = () => {
      setQuieto(false);
      clearTimeout(t);
      t = setTimeout(() => setQuieto(true), 2500);
    };
    addEventListener('pointermove', mover);
    return () => {
      clearTimeout(t);
      removeEventListener('pointermove', mover);
    };
  }, []);

  // Lo que entra en cada diapositiva.
  useLayoutEffect(() => {
    const raiz = hoja.current;
    if (!raiz) return;
    const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cuentas = raiz.querySelectorAll<HTMLElement>('[data-cuenta]');
    const contexto = gsap.context(() => {
      if (sinMovimiento) {
        cuentas.forEach((el) => (el.textContent = formato(Number(el.dataset.cuenta), Number(el.dataset.decimales ?? 0))));
        if (raiz.querySelector('[data-trazo]')) gsap.set('[data-trazo]', { strokeDashoffset: 0 });
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      if (raiz.querySelector('[data-entra]')) tl.from('[data-entra]', { y: 28, autoAlpha: 0, duration: 0.7, stagger: 0.09 }, 0.05);
      if (raiz.querySelector('[data-trazo]'))
        tl.fromTo('[data-trazo]', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', stagger: 0.15 }, 0.25);
      cuentas.forEach((el) => {
        const meta = Number(el.dataset.cuenta);
        const decimales = Number(el.dataset.decimales ?? 0);
        const v = { n: 0 };
        el.textContent = formato(0, decimales);
        tl.to(v, { n: meta, duration: 1.3, ease: 'power2.out', onUpdate: () => (el.textContent = formato(v.n, decimales)) }, 0.35);
      });
    }, raiz);
    return () => contexto.revert();
  }, [actual]);

  const Diapositiva = DIAPOSITIVAS[actual].Componente;

  return (
    <div className="margen fixed inset-0 overflow-hidden bg-tinta">
      <div ref={escenario} className="absolute inset-0">
        {/* Centrada a mano: una grilla no centra lo que es más grande que ella. */}
        <div
          ref={hoja}
          key={actual}
          className="absolute top-1/2 left-1/2 overflow-hidden bg-crema"
          style={{ width: ANCHO, height: ALTO, transform: `translate(-50%, -50%) scale(${escala})`, transformOrigin: 'center' }}
          role="region"
          aria-roledescription="diapositiva"
          aria-label={`${actual + 1} de ${DIAPOSITIVAS.length}: ${DIAPOSITIVAS[actual].titulo}`}
        >
          <Diapositiva activa />
          {/* El número, discreto, abajo a la derecha. */}
          {DIAPOSITIVAS[actual].numero !== false && (
            <p className="absolute right-14 bottom-10 text-[18px] text-tinta/60 tabular-nums">
              {actual + 1} / {DIAPOSITIVAS.length}
            </p>
          )}
        </div>
      </div>

      {/* Controles para el mouse: se esconden solos. */}
      <nav
        className={cn(
          'absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 p-4 transition-opacity duration-300',
          quieto ? 'pointer-events-none opacity-0' : 'opacity-100',
        )}
        aria-label="Diapositivas"
      >
        <button type="button" className="grid size-11 place-items-center rounded-full bg-hoja/90 text-tinta shadow-[var(--sombra-apoyada)]" onClick={() => ir(actual - 1)} aria-label="Anterior">
          <ChevronLeft className="size-5" />
        </button>
        <div className="flex items-center gap-1.5 rounded-full bg-hoja/90 px-3 py-2.5 shadow-[var(--sombra-apoyada)]">
          {DIAPOSITIVAS.map((d, i) => (
            <button
              key={d.titulo}
              type="button"
              onClick={() => ir(i)}
              aria-label={`${i + 1}: ${d.titulo}`}
              aria-current={i === actual ? 'step' : undefined}
              className={cn('h-2 rounded-full transition-all', i === actual ? 'w-6 bg-tinta' : 'w-2 bg-tinta/25 hover:bg-tinta/50')}
            />
          ))}
        </div>
        <button type="button" className="grid size-11 place-items-center rounded-full bg-hoja/90 text-tinta shadow-[var(--sombra-apoyada)]" onClick={() => ir(actual + 1)} aria-label="Siguiente">
          <ChevronRight className="size-5" />
        </button>
        <button type="button" className="grid size-11 place-items-center rounded-full bg-hoja/90 text-tinta shadow-[var(--sombra-apoyada)]" onClick={() => void pantallaCompleta()} aria-label="Pantalla completa (F)">
          <Maximize className="size-5" />
        </button>
      </nav>
    </div>
  );
}

async function pantallaCompleta() {
  if (document.fullscreenElement) await document.exitFullscreen();
  else await document.documentElement.requestFullscreen().catch(() => {});
}
