import { useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import QRCode from 'qrcode';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { DibujoAbierto, NotaAMano, Subrayado } from '@/componentes/AMano';
import { cn } from '@/lib/utils';
import { Celular, FotoPegada, PANTALLAS } from '@/portada/Portada';

/*
 * Las diapositivas de la final, en el orden del pitch (`docs/pitch.md`). Cada una responde a un
 * criterio de la rúbrica (`docs/rubrica.md`); el criterio va en el comentario. Las cifras salen
 * de `docs/fuentes.md`, `docs/entrenamiento-ia/README.md`, `PRD.md` §22–23 y `src/economia.ts`:
 * lo no comprobado lleva [SUPUESTO] también en pantalla.
 */

/** Dónde poner el video de la demo: `public/presentacion/demo.mp4` (y su portada, `demo.jpg`). */
const VIDEO_DEMO = '/presentacion/demo.mp4';
const PORTADA_DEMO = '/presentacion/demo.jpg';
const APP = 'remate-abasto.vercel.app';

type Props = { activa: boolean };

/* ---- Piezas ------------------------------------------------------------- */

function Hoja({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('absolute inset-0 px-24 pt-20 pb-24', className)}>{children}</div>;
}

function Ceja({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p data-entra className={cn('text-[22px] font-medium text-tinta/70', className)}>
      {children}
    </p>
  );
}

function Titular({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h2 data-entra className={cn('titular mt-3 max-w-[22ch] text-[68px] text-balance', className)}>
      {children}
    </h2>
  );
}

function Fuente({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p data-entra className={cn('text-[17px] leading-snug text-tinta/70', className)}>
      {children}
    </p>
  );
}

/** Un número grande que cuenta al entrar. */
function Cifra({ valor, decimales = 0, sufijo = '', className }: { valor: number; decimales?: number; sufijo?: string; className?: string }) {
  return (
    <span className={cn('titular tabular-nums', className)}>
      <span data-cuenta={valor} data-decimales={decimales}>
        {valor.toLocaleString('es-BO', { minimumFractionDigits: decimales })}
      </span>
      {sufijo}
    </span>
  );
}

/** «IA» o «Sin IA», al lado de cada pieza. */
function Marca({ ia }: { ia: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex h-8 shrink-0 items-center rounded-full px-3 text-[16px] font-semibold',
        ia ? 'bg-tinta text-crema' : 'border-2 border-tinta/30 text-tinta',
      )}
    >
      {ia ? 'IA' : 'Sin IA'}
    </span>
  );
}

/** La línea a mano que separa filas: tiembla y se dibuja al entrar. */
function Raya({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1000 12" preserveAspectRatio="none" className={cn('h-3 w-full text-tinta/35', className)} style={{ filter: 'url(#temblor)' }} aria-hidden="true">
      <path data-trazo d="M2 7C160 3 330 10 500 6S800 3 998 6" pathLength={1} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeDasharray: 1 }} />
    </svg>
  );
}

