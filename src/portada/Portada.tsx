import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUpRight, Camera, Handshake, ListChecks, Play, Plus } from 'lucide-react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { DibujoAbierto, NotaAMano, Separador as LineaAMano, Subrayado } from '@/componentes/AMano';
import { cn } from '@/lib/utils';
import { Cabecera, Logo } from './Cabecera';
import { ScrollSuave } from './ScrollSuave';

gsap.registerPlugin(ScrollTrigger);

/*
 * La portada de Rescate del Abasto. Cuenta dos historias en paralelo: la de la casera que
 * tiene fruta de sobra y la de quien la recibe (comedor, criadero o compost). Viene de la
 * plantilla «Margen» (lo dibujado a mano, el aire y la cabecera que flota), hecha de madera:
 * los colores están en `.margen` de `estilos.css`. Cada público tiene su color: `casera`
 * (mandarina suave) y `recibe` (verde hoja).
 *
 * Orden: entrada con dos puertas, video, cómo funciona, las dos historias, a dónde va,
 * preguntas y cierre. Sin mascota por ahora: cada escena lleva un dibujo de Open Doodles
 * (catálogo en `recursos/doodles/`). Pantallas, puestos, kilos y convenios de ejemplo.
 * Fotos del Abasto: Wikimedia Commons (`public/ejemplos/CREDITOS.md`).
 */

type Lado = 'casera' | 'recibe';

/**
 * El video de la demo. Mientras sea `null`, la sección muestra su portada de
 * muestra; con archivos, se reproduce solo y en silencio al verse.
 */
const VIDEO: { src: string; portada: string } | null = null;

/** Las fotos del Abasto, con su ficha para el crédito. */
const FOTOS = {
  puesto: {
    src: '/portada/abasto-02.webp',
    alt: 'Una casera en su puesto de mandarinas y naranjas, en la sección frutas del Mercado Abasto de Santa Cruz.',
    ficha: 'https://commons.wikimedia.org/wiki/File:Mercado_Abasto,_Santa_Cruz_02.jpg',
  },
  verduras: {
    src: '/portada/abasto-01.webp',
    alt: 'Lechugas apiladas y colgadas en la sección verduras del Mercado Abasto de Santa Cruz.',
    ficha: 'https://commons.wikimedia.org/wiki/File:Mercado_Abasto,_Santa_Cruz_01.jpg',
  },
} as const;
const LICENCIA = 'https://creativecommons.org/licenses/by-sa/4.0';

/** El corte entre dos secciones: la línea a mano, con el aire de arriba. */
function Separador() {
  return (
    <div className="px-4 pt-20 sm:px-6 sm:pt-24">
      <LineaAMano className="mx-auto max-w-[1100px]" />
    </div>
  );
}

/**
 * El filtro de las fotos: un duotono de madera. Pasa la foto a grises y lleva lo oscuro a la tinta
 * (`#2a1c12`) y lo claro al kraft (`#f3e8d6`). Uno para toda la portada, como el temblor.
 */
function FiltroMadera() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <filter id="madera" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0.165 0.953" />
          <feFuncG type="table" tableValues="0.110 0.910" />
          <feFuncB type="table" tableValues="0.071 0.839" />
        </feComponentTransfer>
      </filter>
    </svg>
  );
}

/** Una foto «pegada» en la hoja: borde de papel, sombra corta y un poco torcida. Con su crédito. */
function FotoPegada({ foto, giro, className, perezosa = true }: { foto: keyof typeof FOTOS; giro: number; className?: string; perezosa?: boolean }) {
  const f = FOTOS[foto];
  return (
    <figure className={cn('shrink-0', className)} style={{ rotate: `${giro}deg` }}>
      <img
        src={f.src}
        alt={f.alt}
        width={640}
        height={800}
        loading={perezosa ? 'lazy' : 'eager'}
        decoding="async"
        // El duotono de madera (`FiltroMadera`): la foto queda impresa en la misma hoja que los dibujos.
        style={{ filter: 'url(#madera)' }}
        className="aspect-[4/5] w-full rounded-lg border-[6px] border-hoja bg-boton-suave object-cover shadow-[var(--sombra-apoyada)]"
      />
      <figcaption className="mt-2 text-xs leading-snug text-tinta/70">
        Mercado Abasto, Santa Cruz. Foto:{' '}
        <a href={f.ficha} className="underline decoration-tinta/30 underline-offset-2 hover:text-tinta">
          Wawitasny7
        </a>
        ,{' '}
        <a href={LICENCIA} className="underline decoration-tinta/30 underline-offset-2 hover:text-tinta">
          CC BY-SA 4.0
        </a>
      </figcaption>
    </figure>
  );
}

/* ---- La entrada --------------------------------------------------------- */

/**
 * Una de las dos puertas de la entrada: el mismo tamaño y la misma forma, cada una con su
 * color. El borde de abajo más oscuro la emparenta con el botón de la app.
 */
function Puerta({ lado }: { lado: Lado }) {
  const casera = lado === 'casera';
  return (
    <a
      href={casera ? '#/' : '#empezar'}
      className={cn(
        'flex min-h-16 flex-1 items-center gap-3 rounded-2xl px-4 py-3 text-left shadow-[inset_0_-3px_0_0_rgb(42_28_18/0.18)] transition active:translate-y-px active:shadow-none',
        casera ? 'bg-casera' : 'bg-recibe',
      )}
    >
      <DoodleIcon name={casera ? 'camera' : 'inbox'} boilId="temblor" size={28} className="shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] font-semibold">{casera ? 'Vendo en el mercado' : 'Quiero recibir fruta'}</span>
        <span className="block text-sm text-tinta/70">{casera ? 'Toma la foto de tu caja' : 'Comedor, criadero o compost'}</span>
      </span>
      {casera ? <ArrowUpRight className="size-5 shrink-0" /> : <ArrowDown className="size-5 shrink-0" />}
    </a>
  );
}

/**
 * La entrada, centrada: el titular, la bajada y las dos puertas al medio. A los costados (desde
 * 1024 px), un dibujo por lado: la casera con su caja a la izquierda y quien recibe a la derecha,
 * mirando hacia el centro. En lo angosto, los dos van juntos debajo de las puertas.
 */