/** Una flecha a mano, de izquierda a derecha. */
function Flecha({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 40" className={cn('h-10 w-[120px] text-tinta', className)} style={{ filter: 'url(#temblor)' }} aria-hidden="true">
      <path data-trazo d="M4 22C30 14 70 28 108 18" pathLength={1} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" style={{ strokeDasharray: 1 }} />
      <path d="M94 8l16 10-14 12" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ---- 1. Portada --------------------------------------------------------- */

function Portada(_: Props) {
  return (
    <Hoja className="flex flex-col items-center justify-center text-center">
      <div className="resplandor absolute inset-x-0 top-[30%] h-[80%]" aria-hidden="true" />
      <p data-entra className="relative text-[22px] font-medium text-tinta/70">
        National Tech Hackathon Bolivia 2026 · Final Nacional · «De la basura al recurso»
      </p>
      <h1 data-entra className="titular relative mt-8 max-w-[15ch] text-[104px]">
        La fruta que sobra en el Abasto, a quien la <Subrayado>aprovecha</Subrayado>.
      </h1>
      <p data-entra className="relative mt-10 max-w-[44ch] text-[30px] leading-snug text-tinta/70">
        <b className="font-semibold text-tinta">Rescate del Abasto.</b> Una foto de la caja al cierre, y la mandamos a personas, animales o compost.
      </p>
      <DibujoAbierto nombre="casera-puesto" acento="var(--casera)" className="absolute bottom-6 left-10 w-[330px]" />
      <DibujoAbierto nombre="plant" acento="var(--recibe)" className="absolute right-10 bottom-6 w-[290px]" />
      <p data-entra className="absolute bottom-10 left-1/2 -translate-x-1/2 text-[20px] text-tinta/70">
        Equipo de Santa Cruz de la Sierra
      </p>
    </Hoja>
  );
}

/* ---- 2. El problema (C: comprensión y alineación) ------------------------ */

function Problema(_: Props) {
  return (
    <Hoja>
      <Ceja>El problema</Ceja>
      <Titular className="max-w-[24ch]">
        Más de la mitad de la basura es comida, y casi nada se <Subrayado>aprovecha</Subrayado>.
      </Titular>
      <div className="mt-10 grid grid-cols-[1fr_1fr_360px] items-start gap-14">
        <div data-entra>
          <Cifra valor={59.5} decimales={1} sufijo=" %" className="block text-[120px]" />
          <p className="mt-3 max-w-[18ch] text-[28px] leading-snug text-tinta/70">de los residuos de Bolivia es orgánico.</p>
        </div>
        <div data-entra>
          <Cifra valor={0.2} decimales={1} sufijo=" %" className="block text-[120px]" />
          <p className="mt-3 max-w-[18ch] text-[28px] leading-snug text-tinta/70">de esos orgánicos se aprovecha. Lo demás va al botadero o al relleno.</p>
        </div>
        <div data-entra className="relative -mt-28">
          <FotoPegada foto="puesto" giro={2} perezosa={false} className="w-[300px]" />
        </div>
      </div>
      <div data-entra className="mt-6 max-w-[54ch] rounded-[28px] bg-casera px-8 py-6 text-[26px] leading-snug">
        En el <b className="font-semibold">Nuevo Abasto</b> de Santa Cruz salen <b className="font-semibold">más de 20 t de orgánicos por día</b>. La planta municipal de compost procesa hasta <b className="font-semibold">7 t por día</b>.
      </div>
      <Fuente className="mt-5 max-w-[95ch]">
        Diagnóstico Nacional de la Gestión Integral de Residuos Sólidos, 2.ª ed. (MMAyA, dic-2025, datos de 2022) · Swisscontact, 28-abr y 14-may-2026.
      </Fuente>
      <NotaAMano className="right-[60px] bottom-[150px] rotate-[-4deg] text-[30px] text-tinta/80">antes de compostar, rescatar</NotaAMano>
    </Hoja>
  );
}

/* ---- 3. El enfoque en una línea (C y las tres preguntas del reto) -------- */

const PREGUNTAS = [
  { p: '¿Para quién?', r: 'La casera del sector frutas del Nuevo Abasto, al cierre, de pie y con una mano libre.' },
  { p: '¿Qué decisión mejora?', r: 'A quién le sirve cada caja que sobra, en vez de botarla al contenedor.' },
  { p: '¿Cómo se sabe que funciona?', r: 'La red acierta la madurez en el 89 % de 2.199 fotos que no vio (44 % sin IA). El ordenador, en una simulación de 300 lotes.' },
];

function Enfoque(_: Props) {
  return (
    <Hoja>
      <Ceja>Nuestro enfoque, en una línea</Ceja>
      <p data-entra className="titular mt-6 max-w-[31ch] text-[56px] leading-[1.18]">
        Ayudamos a la <span className="box-decoration-clone bg-[linear-gradient(transparent_52%,var(--casera)_52%)] px-1">casera del Nuevo Abasto</span> a decidir a quién mandar la caja que le sobró al
        cierre (personas, animales o compost), y lo comprobamos con <span className="box-decoration-clone bg-[linear-gradient(transparent_52%,var(--recibe)_52%)] px-1">una red medida en fotos que no vio</span>.
      </p>
      <dl className="mt-12 grid grid-cols-3 gap-12">
        {PREGUNTAS.map((q) => (
          <div key={q.p} data-entra>
            <Raya />
            <dt className="titular mt-5 text-[32px]">{q.p}</dt>
            <dd className="mt-3 text-[24px] leading-snug text-tinta/70">{q.r}</dd>
          </div>
        ))}
      </dl>
    </Hoja>
  );
}

/* ---- 4. Cómo funciona (A: el flujo completo) ---------------------------- */

const PASOS = [
  { titulo: 'Foto de la caja', texto: 'Al cierre, en el puesto. Sin cuenta.', icono: 'camera' },
  { titulo: 'Vemos cada fruta', texto: 'Cuántas, cómo está cada una y si tiene un defecto. En el teléfono, sin internet.', icono: 'eye' },
  { titulo: 'A quién le sirve', texto: 'Personas, animales o compost, con su porqué. Lo oye en voz alta y confirma ella.', icono: 'users' },
  { titulo: 'El convenio responde', texto: 'Acepta o dice por qué no. Si no contesta a tiempo, el lote pasa al siguiente.', icono: 'clipboard-check' },
  { titulo: 'Pasan a recoger', texto: 'Con el puesto en el mapa. La entrega deja constancia con foto.', icono: 'map-pin' },
];

function ComoFunciona(_: Props) {
  return (
    <Hoja>
      <Ceja>Cómo funciona</Ceja>
      <Titular className="max-w-none">
        De la caja que sobra a quien la <Subrayado>recibe</Subrayado>
      </Titular>
      <div className="mt-10 grid grid-cols-[1fr_auto] gap-16">
        <ol className="relative self-start pl-14">
          <svg viewBox="0 0 24 1000" preserveAspectRatio="none" className="absolute top-3 left-2 h-[calc(100%-24px)] w-6 text-tinta" aria-hidden="true">
            <path data-trazo d="M12 0C4 120 20 240 12 360S4 600 12 720S20 900 12 1000" pathLength={1} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" style={{ strokeDasharray: 1 }} />
          </svg>
          {PASOS.map((p, i) => (
            <li key={p.titulo} data-entra className="relative pb-6 last:pb-0">
              <span className={cn('absolute top-2 -left-[52px] size-5 rounded-full border-2 border-tinta', i < 3 ? 'bg-casera' : 'bg-recibe')} aria-hidden="true" />
              <h3 className="flex items-center gap-3 titular text-[34px]">
                <DoodleIcon name={p.icono} boilId="temblor" size={34} className="shrink-0" />
                {p.titulo}
              </h3>
              <p className="mt-1 max-w-[46ch] text-[22px] leading-snug text-tinta/70">{p.texto}</p>
            </li>
          ))}
        </ol>
        <div data-entra className="relative -mt-2 flex items-start [zoom:0.86]">
          <div className="rotate-[-3deg]">
            <Celular activa={0}>{PANTALLAS[1].casera()}</Celular>
          </div>
          <div className="-ml-16 mt-24 rotate-[3deg]">
            <Celular activa={2}>{PANTALLAS[1].recibe()}</Celular>
          </div>
        </div>
      </div>
    </Hoja>
  );
}

/* ---- 5. A dónde va (E: reglas de seguridad, sin IA) ---------------------- */

const ESCALONES = [
  { icono: 'users', nombre: 'Personas', quienes: 'Bancos de alimentos y comedores', nunca: 'Fruta pasada ni con moho.' },
  { icono: 'paw-print', nombre: 'Animales', quienes: 'Criaderos y lecherías, que pagan por kilo', nunca: 'Tomate verde (solanina) ni cebolla. A los cerdos, solo residuo vegetal.' },
  { icono: 'potted-plant', nombre: 'Compost', quienes: 'Lombricultura y planta municipal', nunca: 'Cítricos a las lombrices. Lo que tiene moho va siempre aquí.' },
];

function ADondeVa(_: Props) {
  return (
    <Hoja>
      <Ceja>A dónde va</Ceja>
      <Titular className="max-w-[20ch]">
        Primero personas, después animales, al final <Subrayado>compost</Subrayado>
      </Titular>
      <ol className="mt-14 grid grid-cols-3 gap-12">
        {ESCALONES.map((e, i) => (
          <li key={e.nombre} data-entra style={{ marginTop: i * 64 }}>
            <svg viewBox="0 0 300 12" preserveAspectRatio="none" className="h-3 w-full text-tinta" style={{ filter: 'url(#temblor)' }} aria-hidden="true">
              <path data-trazo d="M2 7C60 3 140 9 200 5S280 6 298 6" pathLength={1} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeDasharray: 1 }} />
            </svg>
            <h3 className="mt-5 flex items-center gap-3 titular text-[44px]">
              <DoodleIcon name={e.icono} boilId="temblor" size={42} className="shrink-0" />
              {e.nombre}
            </h3>
            <p className="mt-2 text-[22px] text-tinta/70">{e.quienes}</p>
            <p className="mt-5 flex items-start gap-2 text-[22px] leading-snug">
              <DoodleIcon name="warning" size={24} className="mt-0.5 shrink-0" />
              <span>
                <b className="font-semibold">Nunca:</b> <span className="text-tinta/70">{e.nunca}</span>
              </span>
            </p>
          </li>
        ))}
      </ol>
      <div data-entra className="absolute right-24 bottom-24 left-24 flex items-end justify-between gap-10">
        <p className="flex max-w-[58ch] items-start gap-4 text-[24px] leading-snug">
          <DoodleIcon name="shield-check" boilId="temblor" size={36} className="shrink-0" />
          <span>
            <b className="font-semibold">Estas reglas no son IA:</b>{' '}
            <span className="text-tinta/70">
              están escritas con su fuente (Codex, FAO, Merck) para que las revise un veterinario o el SENASAG. Si nadie recibe el lote, la planta municipal lo
              recibe: ningún lote queda sin destino.
            </span>
          </span>
        </p>
        <DibujoAbierto nombre="petting" acento="var(--recibe)" className="w-[230px] shrink-0" />
      </div>
    </Hoja>
  );
}