function Entrada() {
  return (
    <section className="relative overflow-x-clip px-4 pt-32 pb-12 sm:px-6 sm:pt-40">
      <div className="resplandor absolute inset-x-0 top-[30%] h-[80%]" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1100px]">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="titular text-[clamp(2.6rem,6.5vw,4.8rem)]">
            La fruta que sobra en el Abasto, a quien la <Subrayado>aprovecha</Subrayado>.
          </h1>
          <p className="mx-auto mt-6 max-w-[34rem] text-lg text-tinta/70 sm:text-xl">
            Si vendes, una foto de tu caja basta. Si recibes, te avisamos qué hay, cuánto y en qué estado.
          </p>
          <div className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row">
            <Puerta lado="casera" />
            <Puerta lado="recibe" />
          </div>
          <p className="mt-3 text-sm text-tinta/70">Para la casera es gratis y sin registro.</p>
          {/* Hasta 1024 px no hay costados libres: los dos dibujos van debajo, juntos. */}
          <div className="mt-10 flex items-end justify-center gap-4 lg:hidden">
            <DibujoAbierto nombre="casera-puesto" acento="var(--casera)" className="w-[150px] sm:w-[200px]" />
            <DibujoAbierto nombre="plant" acento="var(--recibe)" className="w-[150px] sm:w-[200px]" />
          </div>
        </div>

        {/* A los costados del titular, cada lado con su dibujo y su color. */}
        {/* La casera es apaisada (ella y sus cajones): va un poco más ancha para que se vea del alto de la otra. */}
        <DibujoAbierto nombre="casera-puesto" acento="var(--casera)" className="absolute -left-12 bottom-0 hidden w-[220px] lg:block xl:-left-20 xl:w-[270px]" />
        <DibujoAbierto nombre="plant" acento="var(--recibe)" className="absolute -right-10 bottom-0 hidden w-[200px] lg:block xl:-right-16 xl:w-[240px]" />
      </div>
    </section>
  );
}

/* ---- Cómo funciona: el recorrido ---------------------------------------- */

const PARADAS: { titulo: string; texto: string; quien: string; lado: Lado; iconos?: string[] }[] = [
  { titulo: 'Una foto de la caja', texto: 'Al cierre, en tu puesto. Sin registrarte.', quien: 'En el puesto', lado: 'casera' },
  { titulo: 'Vemos cada fruta', texto: 'Cuántas hay, cómo está cada una y si alguna tiene moho. En el teléfono y sin internet.', quien: 'En el puesto', lado: 'casera' },
  {
    titulo: 'Te decimos a quién le sirve',
    texto: 'Personas, animales o compost, con su porqué y lo que paga cada uno. Lo oyes en voz alta y confirmas tú.',
    quien: 'En el puesto',
    lado: 'casera',
    iconos: ['users', 'paw-print', 'potted-plant'],
  },
  {
    titulo: 'Pasan a recoger',
    texto: 'Quien recibe acepta y pasa por los puestos en su horario. Si no responde, el lote pasa al siguiente.',
    quien: 'Quien recibe',
    lado: 'recibe',
    iconos: ['map-pin', 'clipboard-check'],
  },
];

/** En la pantalla grande, las paradas en zigzag: arriba y abajo de la línea. */
const LUGAR_EN_GRANDE = ['lg:col-start-1 lg:row-start-1 lg:self-end', 'lg:col-start-2 lg:row-start-3', 'lg:col-start-3 lg:row-start-1 lg:self-end', 'lg:col-start-4 lg:row-start-3'];
const PUNTO_EN_GRANDE = ['lg:col-start-1', 'lg:col-start-2', 'lg:col-start-3', 'lg:col-start-4'];

/**
 * Cómo funciona: una línea a mano de la caja al destino, que se dibuja al bajar. En el
 * celular va vertical, a la izquierda; en la pantalla grande, horizontal, con las paradas
 * arriba y abajo. El fondo pasa de la casera a quien recibe en la última parada: ahí la
 * fruta cambia de manos.
 */