/* ---- 6. Qué es IA y qué no (B: comparación con la alternativa sin IA, 8 pts) ---- */

const PIEZAS: { pieza: string; ia: boolean; como: string; porque: string }[] = [
  {
    pieza: 'Madurez, defectos y producto de cada fruta',
    ia: true,
    como: 'Red MobileNetV2 en el teléfono',
    porque: 'La regla de color no distingue el moho de una cáscara verde, ni un golpe de una pinta.',
  },
  { pieza: '¿La mancha existe?', ia: false, como: 'Píxeles: cuánto de la fruta está manchado', porque: 'Si los píxeles no ven mancha, no le creemos a la red.' },
  { pieza: 'Qué puede ir a dónde', ia: false, como: 'Reglas escritas, con su fuente', porque: 'A propósito: un error enferma a una persona o a un animal.' },
  {
    pieza: 'A qué convenio ofrecer primero',
    ia: true,
    como: 'Regresión logística por convenio, en el teléfono',
    porque: 'Aprende de cada sí y cada no lo que nadie declara («no recibe mandarina») y lo explica.',
  },
  { pieza: 'Kilos y vida útil', ia: false, como: 'Reglas por producto', porque: 'No hace falta IA.' },
];

function QueEsIA(_: Props) {
  return (
    <Hoja>
      <Ceja>Dónde usamos IA, y dónde no</Ceja>
      <Titular className="max-w-[24ch]">
        IA donde ve lo que una regla no ve; reglas donde un error <Subrayado>enferma</Subrayado>
      </Titular>
      <table className="mt-10 w-full text-left text-[22px] leading-snug">
        <thead>
          <tr data-entra className="text-[18px] text-tinta/70">
            <th className="pb-3 font-medium">Qué decide</th>
            <th className="pb-3 font-medium">Cómo</th>
            <th className="pb-3 font-medium">Por qué así</th>
          </tr>
        </thead>
        <tbody>
          {PIEZAS.map((p) => (
            <tr key={p.pieza} data-entra className="border-t-2 border-tinta/15 align-top">
              <td className="w-[30%] py-4 pr-6 font-semibold">{p.pieza}</td>
              <td className="w-[32%] py-4 pr-6">
                <span className="flex items-start gap-3">
                  <Marca ia={p.ia} />
                  <span className="text-tinta/80">{p.como}</span>
                </span>
              </td>
              <td className="py-4 text-tinta/70">{p.porque}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Fuente className="mt-6">No usamos modelos de lenguaje para decidir: en el camino principal no hay nada que pueda alucinar.</Fuente>
    </Hoja>
  );
}

/* ---- 7. Cómo está hecho (A: arquitectura; B: implementación, 12 pts) ---- */

function Arquitectura(_: Props) {
  return (
    <Hoja>
      <Ceja>Cómo está hecho</Ceja>
      <Titular className="max-w-[24ch]">
        La IA corre en el teléfono de la casera, <Subrayado>sin internet</Subrayado>
      </Titular>
      <div className="mt-9 grid grid-cols-[1.25fr_auto_1fr_auto_1fr] items-stretch gap-4">
        <div data-entra className="rounded-[32px] bg-casera px-8 py-7">
          <h3 className="flex items-center gap-3 titular text-[32px]">
            <DoodleIcon name="phone" boilId="temblor" size={32} /> Teléfono de la casera
          </h3>
          <ol className="mt-4 space-y-2 text-[20px] leading-snug">
            <li>
              <b className="font-semibold">Cámara</b> y controles de la foto
            </li>
            <li>
              <b className="font-semibold">Red MobileNetV2</b> de 1,7 MB (TensorFlow.js): etapa, defectos y producto por fruta
            </li>
            <li>
              <b className="font-semibold">Píxeles</b> que confirman la mancha
            </li>
            <li>
              <b className="font-semibold">Reglas de seguridad</b> y <b className="font-semibold">ordenador</b> de convenios
            </li>
            <li>Voz de ida y vuelta, en español o inglés</li>
          </ol>
        </div>
        <Flecha className="self-center" />
        <div data-entra className="rounded-[32px] bg-boton-suave px-8 py-7">
          <h3 className="flex items-center gap-3 titular text-[32px]">
            <DoodleIcon name="database" boilId="temblor" size={32} /> Servidor
          </h3>
          <ul className="mt-4 space-y-2 text-[20px] leading-snug">
            <li>Supabase: lotes y respuestas en tiempo real</li>
            <li>Seguridad por fila: solo responde quien representa al convenio</li>
            <li>Sin claves en la app ni en el repositorio</li>
          </ul>
        </div>
        <Flecha className="self-center" />
        <div data-entra className="rounded-[32px] bg-recibe px-8 py-7">
          <h3 className="flex items-center gap-3 titular text-[32px]">
            <DoodleIcon name="users" boilId="temblor" size={32} /> Convenio
          </h3>
          <ul className="mt-4 space-y-2 text-[20px] leading-snug">
            <li>Entra con Google</li>
            <li>Ve la foto, los kilos y el estado; acepta o dice por qué no</li>
            <li>Mapa 3D del mercado con cada puesto</li>
          </ul>
        </div>
      </div>
      <div data-entra className="mt-6 flex items-start gap-5 rounded-[28px] border-2 border-dashed border-tinta/25 px-8 py-5">
        <DoodleIcon name="flask" boilId="temblor" size={36} className="mt-1 shrink-0" />
        <p className="text-[20px] leading-snug">
          <b className="font-semibold">Ajuste fino en Google Colab</b> <span className="text-tinta/70">(GPU T4, 330 s):</span> MobileNetV2 preentrenada en ImageNet, tres
          salidas y dos fases, con <b className="font-semibold">14.660 imágenes públicas CC BY 4.0</b>.
          <span className="text-tinta/70"> El ordenador de convenios se reentrena solo, en milisegundos, con cada respuesta.</span>
        </p>
      </div>
    </Hoja>
  );
}

/* ---- 8. Evidencia (B: evaluación con métricas; desempate) ---------------- */

function Evidencia(_: Props) {
  return (
    <Hoja>
      <Ceja>Cómo sabemos que funciona</Ceja>
      <Titular className="max-w-[26ch]">
        Medido en <Subrayado>2.199 fotos</Subrayado> que la red nunca vio
      </Titular>
      <div className="mt-12 grid grid-cols-[1.15fr_1fr] gap-16">
        <div data-entra>
          <p className="text-[24px] font-semibold">Madurez (4 clases)</p>
          <div className="mt-5 space-y-5">
            <div>
              <div className="flex items-baseline justify-between">
                <span className="text-[22px]">Nuestra red</span>
                <Cifra valor={89} sufijo=" %" className="text-[64px]" />
              </div>
              <div className="mt-2 h-5 rounded-full bg-tinta/10">
                <div className="h-full w-[89%] rounded-full bg-tinta" />
              </div>
            </div>
            <div>
              <div className="flex items-baseline justify-between">
                <span className="text-[22px] text-tinta/70">Sin IA: decir siempre la etapa más común</span>
                <Cifra valor={44} sufijo=" %" className="text-[64px] text-tinta/70" />
              </div>
              <div className="mt-2 h-5 rounded-full bg-tinta/10">
                <div className="h-full w-[44%] rounded-full bg-tinta/40" />
              </div>
            </div>
          </div>
          <p className="mt-4 text-[18px] text-tinta/70">1.958 de 2.199 · IC 95 % de Wilson: 87,7 a 90,3 %</p>
          <div className="mt-10 grid grid-cols-2 gap-10">
            <div>
              <Cifra valor={97.7} decimales={1} sufijo=" %" className="block text-[64px]" />
              <p className="mt-1 text-[21px] leading-snug text-tinta/70">de la fruta podrida, vista (863 de 883). Marca el 16 % de las sanas.</p>
            </div>
            <div>
              <Cifra valor={99.7} decimales={1} sufijo=" %" className="block text-[64px]" />
              <p className="mt-1 text-[21px] leading-snug text-tinta/70">de acierto en el producto, entre 6 (1.846 de 1.851).</p>
            </div>
          </div>
        </div>
        <div data-entra className="rounded-[32px] bg-recibe p-9">
          <p className="text-[24px] font-semibold">En cajas de verdad</p>
          <p className="mt-2 text-[20px] leading-snug text-tinta/70">78 frutas sanas, en 3 fotos de cajas que la red no vio.</p>
          <div className="mt-8 flex items-end justify-between gap-6 border-b-2 border-tinta/15 pb-5">
            <span className="text-[22px]">Red sola</span>
            <span className="text-[22px] whitespace-nowrap">
              <Cifra valor={3} className="text-[56px]" /> sanas marcadas
            </span>
          </div>
          <div className="mt-5 flex items-end justify-between gap-6">
            <span className="text-[22px] font-semibold">Red + píxeles (lo que usa la app)</span>
            <span className="text-[22px] whitespace-nowrap">
              <Cifra valor={0} className="text-[56px]" /> sanas marcadas
            </span>
          </div>
          <p className="mt-8 text-[19px] leading-snug text-tinta/70">
            Cifras optimistas: fotos de fruta suelta sobre fondo limpio. La medida final sale de fotos propias del Abasto, en el laboratorio de la app.
          </p>
        </div>
      </div>
    </Hoja>
  );
}

/* ---- 9. Lo que mejoró y lo que no (B: honestidad de la evaluación) ------- */

function Experimentos(_: Props) {
  return (
    <Hoja>
      <Ceja>Lo que probamos</Ceja>
      <Titular className="max-w-[24ch]">
        Lo que mejoró, y lo que <Subrayado>no publicamos</Subrayado>
      </Titular>
      <div className="mt-14 grid grid-cols-[1.1fr_1fr] gap-16">
        <div data-entra>
          <p className="text-[24px] font-semibold">El ordenador de convenios aprende</p>
          <p className="mt-2 text-[22px] leading-snug text-tinta/70">
            300 lotes y 5 convenios con gustos inventados por nosotros. Los dos órdenes ven los mismos lotes y las mismas respuestas.
          </p>
          <table className="mt-6 w-full text-left text-[22px]">
            <thead>
              <tr className="text-[18px] text-tinta/70">
                <th className="pb-2 font-medium" />
                <th className="pb-2 font-medium">Aceptado al primer aviso</th>
                <th className="pb-2 font-medium">Esperas por lote</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t-2 border-tinta/15">
                <td className="py-3 text-tinta/70">Fijo, por jerarquía</td>
                <td className="py-3 tabular-nums">54 %</td>
                <td className="py-3 tabular-nums">0,76</td>
              </tr>
              <tr className="border-t-2 border-tinta/15">
                <td className="py-3 font-semibold">Aprendido</td>
                <td className="py-3">
                  <Cifra valor={66} sufijo=" %" className="text-[48px]" />
                </td>
                <td className="py-3">
                  <Cifra valor={0.45} decimales={2} className="text-[48px]" />
                </td>
              </tr>
            </tbody>
          </table>
          <p className="mt-4 text-[21px] leading-snug text-tinta/70">Prueba el mecanismo, no el mercado. El costo: algo más termina en compost.</p>
        </div>
        <div data-entra className="space-y-8">
          <div>
            <p className="flex items-center gap-3 text-[24px] font-semibold">
              <DoodleIcon name="x" size={28} className="shrink-0" /> Red con moho (v2)
            </p>
            <p className="mt-2 text-[23px] leading-snug text-tinta/70">
              Con 184 fotos de moho de Wikimedia Commons ve el moho en 29 de 30 fotos de prueba. Pero en cajas reales marca 21 de 78 frutas sanas.{' '}
              <b className="font-semibold text-tinta">No la publicamos:</b> el moho lo sigue viendo la regla de color, con revisión de la casera.
            </p>
          </div>
          <Raya />
          <div>
            <p className="flex items-center gap-3 text-[24px] font-semibold">
              <DoodleIcon name="x" size={28} className="shrink-0" /> Modelo de destino por caja
            </p>
            <p className="mt-2 text-[23px] leading-snug text-tinta/70">
              En 54 cajas de prueba acierta 31, igual que las reglas solas, y ninguno manda a personas lo que era para compost.{' '}
              <b className="font-semibold text-tinta">No mejora: no lo publicamos.</b>
            </p>
          </div>
        </div>
      </div>
    </Hoja>
  );
}

/* ---- 10. Uso responsable (E) -------------------------------------------- */

const RESPONSABLE = [
  {
    icono: 'file-check',
    titulo: 'Datos con fuente',
    texto: 'Cuatro conjuntos públicos CC BY 4.0, con la licencia confirmada. Cada cifra con su fuente y fecha; lo no comprobado dice [SUPUESTO].',
  },
  {
    icono: 'lock',
    titulo: 'Privacidad',
    texto: 'La casera no tiene cuenta ni da su nombre. Las fotos son de fruta. Del GPS solo va la ubicación del puesto. El convenio solo responde por el suyo.',
  },
  {
    icono: 'circle-alert',
    titulo: 'Sesgos y errores del modelo',
    texto: 'La red aprendió con fruta suelta, y lo decimos. Si duda de moho o podredumbre, la fruta queda «en duda» y el lote no va a personas ni a animales.',
  },
  {
    icono: 'user',
    titulo: 'Una persona decide',
    texto: 'La IA propone; la casera confirma o corrige con un toque o la voz. El convenio mira la fruta antes de repartirla. Cada corrección queda para reentrenar.',
  },
];

function Responsable(_: Props) {
  return (
    <Hoja>
      <Ceja>Uso responsable</Ceja>
      <Titular className="max-w-[22ch]">
        La IA propone. Una <Subrayado>persona</Subrayado> confirma.
      </Titular>
      <div className="mt-12 grid grid-cols-2 gap-x-16 gap-y-12">
        {RESPONSABLE.map((r) => (
          <div key={r.titulo} data-entra>
            <Raya />
            <h3 className="mt-4 flex items-center gap-3 titular text-[34px]">
              <DoodleIcon name={r.icono} boilId="temblor" size={34} className="shrink-0" />
              {r.titulo}
            </h3>
            <p className="mt-2 max-w-[48ch] text-[25px] leading-snug text-tinta/70">{r.texto}</p>
          </div>
        ))}
      </div>
      <Fuente className="mt-10">La app clasifica por el aspecto: reemplaza el «a ojo», no las normas sanitarias. Y lo dice en cada oferta.</Fuente>
    </Hoja>
  );
}

/* ---- 11. Impacto con supuestos (C, 10 pts) ------------------------------ */

const SUPUESTOS: [string, string, boolean][] = [
  ['Orgánicos del Nuevo Abasto', '20 t por día', true],
  ['Parte que se desvía del relleno', '15 % = 3 t por día', false],
  ['Reparto: personas, animales, compost', '20 %, 40 %, 40 %', false],
  ['Lo que le cuesta a la alcaldía recoger y enterrar', 'Bs 329 por tonelada (2022)', true],
  ['Lo que paga un criadero', 'Bs 0,20 por kilo', false],
];

function Impacto(_: Props) {
  return (
    <Hoja>
      <Ceja>Impacto, con los supuestos a la vista</Ceja>
      <Titular className="max-w-[24ch]">
        Si desviamos el 15 % de los orgánicos del <Subrayado>Abasto</Subrayado>
      </Titular>
      <div className="mt-12 grid grid-cols-[1fr_1.1fr] gap-16">
        <div data-entra className="space-y-8">
          <div>
            <Cifra valor={3} sufijo=" t" className="text-[110px]" />
            <p className="text-[24px] text-tinta/70">por día que no van al relleno.</p>
          </div>
          <div className="flex gap-14">
            <div>
              <Cifra valor={297} sufijo="" className="text-[64px]" />
              <p className="text-[21px] leading-snug text-tinta/70">Bs por día que ahorra la alcaldía.</p>
            </div>
            <div>
              <Cifra valor={240} className="text-[64px]" />
              <p className="text-[21px] leading-snug text-tinta/70">Bs por día para las caseras, por lo que va a animales.</p>
            </div>
          </div>
          <p className="text-[20px] leading-snug text-tinta/70">
            Cómo se comprueba: cada recojo deja una constancia con kilos, destino, hora y foto.
          </p>
        </div>
        <div data-entra>
          <table className="w-full text-left text-[21px] leading-snug">
            <thead>
              <tr className="text-[18px] text-tinta/70">
                <th className="pb-3 font-medium">Supuesto</th>
                <th className="pb-3 font-medium">Valor</th>
                <th className="pb-3 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody>
              {SUPUESTOS.map(([s, v, ok]) => (
                <tr key={s} className="border-t-2 border-tinta/15 align-top">
                  <td className="py-3 pr-4">{s}</td>
                  <td className="py-3 pr-4 font-semibold whitespace-nowrap">{v}</td>
                  <td className="py-3 whitespace-nowrap">
                    <span className={cn('rounded-full px-2.5 py-0.5 text-[16px] font-semibold', ok ? 'bg-recibe' : 'bg-casera')}>{ok ? 'Verificada' : '[SUPUESTO]'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Fuente className="mt-4">Swisscontact (28-abr-2026) · Diagnóstico Nacional, tablas 24 y 25 · Cuentas en la app: «¿Cierran las cuentas?».</Fuente>
        </div>
      </div>
    </Hoja>
  );
}

/* ---- 12. Viabilidad (F) ------------------------------------------------- */

function Viabilidad(_: Props) {
  return (
    <Hoja>
      <Ceja>Cómo se sostiene</Ceja>
      <Titular className="max-w-[24ch]">
        La app casi no cuesta. El negocio es un <Subrayado>punto de acopio</Subrayado>.
      </Titular>
      <div className="mt-12 grid grid-cols-3 gap-12">
        <div data-entra>
          <Raya />
          <h3 className="mt-4 titular text-[32px]">Costos</h3>
          <p className="mt-3 text-[25px] leading-snug">
            <b className="font-semibold">Bs 0 por foto y 0 tokens:</b> <span className="text-tinta/70">el análisis corre en el teléfono.</span>
          </p>
          <p className="mt-3 text-[25px] leading-snug">
            <b className="font-semibold">US$ 45 por mes</b> <span className="text-tinta/70">de servidor (Vercel Pro y Supabase Pro) para todo el mercado.</span>
          </p>
        </div>
        <div data-entra>
          <Raya />
          <h3 className="mt-4 titular text-[32px]">Quién paga</h3>
          <p className="mt-3 text-[25px] leading-snug text-tinta/70">
            Un acopio en el mercado cobra a la alcaldía <b className="font-semibold text-tinta">Bs 230 por tonelada</b> desviada, menos de lo que hoy le cuesta enterrarla
            [SUPUESTO].
          </p>
          <p className="mt-3 text-[25px] leading-snug text-tinta/70">
            Con 3 t por día deja <b className="font-semibold text-tinta">Bs 199 por día</b>. Cierra desde <b className="font-semibold text-tinta">1,1 t por día</b>, el 5 % del
            orgánico del Abasto.
          </p>
        </div>
        <div data-entra>
          <Raya />
          <h3 className="mt-4 titular text-[32px]">Quién lo usa y lo mantiene</h3>
          <p className="mt-3 text-[25px] leading-snug text-tinta/70">
            La casera, sin instalar ni registrarse. Empezamos por el sector frutas y un convenio por destino.
          </p>
          <p className="mt-3 text-[25px] leading-snug text-tinta/70">
            La red se reentrena con las fotos que corrigen las caseras; el ordenador, solo, con cada respuesta.
          </p>
        </div>
      </div>
      <p data-entra className="mt-12 flex items-start gap-3 text-[23px] leading-snug text-tinta/70">
        <DoodleIcon name="warning" size={26} className="mt-0.5 shrink-0 text-tinta" />
        Dónde no cierra: con 1 t por día pierde Bs 261 por día, porque un viaje casi vacío cuesta lo mismo. Por eso cada convenio tiene un mínimo de kilos por viaje.
      </p>
    </Hoja>
  );
}

/* ---- 13. Además (bonus) ------------------------------------------------- */

const ADEMAS = [
  { icono: 'phone', titulo: 'Sin internet', texto: 'La red de 1,7 MB corre en el teléfono. En modo avión, la foto se analiza igual y el lote se guarda hasta que vuelve la señal.' },
  { icono: 'globe', titulo: 'En inglés', texto: 'Toda la app y la voz cambian a inglés con un botón.' },
  { icono: 'flask', titulo: 'Ajuste fino, con mejora medida', texto: 'MobileNetV2 en dos fases: 89 % en la madurez contra 44 % de la base, con su intervalo de confianza.' },
];

function Ademas(_: Props) {
  return (
    <Hoja className="bg-tinta text-crema">
      <p data-entra className="text-[22px] font-medium text-crema/70">
        Además
      </p>
      <h2 data-entra className="titular mt-3 max-w-[20ch] text-[68px]">
        Funciona en el mercado, no solo en la <Subrayado>sala</Subrayado>
      </h2>
      <ul className="mt-14 space-y-9">
        {ADEMAS.map((a) => (
          <li key={a.titulo} data-entra className="flex max-w-[70ch] items-start gap-6">
            <DoodleIcon name={a.icono} boilId="temblor" size={44} className="shrink-0 text-casera" />
            <div>
              <h3 className="titular text-[36px]">{a.titulo}</h3>
              <p className="mt-1 text-[23px] leading-snug text-crema/70">{a.texto}</p>
            </div>
          </li>
        ))}
      </ul>
      <DibujoAbierto nombre="sprinting" acento="var(--casera)" trazo="var(--crema)" className="absolute right-20 bottom-20 w-[400px] -scale-x-100" />
    </Hoja>
  );
}

/* ---- 14. Declaración de IA (regla del evento) --------------------------- */

function Declaracion(_: Props) {
  return (
    <Hoja>
      <Ceja>Declaración de IA</Ceja>
      <Titular className="max-w-[24ch]">
        Qué hizo la IA, y qué <Subrayado>decidimos</Subrayado> nosotros
      </Titular>
      <div className="mt-12 grid grid-cols-2 gap-16">
        <div data-entra>
          <Raya />
          <h3 className="mt-4 titular text-[34px]">Herramientas de IA que usamos</h3>
          <ul className="mt-4 space-y-3 text-[26px] leading-snug text-tinta/70">
            <li>
              <b className="font-semibold text-tinta">Claude Code</b> para programar, documentar y revisar.
            </li>
            <li>
              <b className="font-semibold text-tinta">Google Colab</b> con GPU T4 para el ajuste fino de la red.
            </li>
            <li>Código abierto: React, TensorFlow.js, Supabase, MapLibre, GSAP y los dibujos de Open Doodles.</li>
          </ul>
        </div>
        <div data-entra>
          <Raya />
          <h3 className="mt-4 titular text-[34px]">Lo que decidió el equipo</h3>
          <ul className="mt-4 space-y-3 text-[26px] leading-snug text-tinta/70">
            <li>El problema y la usuaria: la casera del Nuevo Abasto, al cierre.</li>
            <li>Pasar de un remate a convenios, con la jerarquía personas, animales, compost.</li>
            <li>Que la seguridad no sea IA, y qué reglas, con qué fuentes.</li>
            <li>Qué datos usar, cómo medir y qué no publicar porque no mejoraba.</li>
          </ul>
        </div>
      </div>
      <Fuente className="mt-10">El historial de commits del sprint está en el repositorio, sin un commit único.</Fuente>
    </Hoja>
  );
}

/* ---- 15. Cierre --------------------------------------------------------- */

function Cierre({ activa }: Props) {
  const [qr, setQr] = useState('');
  useEffect(() => {
    if (!activa) return;
    void QRCode.toDataURL(`https://${APP}`, { margin: 1, width: 360, color: { dark: '#2a1c12', light: '#fffcf6' } }).then(setQr);
  }, [activa]);
  return (
    <Hoja className="bg-tinta text-crema">
      <div className="flex h-full items-center justify-between gap-16">
        <div>
          <h2 data-entra className="titular max-w-[14ch] text-[104px]">
            La caja que sobra hoy ya tiene <Subrayado>destino</Subrayado>.
          </h2>
          <p data-entra className="mt-10 max-w-[40ch] text-[28px] leading-snug text-crema/70">
            Rescate del Abasto: la casera toma la foto, la IA ve cada fruta y una persona decide. Lo que nadie recibe va al compost, no al relleno.
          </p>
        </div>
        <div data-entra className="flex shrink-0 flex-col items-center gap-4">
          {qr ? <img src={qr} alt={`Código QR de ${APP}`} width={300} height={300} className="rounded-2xl" /> : <div className="size-[300px] rounded-2xl bg-hoja/10" />}
          <p className="text-[24px] font-medium">{APP}</p>
        </div>
      </div>
    </Hoja>
  );
}

/* ---- 16. La demo, en video ---------------------------------------------- */

function Demo({ activa }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [hay, setHay] = useState<boolean | null>(null);

  // Si el archivo no está, el servidor devuelve la app: se mira el tipo, no solo el estado.
  useEffect(() => {
    let vivo = true;
    fetch(VIDEO_DEMO, { method: 'HEAD' })
      .then((r) => vivo && setHay(r.ok && (r.headers.get('content-type') ?? '').startsWith('video')))
      .catch(() => vivo && setHay(false));
    return () => {
      vivo = false;
    };
  }, []);

  useEffect(() => {
    if (activa && hay) void video.current?.play().catch(() => {});
  }, [activa, hay]);

  return (
    <Hoja className="flex flex-col pt-14 pb-14">
      <div className="flex items-baseline justify-between">
        <h2 data-entra className="titular text-[52px]">
          La demo: de la foto al <Subrayado>recojo</Subrayado>
        </h2>
        <p data-entra className="text-[20px] text-tinta/70">
          1 minuto · flujo completo, en la app publicada
        </p>
      </div>
      <div data-entra className="relative mt-8 flex-1 overflow-hidden rounded-[32px] bg-tinta shadow-[var(--sombra-flotante)]">
        {hay ? (
          <video ref={video} src={VIDEO_DEMO} poster={PORTADA_DEMO} controls playsInline className="absolute inset-0 h-full w-full object-contain" />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-center text-crema">
            <div>
              <DoodleIcon name="videocam" boilId="temblor" size={72} className="mx-auto text-casera" />
              <p className="titular mt-6 text-[44px]">Aquí va el video de la demo</p>
              <p className="mt-3 text-[22px] text-crema/70">
                {hay === null ? 'Buscando el video…' : 'Guárdalo como public/presentacion/demo.mp4 y aparece solo.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </Hoja>
  );
}

/* ---- El orden ----------------------------------------------------------- */

export const DIAPOSITIVAS: { titulo: string; Componente: ComponentType<Props>; numero?: boolean }[] = [
  { titulo: 'Portada', Componente: Portada, numero: false },
  { titulo: 'El problema', Componente: Problema },
  { titulo: 'Nuestro enfoque', Componente: Enfoque },
  { titulo: 'Cómo funciona', Componente: ComoFunciona },
  { titulo: 'A dónde va', Componente: ADondeVa },
  { titulo: 'Dónde usamos IA', Componente: QueEsIA },
  { titulo: 'Cómo está hecho', Componente: Arquitectura },
  { titulo: 'Cómo sabemos que funciona', Componente: Evidencia },
  { titulo: 'Lo que probamos', Componente: Experimentos },
  { titulo: 'Uso responsable', Componente: Responsable },
  { titulo: 'Impacto', Componente: Impacto },
  { titulo: 'Cómo se sostiene', Componente: Viabilidad },
  { titulo: 'Además', Componente: Ademas, numero: false },
  { titulo: 'Declaración de IA', Componente: Declaracion },
  { titulo: 'Cierre', Componente: Cierre, numero: false },
  { titulo: 'La demo', Componente: Demo, numero: false },
];