function ComoFunciona() {
  const seccion = useRef<HTMLElement>(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const trazos = seccion.current?.querySelectorAll<SVGPathElement>('[data-recorrido]');
    if (!trazos?.length) return;
    const animacion = gsap.fromTo(
      trazos,
      { strokeDashoffset: 1 },
      { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: seccion.current, start: 'top 70%', end: 'bottom 75%', scrub: 0.6 } },
    );
    return () => {
      animacion.scrollTrigger?.kill();
      animacion.kill();
    };
  }, []);

  return (
    <section ref={seccion} id="como-funciona" className="scroll-mt-24 px-4 pt-20 sm:px-6 sm:pt-24">
      <div className="mx-auto max-w-[1100px]">
        <h2 className="titular max-w-[18ch] text-balance text-[clamp(2.1rem,5vw,3.4rem)]">
          De la caja que sobra a quien la <Subrayado>recibe</Subrayado>
        </h2>

        <div className="relative mt-12 rounded-[32px] bg-[linear-gradient(180deg,var(--resplandor-casera)_0%,var(--resplandor-casera)_66%,var(--resplandor-recibe)_80%)] p-6 sm:mt-14 sm:p-10 lg:bg-[linear-gradient(90deg,var(--resplandor-casera)_0%,var(--resplandor-casera)_68%,var(--resplandor-recibe)_80%)]">
          {/* En el celular: la línea vertical a la izquierda. */}
          <svg viewBox="0 0 24 1000" preserveAspectRatio="none" className="absolute top-10 bottom-10 left-6 w-6 sm:left-10 lg:hidden" aria-hidden="true">
            <path data-recorrido d="M12 0C4 120 20 240 12 360S4 600 12 720S20 900 12 1000" pathLength={1} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" style={{ strokeDasharray: 1 }} />
          </svg>

          <ol className="relative grid gap-10 lg:grid-cols-4 lg:grid-rows-[auto_48px_auto] lg:gap-x-8 lg:gap-y-6">
            {/* En la pantalla grande: la línea horizontal en la fila del medio. */}
            <li className="pointer-events-none hidden lg:col-span-4 lg:col-start-1 lg:row-start-2 lg:block" aria-hidden="true">
              <svg viewBox="0 0 1000 48" preserveAspectRatio="none" className="h-12 w-full">
                <path data-recorrido d="M0 24C80 10 160 38 250 24S420 10 500 24S680 38 750 24S920 12 1000 24" pathLength={1} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" style={{ strokeDasharray: 1 }} />
              </svg>
            </li>
            {PARADAS.map((p, i) => (
              <li key={`punto-${p.titulo}`} className={cn('hidden place-self-center lg:row-start-2 lg:block', PUNTO_EN_GRANDE[i])} aria-hidden="true">
                <span className={cn('block size-4 rounded-full border-2 border-tinta', p.lado === 'casera' ? 'bg-casera' : 'bg-recibe')} />
              </li>
            ))}

            {PARADAS.map((p, i) => (
              <li key={p.titulo} className={cn('relative pl-10 lg:pl-0', LUGAR_EN_GRANDE[i])}>
                {/* El punto sobre la línea del celular. */}
                <span className={cn('absolute top-1.5 left-[4px] size-4 rounded-full border-2 border-tinta lg:hidden', p.lado === 'casera' ? 'bg-casera' : 'bg-recibe')} aria-hidden="true" />
                {i === 0 ? <FotoPegada foto="puesto" giro={1.5} className="mb-5 w-[180px] lg:w-[170px]" /> : null}
                {i === 1 ? <DibujoAbierto nombre="reading" acento="var(--hoja)" className="mb-3 w-[150px] lg:w-[160px]" /> : null}
                {p.iconos ? (
                  <span className="mb-3 flex gap-2" aria-hidden="true">
                    {p.iconos.map((icono) => (
                      <DoodleIcon key={icono} name={icono} boilId="temblor" size={28} />
                    ))}
                  </span>
                ) : null}
                <h3 className="titular text-[clamp(1.3rem,2vw,1.6rem)]">{p.titulo}</h3>
                <p className="mt-2 max-w-[34ch] text-tinta/70">{p.texto}</p>
                <p className="mt-3 text-sm font-semibold text-tinta/70">{p.quien}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ---- El video ----------------------------------------------------------- */

/** El video, en una franja oscura. Sin archivos, su portada de muestra. */
function Video() {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    // Arranca solo y en silencio al verse; se pausa al salir.
    const mirar = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.5 });
    mirar.observe(v);
    return () => mirar.disconnect();
  }, []);

  return (
    <section id="video" className="relative scroll-mt-24 px-2 pt-20 sm:px-4 sm:pt-24">
      {/* Las franjas oscuras (video y cierre) casi a todo el ancho: el fondo del cajón. */}
      <div className="bg-tinta mx-auto max-w-[1800px] rounded-[32px] px-4 py-10 sm:px-10 sm:py-16 lg:px-16 lg:py-20">
        <div className="mx-auto mb-10 flex max-w-[1180px] flex-wrap items-end justify-between gap-4 text-crema">
          <h2 className="titular max-w-[18ch] text-[clamp(1.9rem,4vw,2.8rem)]">
            Míralo funcionar, en <Subrayado>un minuto</Subrayado>
          </h2>
          <p className="max-w-[30ch] text-crema/70">De la foto de la caja al lote aceptado, sin cortes.</p>
        </div>
        {/* En el celular, vertical (9:16), como se ve un video en el teléfono. */}
        <div className="relative mx-auto aspect-[9/16] w-full max-w-[360px] overflow-hidden rounded-3xl bg-crema sm:aspect-video sm:max-w-[1180px]">
          {VIDEO ? (
            <video ref={video} className="size-full object-cover" src={VIDEO.src} poster={VIDEO.portada} muted playsInline loop controls preload="metadata" />
          ) : (
            <div className="relative grid size-full place-items-center bg-crema">
              <div className="absolute inset-6 rounded-2xl border-2 border-dashed border-tinta/25" aria-hidden="true" />
              <button
                type="button"
                className="relative z-10 grid size-20 place-items-center rounded-full bg-tinta text-crema shadow-[var(--sombra-flotante)] sm:size-24"
                aria-label="Reproducir el video (todavía no está)"
              >
                <Play className="ml-1 size-8 fill-current" />
              </button>
              <DibujoAbierto nombre="selfie" acento="var(--casera)" className="absolute bottom-8 left-8 w-[45%] sm:bottom-[8%] sm:left-[7%] sm:w-[26%]" />
              <NotaAMano className="top-[16%] right-[10%] hidden md:flex">aquí va el video de la demo</NotaAMano>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---- Las dos historias -------------------------------------------------- */

/** Los tres momentos: lo que vive cada lado al mismo tiempo. Sus pantallas están en `PANTALLAS`. */
const MOMENTOS = [
  {
    nombre: 'La foto',
    casera: 'Vemos cada fruta y te avisamos si alguna tiene moho.',
    recibe: 'Mientras tanto, nada que hacer: te avisamos cuando haya un lote.',
  },
  {
    nombre: 'El aviso',
    casera: 'Te decimos a quién le sirve y cuánto paga cada uno. Confirmas tú.',
    recibe: 'Ves la foto, los kilos y el estado. Aceptas o dices por qué no te sirve.',
  },
  {
    nombre: 'El recojo',
    casera: 'Sabes quién pasa y a qué hora. Cada entrega deja constancia.',
    recibe: 'Juntas varios puestos en un viaje, cuando vale la pena.',
  },
];

/** La barra de abajo de la app, como es: Tomar foto, Mis lotes y Convenios. */
const BARRA = [
  { icono: Camera, texto: 'Tomar foto' },
  { icono: ListChecks, texto: 'Mis lotes' },
  { icono: Handshake, texto: 'Convenios' },
];

/** Un celular con una pantalla de muestra de la app adentro, en sus colores de verdad (`papel`, `accion`…). */
function Celular({ children, activa }: { children: ReactNode; activa: number }) {
  // En lo angosto se achica entero (`zoom`): así la pantalla de adentro queda igual, solo más chica.
  return (
    <div className="relative w-[280px] shrink-0 rounded-[44px] bg-tinta p-2.5 text-left shadow-[var(--sombra-flotante)] max-sm:[zoom:0.8]">
      <div className="relative aspect-[9/19] overflow-hidden rounded-[36px] bg-papel">
        <span className="absolute top-2.5 left-1/2 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-tinta" />
        <div className="h-full px-4 pt-12 pb-24 text-[13px] leading-snug">{children}</div>
        <div className="absolute inset-x-3 bottom-3 flex rounded-2xl border border-regla bg-hoja p-1">
          {BARRA.map((b, i) => (
            <span key={b.texto} className={cn('flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold text-tinta/70', i === activa && 'bg-accion-suave text-accion')}>
              <b.icono className="size-4" aria-hidden />
              {b.texto}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const Etiqueta = ({ children, ok = false }: { children: ReactNode; ok?: boolean }) => (
  <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-semibold', ok ? 'bg-ok-suave text-ok' : 'bg-accion-suave text-accion')}>{children}</span>
);

/**
 * El conteo de la caja de ejemplo: 30 mandarinas. Los colores de las etapas solo viven acá, en el análisis.
 * Como en la app, el moho no es una etapa sino un defecto: va aparte, en una etiqueta.
 */
const CONTEO = [
  { n: 4, nombre: 'Verde', color: 'bg-verde' },
  { n: 18, nombre: 'En punto', color: 'bg-punto' },
  { n: 8, nombre: 'Madura', color: 'bg-madura' },
];
const DEFECTOS_CAJA = [{ n: 2, nombre: 'Moho' }];

/**
 * Las pantallas de muestra, en el orden de MOMENTOS: la de la casera y la de quien recibe.
 * Textos tal como están en la app (`i18n.tsx`). Puestos, kilos y convenios de ejemplo.
 */
const PANTALLAS: { casera: () => ReactNode; recibe: () => ReactNode; barraCasera: number }[] = [
  {
    barraCasera: 0,
    casera: () => (
      <>
        <p className="text-xs text-tinta/70">Puesto 112 · Mandarinas</p>
        <p className="font-titular text-xl font-extrabold">Tu caja que sobró.</p>
        <img src="/ejemplos/mandarinas.jpg" alt="" width={240} height={110} className="mt-3 h-24 w-full rounded-xl object-cover" />
        <div className="mt-3 flex h-2.5 overflow-hidden rounded-full">
          {CONTEO.map((c) => (
            <span key={c.nombre} className={c.color} style={{ flexGrow: c.n }} />
          ))}
        </div>
        <p className="mt-1.5 text-[11px] text-tinta/70">{CONTEO.map((c) => `${c.n} ${c.nombre}`).join(' · ')}</p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {DEFECTOS_CAJA.map((d) => (
            <span key={d.nombre} className="rounded-full bg-alerta-suave px-2 py-0.5 text-[11px] font-semibold text-alerta">
              {d.nombre} · {d.n}
            </span>
          ))}
        </div>
        <div className="mt-3 rounded-xl bg-alerta-suave p-2.5 text-[12px] text-tinta">
          2 unidades tienen moho. Sácalas de la caja y toma otra foto: así lo demás puede ir a personas o a animales.
        </div>
        <p className="mt-2 text-[12px] text-tinta/70">1 caja · 18 kg · Aguanta unos días</p>
      </>
    ),
    recibe: () => (
      <>
        <p className="font-titular text-xl font-extrabold">Lotes para ti.</p>
        <p className="mt-1 text-[12px] text-tinta/70">Acepta lo que te sirve. Lo que no, pasa al siguiente convenio.</p>
        <div className="mt-6 grid place-items-center gap-2 rounded-2xl border border-dashed border-regla bg-hoja px-4 py-8 text-center">
          <DoodleIcon name="inbox" size={32} className="text-tinta/70" />
          <p className="text-tinta/70">No hay lotes para ti ahora. Te avisamos cuando llegue uno.</p>
        </div>
      </>
    ),
  },
  {
    barraCasera: 0,
    casera: () => (
      <>
        <p className="text-xs text-tinta/70">Otra foto · 28 mandarinas, sin moho</p>
        <p className="font-titular text-xl font-extrabold">¿A quién le sirve?</p>
        <div className="mt-3 rounded-xl border-2 border-accion bg-hoja p-2.5">
          <p className="text-[11px] font-semibold text-accion">Recomendado · Personas</p>
          <p className="font-titular text-base font-extrabold">Banco de alimentos</p>
          <p className="text-[11px] text-tinta/70">sin pago</p>
        </div>
        <p className="mt-3 text-[11px] font-semibold text-tinta/70">Si no responde, pasa a</p>
        <ul className="mt-1 divide-y divide-regla rounded-xl border border-regla bg-hoja">
          {[
            ['Comedor popular · Personas', 'sin pago'],
            ['Criadero de cerdos · Animales', 'te paga Bs 5'],
          ].map(([n, p]) => (
            <li key={n} className="flex items-center justify-between gap-2 px-2.5 py-2 text-[12px]">
              <span className="truncate">{n}</span>
              <span className="shrink-0 text-tinta/70">{p}</span>
            </li>
          ))}
        </ul>
        <span className="mt-3 flex min-h-10 items-center justify-center rounded-xl bg-accion text-[13px] font-semibold text-white shadow-[inset_0_-3px_0_0_rgb(0_0_0/0.28)]">
          Confirmar y avisar
        </span>
      </>
    ),
    recibe: () => (
      <>
        <p className="font-titular text-xl font-extrabold">Lotes para ti.</p>
        <div className="mt-3 overflow-hidden rounded-2xl border border-regla bg-hoja">
          <img src="/ejemplos/mandarinas.jpg" alt="" width={240} height={96} className="h-20 w-full object-cover" />
          <div className="p-2.5">
            <div className="flex items-center justify-between gap-2">
              <Etiqueta>Ofrecido</Etiqueta>
              <span className="text-[11px] text-tinta/70">responde en 14:20</span>
            </div>
            <p className="mt-1.5 font-semibold">Puesto 112 · Mandarinas</p>
            <p className="text-[12px] text-tinta/70">18 kg · 1 caja</p>
            <p className="mt-2 text-[11px] text-tinta/70">Revisamos solo por el aspecto: mira la fruta antes de repartirla.</p>
            <div className="mt-2.5 flex gap-1.5">
              <span className="flex min-h-9 flex-1 items-center justify-center rounded-xl border-2 border-tinta/15 text-[12px] font-semibold">No me sirve</span>
              <span className="flex min-h-9 flex-1 items-center justify-center rounded-xl bg-accion text-[12px] font-semibold text-white">Aceptar</span>
            </div>
          </div>
        </div>
      </>
    ),
  },
  {
    barraCasera: 1,
    casera: () => (
      <>
        <p className="font-titular text-xl font-extrabold">Tus lotes de hoy.</p>
        <div className="mt-3 rounded-2xl border border-regla bg-hoja p-2.5">
          <div className="flex items-center justify-between gap-2">
            <Etiqueta ok>Aceptado</Etiqueta>
            <span className="text-[11px] text-tinta/70">Puesto 112</span>
          </div>
          <p className="mt-1.5 font-semibold">Mandarinas · 18 kg</p>
          <p className="text-[12px] text-tinta/70">→ Banco de alimentos · Personas</p>
          <p className="mt-1 text-[12px] text-tinta/70">Recoge 16:00–18:00</p>
        </div>
      </>
    ),
    recibe: () => (
      <>
        <p className="font-titular text-xl font-extrabold">Para recoger hoy</p>
        <div className="mt-3 rounded-xl bg-ok-suave p-2.5">
          <p className="text-[12px] font-semibold text-ok">Ya vale el viaje · 63 kg</p>
          <span className="mt-1.5 block h-2 rounded-full bg-ok" />
        </div>
        <ul className="mt-3 divide-y divide-regla rounded-xl border border-regla bg-hoja">
          {[
            ['Puesto 12', '14 kg'],
            ['Puesto 27', '9 kg'],
            ['Puesto 31', '22 kg'],
            ['Puesto 112', '18 kg'],
          ].map(([p, k]) => (
            <li key={p} className="flex justify-between px-2.5 py-2 text-[12px]">
              <span>{p}</span>
              <span className="text-tinta/70">{k}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[11px] text-tinta/70">Recoge 16:00–18:00 · Cupo de hoy: 63 / 300 kg</p>
      </>
    ),
  },
];

/**
 * Las dos historias: una sola fila de momentos y dos celulares, el de la casera y el de quien
 * recibe, que cambian juntos. Mientras se ve, da una sola vuelta: el subrayado del momento se
 * dibuja lento (7 s) y al terminar pasa al siguiente; al pasar el puntero o el foco, se pausa.
 * Sin puntero no rota. En el celular, la fila queda fija arriba mientras se bajan los dos bloques.
 */
function Historias() {
  const seccion = useRef<HTMLElement>(null);
  const lista = useRef<HTMLDivElement>(null);
  const [actual, setActual] = useState(0);
  // Sin puntero (celular, tableta) no se puede pausar al pasar por encima: ahí no rota.
  const [fijada, setFijada] = useState(() => matchMedia('(hover: none)').matches);
  const [visible, setVisible] = useState(false);
  const [pausada, setPausada] = useState(false);
  const n = MOMENTOS.length;

  useEffect(() => {
    const el = seccion.current;
    if (!el) return;
    const o = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    o.observe(el);
    return () => o.disconnect();
  }, []);

  const elegir = (i: number) => {
    setActual(i);
    setFijada(true);
  };

  // Después del último, vuelve al primero y se queda.
  const avanzar = () => {
    if (actual < n - 1) return setActual(actual + 1);
    setActual(0);
    setFijada(true);
  };

  // Los momentos se recorren con las flechas, Inicio y Fin.
  const teclas = (e: KeyboardEvent<HTMLDivElement>) => {
    const siguiente = (actual + 1) % n;
    const anterior = (actual - 1 + n) % n;
    const destino = ({ ArrowDown: siguiente, ArrowRight: siguiente, ArrowUp: anterior, ArrowLeft: anterior, Home: 0, End: n - 1 } as Record<string, number>)[e.key];
    if (destino === undefined) return;
    e.preventDefault();
    elegir(destino);
    (lista.current?.children[destino] as HTMLElement | undefined)?.focus();
  };

  const pantalla = PANTALLAS[actual];
  const entrar = { animation: 'entrar 0.5s cubic-bezier(0.22, 1, 0.36, 1) both' };

  return (
    <section
      ref={seccion}
      id="historias"
      className="scroll-mt-24 px-4 pt-20 sm:px-6 sm:pt-24"
      onPointerEnter={() => setPausada(true)}
      onPointerLeave={() => setPausada(false)}
      onFocus={() => setPausada(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setPausada(false)}
    >
      <h2 className="titular mx-auto max-w-[20ch] text-center text-[clamp(2.1rem,5vw,3.4rem)]">
        El mismo lote, visto desde los <Subrayado>dos lados</Subrayado>
      </h2>

      {/* La fila de momentos. En el celular queda fija debajo de la cabecera. */}
      <div className="sticky top-[78px] z-20 -mx-4 mt-10 bg-crema/90 px-4 backdrop-blur-md sm:mt-12 lg:static lg:mx-0 lg:bg-transparent lg:px-0 lg:backdrop-blur-none">
        <div ref={lista} role="tablist" aria-label="Momentos" onKeyDown={teclas} className="mx-auto flex max-w-[640px] justify-center gap-x-6 sm:gap-x-10">
          {MOMENTOS.map((m, i) => {
            const activa = actual === i;
            return (
              <button
                key={m.nombre}
                type="button"
                role="tab"
                id={`momento-${i}`}
                aria-selected={activa}
                aria-controls="detalle-momento"
                tabIndex={activa ? 0 : -1}
                onClick={() => elegir(i)}
                className={cn('flex min-h-12 items-center transition-colors', activa ? 'text-tinta' : 'text-tinta/70 hover:text-tinta')}
              >
                <span className="titular relative text-[clamp(1.2rem,1.9vw,1.5rem)]">
                  {m.nombre}
                  <svg viewBox="0 0 200 14" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-[0.2em] h-[0.2em] w-full overflow-visible" aria-hidden="true">
                    {activa ? (
                      <path
                        // Una `key` nueva lo vuelve a dibujar: al cambiar de momento o al elegirlo a mano.
                        key={`${i}-${fijada}`}
                        d="M3 9C50 3 120 2 197 6"
                        pathLength={1}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeLinecap="round"
                        style={{
                          strokeDasharray: 1,
                          animation: fijada ? 'trazar 0.8s cubic-bezier(0.22, 1, 0.36, 1) both' : 'trazar 7s linear both',
                          animationPlayState: fijada || (visible && !pausada) ? 'running' : 'paused',
                        }}
                        onAnimationEnd={() => !fijada && avanzar()}
                      />
                    ) : null}
                  </svg>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div id="detalle-momento" role="tabpanel" aria-labelledby={`momento-${actual}`} className="mx-auto mt-8 grid max-w-[1100px] gap-6 sm:mt-10 lg:grid-cols-2">
        {(['casera', 'recibe'] as const).map((lado) => {
          const casera = lado === 'casera';
          return (
            <div key={lado} className={cn('flex flex-col items-center rounded-[32px] px-5 py-8 text-center sm:px-10 sm:py-10', casera ? 'bg-casera' : 'bg-recibe')}>
              <h3 className="titular text-[clamp(1.6rem,3vw,2.2rem)]">{casera ? 'Si vendes en el Abasto' : 'Si recibes fruta'}</h3>
              {/* El mismo alto en los dos bloques (dos renglones): así los celulares quedan a la par. */}
              <p className="mt-2 max-w-[34ch] text-tinta/70 lg:min-h-12">{casera ? 'Al cierre, con una mano y sin señal.' : 'Bancos de alimentos, comedores, criaderos, lecherías y compost.'}</p>
              <div className="mt-8">
                <Celular activa={casera ? pantalla.barraCasera : 2}>
                  <div key={actual} className="h-full" style={entrar}>
                    {casera ? pantalla.casera() : pantalla.recibe()}
                  </div>
                </Celular>
              </div>
              <p key={actual} className="mt-8 min-h-[3em] max-w-[34ch] text-tinta/70" style={entrar}>
                {MOMENTOS[actual][lado]}
              </p>
              <a href={casera ? '#/' : '#empezar'} className="mt-5 inline-flex min-h-12 items-center gap-1.5 rounded-full bg-tinta px-5 text-[15px] font-medium text-crema">
                {casera ? (
                  <>
                    Probar la app <ArrowUpRight className="size-4" />
                  </>
                ) : (
                  <>
                    Quiero recibir fruta <ArrowDown className="size-4" />
                  </>
                )}
              </a>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-center text-sm text-tinta/70">Pantallas, puestos, kilos y convenios de ejemplo, sin contacto.</p>
    </section>
  );
}

/* ---- A dónde va: la escalera -------------------------------------------- */

const ESCALONES: { icono: string; nombre: string; quienes: string; recibe: string; nunca: string; ojo: string; cascada?: string }[] = [
  {
    icono: 'users',
    nombre: 'Personas',
    quienes: 'Bancos de alimentos y comedores. No pagan.',
    recibe: 'Fruta verde, en punto o madura, sin moho.',
    nunca: 'Fruta pasada ni con moho. Con golpes, hasta el 20 % del lote (cifra por confirmar).',
    ojo: 'Revisamos solo por el aspecto: mira la fruta antes de repartirla. La entrega va con acta del convenio.',
  },
  {
    icono: 'paw-print',
    nombre: 'Animales',
    quienes: 'Criaderos y lecherías. Pagan un precio fijo por kilo, acordado en el convenio.',
    recibe: 'Lo que no fue a personas, sin moho.',
    nunca: 'Tomate verde, por la tomatina y la solanina. A los cerdos, nada de restos de comida con carne: solo residuo vegetal separado en el puesto.',
    ojo: 'Cítricos en poca cantidad. A las vacas, cortados, de a poco, con forraje y nunca a libre acceso.',
    cascada: '¿no puede ir a personas, o nadie la recibe a tiempo? baja un escalón',
  },
  {
    icono: 'potted-plant',
    nombre: 'Compost',
    quienes: 'Lombricultura del mercado y planta municipal. No pagan.',
    recibe: 'Lo que tiene moho o está podrido, y lo que nadie más recibe.',
    nunca: 'Cítricos a la lombricultura. Bolsas ni etiquetas: va mezclado con material seco.',
    ojo: 'En nuestra propuesta, la planta municipal (7 t por día, según Swisscontact) cierra la ruta: ningún lote se queda sin destino.',
    cascada: '¿tampoco? va al compost',
  },
];

/** El desfase de cada escalón en la pantalla grande: bajan de izquierda a derecha. */
const BAJADA = ['', 'lg:mt-[88px]', 'lg:mt-[176px]'];

/**
 * A dónde va la fruta: la escalera personas → animales → compost, con las reglas de seguridad
 * a la vista. Cada escalón es una tabla dibujada a mano con su texto apoyado encima.
 */
function ADondeVa() {
  return (
    <section id="a-donde-va" className="scroll-mt-24 overflow-x-clip px-4 pt-20 sm:px-6 sm:pt-24">
      <div className="mx-auto max-w-[1100px]">
        <h2 className="titular max-w-[18ch] text-balance text-[clamp(2.1rem,5vw,3.4rem)]">
          A dónde va la fruta, y a dónde <Subrayado>nunca</Subrayado>
        </h2>
        <p className="mt-4 max-w-[40ch] text-lg text-tinta/70">Bajamos un escalón solo cuando el de arriba no puede recibirla.</p>

        <ol className="mt-12 grid gap-10 sm:mt-14 lg:mt-20 lg:grid-cols-3 lg:gap-8">
          {ESCALONES.map((e, i) => (
            <li key={e.nombre} className={cn('relative', BAJADA[i], i === 1 && 'pl-4 lg:pl-0', i === 2 && 'pl-8 lg:pl-0')}>
              {/* En la pantalla grande, la frase va encima de su tabla sin empujarla: los escalones bajan parejo. */}
              {e.cascada ? <p className="mb-3 font-mano text-xl leading-tight text-tinta/70 lg:absolute lg:bottom-full lg:mb-2">↘ {e.cascada}</p> : null}
              {/* La tabla del escalón, a mano. */}
              <svg viewBox="0 0 300 12" preserveAspectRatio="none" className="h-3 w-full text-tinta" style={{ filter: 'url(#temblor)' }} aria-hidden="true">
                <path d="M2 7C60 3 140 9 200 5S280 6 298 6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
              <h3 className="mt-4 flex items-center gap-2 titular text-[clamp(1.5rem,2.4vw,1.9rem)]">
                <DoodleIcon name={e.icono} boilId="temblor" size={30} className="shrink-0" />
                {e.nombre}
              </h3>
              <p className="mt-2 text-tinta/70">{e.quienes}</p>
              <dl className="mt-4 space-y-3 text-[15px] leading-snug">
                <div>
                  <dt className="font-semibold">Recibe</dt>
                  <dd className="text-tinta/70">{e.recibe}</dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 font-bold">
                    <DoodleIcon name="warning" size={18} className="shrink-0" />
                    Nunca
                  </dt>
                  <dd className="text-tinta/70">{e.nunca}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Ojo</dt>
                  <dd className="text-tinta/70">{e.ojo}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>

        <div className="mt-12 flex flex-col items-start gap-6 sm:flex-row sm:items-end sm:justify-between">
          <p className="flex max-w-[52ch] items-start gap-3 text-tinta/70">
            <DoodleIcon name="shield-check" boilId="temblor" size={28} className="shrink-0 text-tinta" />
            Estas reglas están escritas con su fuente: no las decide la IA. Falta revisarlas con un veterinario y con el SENASAG.
          </p>
          <DibujoAbierto nombre="petting" acento="var(--recibe)" className="w-[160px] shrink-0 self-end sm:w-[200px]" />
        </div>
      </div>
    </section>
  );
}

/* ---- Preguntas ---------------------------------------------------------- */

/** El correo de contacto. De ejemplo: cambiarlo por el del equipo. */
const CONTACTO = 'mailto:hola@ejemplo.com';

const PREGUNTAS: { lado: Lado; titulo: string; lista: [string, string][] }[] = [
  {
    lado: 'casera',
    titulo: 'Si vendes',
    lista: [
      ['¿Me cuesta algo?', 'No. Para ti es gratis y no tienes que registrarte: solo te pedimos el número de tu puesto, una vez. Cómo se sostiene todavía es una propuesta.'],
      ['¿Funciona sin internet?', 'Sí. La foto se revisa en tu teléfono. La señal hace falta solo para avisar a quien recibe; si no hay, guardamos el lote y avisamos cuando vuelva.'],
      [
        '¿Me pagan por la fruta?',
        'Depende de a dónde vaya. Los criaderos y las lecherías pagan un precio fijo por kilo, acordado en el convenio. Los bancos de alimentos, los comedores y el compost no pagan. Antes de confirmar ves cuánto paga cada uno.',
      ],
      ['¿Y si se equivoca con una fruta?', 'Cuando no estamos seguros, te pedimos revisarla. La corriges con un toque o con la voz. Revisamos solo por el aspecto: no reemplaza las normas sanitarias.'],
    ],
  },
  {
    lado: 'recibe',
    titulo: 'Si recibes',
    lista: [
      ['¿Cómo me sumo?', 'Déjanos tu correo al final de la página. Es una demo: todavía no hay convenios firmados y el correo no se guarda.'],
      [
        '¿Cómo sé en qué estado viene la fruta?',
        'Cada lote llega con su foto, los kilos y cuántas frutas están verdes, en punto, maduras o pasadas. Lo revisamos solo por el aspecto: mira la fruta antes de repartirla.',
      ],
      ['¿Tengo que ir por una sola caja?', 'No. Cada convenio tiene un mínimo de kilos por viaje: ves cuánto se juntó entre los puestos y sales cuando vale el viaje.'],
      ['¿Y si un lote no me sirve?', 'Tocas «No me sirve» y dices por qué. El lote pasa al siguiente, y con cada respuesta aprendemos qué te sirve.'],
      ['¿Quién decide qué puede comer un animal?', 'Reglas escritas, con su fuente, no la IA. Las vamos a revisar con un veterinario y con el SENASAG.'],
    ],
  },
];

/** Preguntas: el titular fijo a un lado en la PC y las respuestas que se abren, en dos grupos. */
function Preguntas() {
  return (
    <section id="preguntas" className="scroll-mt-24 px-4 pt-20 sm:px-6 sm:pt-24">
      <div className="mx-auto grid max-w-[1100px] gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="titular max-w-[12ch] text-[clamp(2.1rem,5vw,3.4rem)]">
            Lo que suelen <Subrayado>preguntar</Subrayado>
          </h2>
          <p className="mt-4 max-w-[30ch] text-tinta/70">
            ¿Te falta algo?{' '}
            <a href={CONTACTO} className="underline decoration-tinta/30 underline-offset-4 hover:text-tinta">
              Escríbenos
            </a>
            .
          </p>
          <FotoPegada foto="verduras" giro={-2} className="mt-10 hidden w-[240px] lg:block" />
        </div>
        <div className="space-y-12">
          {PREGUNTAS.map((g) => (
            <div key={g.lado}>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-tinta/70">
                <span className={cn('h-1.5 w-6 rounded-full', g.lado === 'casera' ? 'bg-casera' : 'bg-recibe')} aria-hidden="true" />
                {g.titulo}
              </h3>
              <div className="mt-3">
                {g.lista.map(([p, r]) => (
                  <details key={p} className="group border-t border-tinta/12 last:border-b">
                    <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-5 text-xl font-medium tracking-[-0.02em] [&::-webkit-details-marker]:hidden">
                      {p}
                      <span
                        className={cn(
                          'grid size-10 shrink-0 place-items-center rounded-full bg-boton-suave transition-[transform,background-color] duration-300 group-open:rotate-45',
                          g.lado === 'casera' ? 'group-open:bg-casera' : 'group-open:bg-recibe',
                        )}
                      >
                        <Plus className="size-5" />
                      </span>
                    </summary>
                    <p className="max-w-[60ch] pb-6 text-lg text-tinta/70">{r}</p>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---- El cierre ---------------------------------------------------------- */

const QUE_RECIBE = ['Personas', 'Animales', 'Compost'];

/** El formulario de quien recibe. Todavía no guarda nada, y lo dice. */
function Formulario() {
  const [estado, setEstado] = useState<'reposo' | 'error' | 'enviado'>('reposo');
  const campo = useRef<HTMLInputElement>(null);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(campo.current?.value.trim() ?? '')) {
      setEstado('error');
      campo.current?.focus();
      return;
    }
    setEstado('enviado');
  };

  return (
    <form id="empezar" noValidate onSubmit={enviar} className="scroll-mt-28">
      <fieldset>
        <legend className="text-[15px] font-medium text-crema">¿Qué recibes? (opcional)</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {QUE_RECIBE.map((q) => (
            <label key={q} className="relative">
              <input type="checkbox" name="recibe" value={q} className="peer sr-only" />
              <span className="flex min-h-12 cursor-pointer items-center rounded-full border-2 border-crema/30 px-4 text-[15px] text-crema transition peer-checked:border-recibe peer-checked:bg-recibe peer-checked:text-tinta peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-crema">
                {q}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <label htmlFor="correo" className="mt-5 block text-[15px] font-medium text-crema">
        Correo de tu comedor, criadero o compost
      </label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input
          ref={campo}
          id="correo"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="nombre@correo.com"
          aria-invalid={estado === 'error'}
          aria-describedby="mensaje-correo"
          onInput={() => estado !== 'reposo' && setEstado('reposo')}
          className="min-h-12 min-w-0 flex-1 rounded-full bg-hoja px-5 text-base text-tinta outline-none placeholder:text-tinta/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crema"
        />
        <button type="submit" className="flex min-h-12 shrink-0 items-center justify-center rounded-full bg-recibe px-6 text-[15px] font-semibold text-tinta">
          {estado === 'enviado' ? '¡Gracias!' : 'Quiero recibir fruta'}
        </button>
      </div>
      <p id="mensaje-correo" className="mt-3 flex items-start gap-2 text-sm text-crema/70" aria-live="polite">
        {estado === 'error' ? (
          <>
            <DoodleIcon name="warning" size={18} className="shrink-0 text-crema" />
            <span className="text-crema">Revisa el correo: le falta la @ o lo que va después.</span>
          </>
        ) : estado === 'enviado' ? (
          'Listo. Como es una demo, tu correo no se guardó.'
        ) : (
          'Es una demo: todavía no guardamos tu correo.'
        )}
      </p>
    </form>
  );
}

/** El cierre: la franja oscura con las dos puertas otra vez, y alguien que sale corriendo a empezar. */
function Cierre() {
  return (
    <section className="px-2 pt-20 pb-6 sm:px-4 sm:pt-24">
      <div className="mx-auto max-w-[1800px] rounded-[32px] bg-tinta px-6 py-12 text-crema sm:px-14 sm:py-16 lg:px-24 lg:py-20">
        <div className="mx-auto max-w-[1100px]">
          <div className="flex flex-col-reverse items-start justify-between gap-6 sm:flex-row sm:items-center">
            <h2 className="titular max-w-[16ch] text-[clamp(2.2rem,5vw,3.6rem)]">
              La caja que sobra hoy ya tiene <Subrayado>destino</Subrayado>.
            </h2>
            {/* Directo sobre la tinta: trazo crema y camisa mandarina, a pleno. Corre hacia los botones. */}
            <DibujoAbierto nombre="sprinting" acento="var(--casera)" trazo="var(--crema)" className="w-[220px] shrink-0 -scale-x-100 self-end sm:w-[280px] sm:self-auto lg:w-[340px]" />
          </div>

          <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:gap-0">
            <div className="lg:pr-12">
              <h3 className="titular text-[clamp(1.5rem,2.4vw,1.9rem)]">Si vendes</h3>
              <p className="mt-2 max-w-[34ch] text-crema/70">Toma la foto de tu caja al cierre. Te decimos a quién le sirve.</p>
              <a href="#/" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-casera px-6 text-base font-semibold text-tinta">
                Probar la app <ArrowUpRight className="size-5" />
              </a>
            </div>
            <div className="border-t border-crema/20 pt-10 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
              <h3 className="titular text-[clamp(1.5rem,2.4vw,1.9rem)]">Si recibes</h3>
              <div className="mt-4">
                <Formulario />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Pie() {
  const enlace = 'underline decoration-tinta/30 underline-offset-4 hover:text-tinta';
  return (
    <footer className="px-4 pt-10 pb-12 sm:px-6">
      <div className="mx-auto flex max-w-[1100px] flex-col gap-6 text-sm text-tinta/70 sm:flex-row sm:items-start sm:justify-between">
        <Logo nombreSiempre />
        <p className="max-w-[70ch]">
          Pantallas, puestos, kilos y convenios de ejemplo, sin contacto. Fotos del Mercado Abasto de Santa Cruz: Wawitasny7, Wikimedia Commons,{' '}
          <a href={LICENCIA} className={enlace}>
            CC BY-SA 4.0
          </a>
          , recortadas (
          {Object.values(FOTOS).map((f, i) => (
            <span key={f.ficha}>
              {i > 0 ? ', ' : ''}
              <a href={f.ficha} className={enlace}>
                ficha {i + 1}
              </a>
            </span>
          ))}
          ). Dibujos de{' '}
          <a href="https://www.opendoodles.com" className={enlace}>
            Open Doodles
          </a>{' '}
          (CC0) e íconos de{' '}
          <a href="https://doodle.oreoui.com" className={enlace}>
            Oreo Doodle Icons
          </a>{' '}
          (MIT).
        </p>
      </div>
    </footer>
  );
}

/** La portada entera, con su cabecera y su scroll. Todo va dentro de `.margen`, que le da sus colores. */
export function Portada() {
  // La portada se carga aparte: si se llegó con una sección en la dirección (`#preguntas`), el
  // navegador la buscó antes de que existiera. Se baja a ella al montar.
  useEffect(() => {
    const id = location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <div className="margen min-h-dvh">
      <FiltroMadera />
      <ScrollSuave />
      <Cabecera />
      <main>
        <Entrada />
        <Separador />
        <Video />
        <Separador />
        <ComoFunciona />
        <Separador />
        <Historias />
        <Separador />
        <ADondeVa />
        <Separador />
        <Preguntas />
        <Separador />
        <Cierre />
        <Pie />
      </main>
    </div>
  );
}
