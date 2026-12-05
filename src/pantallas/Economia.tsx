import { useState } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { calcular, SUPUESTOS, type Supuestos } from '@/economia';

type Estado = 'Verificada' | 'Solo buscador' | 'Supuesto';

interface Campo {
  k: keyof Supuestos;
  etiqueta: string;
  unidad: string;
  min: number;
  max: number;
  paso: number;
  /** Para mostrar: porcentajes como %. */
  pct?: boolean;
  estado: Estado;
  fuente: string;
}

/** Estado y fuente de cada supuesto. Se actualiza con docs/investigacion/notas/economia.md. */
const GRUPOS: { titulo: string; campos: Campo[] }[] = [
  {
    titulo: 'Volumen',
    campos: [
      { k: 'organicoDia', etiqueta: 'Orgánico del Nuevo Abasto', unidad: 't/día', min: 2, max: 40, paso: 1, estado: 'Verificada', fuente: 'Swisscontact, 28-abr-2026: más de 20 t/día' },
      { k: 'desvio', etiqueta: 'Parte que se desvía del relleno', unidad: '%', min: 0.02, max: 0.6, paso: 0.01, pct: true, estado: 'Supuesto', fuente: 'Medir en el piloto' },
      { k: 'partePersonas', etiqueta: 'De lo desviado, a personas', unidad: '%', min: 0, max: 0.6, paso: 0.05, pct: true, estado: 'Supuesto', fuente: 'Medir en el piloto' },
      { k: 'parteAnimales', etiqueta: 'De lo desviado, a animales', unidad: '%', min: 0, max: 0.8, paso: 0.05, pct: true, estado: 'Supuesto', fuente: 'Medir en el piloto' },
    ],
  },
  {
    titulo: 'Alcaldía',
    campos: [
      { k: 'costoRelleno', etiqueta: 'Le cuesta recoger y enterrar', unidad: 'Bs/t', min: 50, max: 800, paso: 1, estado: 'Verificada', fuente: 'Diagnóstico Nacional: Bs 219,8 recolección + Bs 109 disposición (precios de 2022; hoy, más)' },
      { k: 'cobroPorTonelada', etiqueta: 'El acopio le cobra por tonelada desviada', unidad: 'Bs/t', min: 0, max: 800, paso: 10, estado: 'Supuesto', fuente: 'Propuesta: unos dos tercios de lo que le cuesta' },
    ],
  },
  {
    titulo: 'Transporte y acopio',
    campos: [
      { k: 'fleteViaje', etiqueta: 'Flete del acopio, por viaje', unidad: 'Bs', min: 50, max: 900, paso: 10, estado: 'Supuesto', fuente: 'Camión de 3 a 5 t, 15 km ida y vuelta; diésel Bs 18,86 (verificado, 1-dic-2026)' },
      { k: 'toneladasViaje', etiqueta: 'Carga por viaje', unidad: 't', min: 0.5, max: 8, paso: 0.5, estado: 'Supuesto', fuente: 'Camión de 3 a 5 t' },
      { k: 'sueldoMes', etiqueta: 'Persona que atiende el acopio', unidad: 'Bs/mes', min: 0, max: 8000, paso: 10, estado: 'Supuesto', fuente: 'Salario mínimo Bs 3.300 (verificado) + aportes y aguinaldo' },
      { k: 'appMes', etiqueta: 'Servidor', unidad: 'Bs/mes', min: 0, max: 2000, paso: 10, estado: 'Verificada', fuente: 'Vercel Pro US$ 20 + Supabase Pro US$ 25, a Bs 12 por dólar' },
    ],
  },
  {
    titulo: 'Criadores',
    campos: [
      { k: 'pagoCaseraKg', etiqueta: 'Pagan a la casera', unidad: 'Bs/kg', min: 0, max: 1, paso: 0.05, estado: 'Supuesto', fuente: 'Precio del convenio' },
      { k: 'fleteCriador', etiqueta: 'Su flete, por viaje', unidad: 'Bs', min: 50, max: 900, paso: 10, estado: 'Supuesto', fuente: 'El mismo camión, 30 km ida y vuelta' },
      { k: 'precioMaizKg', etiqueta: 'Precio del maíz', unidad: 'Bs/kg', min: 0.5, max: 5, paso: 0.01, estado: 'Supuesto', fuente: 'Bs 130 el quintal (Publiagro, nov-2025, hasta Bs 140); falta 2026' },
      { k: 'materiaSecaFruta', etiqueta: 'Materia seca de la fruta', unidad: '%', min: 0.05, max: 0.3, paso: 0.01, pct: true, estado: 'Supuesto', fuente: 'Banana 22 %, cítricos 16 %, papaya 8 %, tomate 7 % (Feedipedia); la mezcla, supuesta' },
    ],
  },
];

const bs = (n: number) => `Bs ${Math.round(n).toLocaleString('es-BO')}`;
const t1 = (n: number) => n.toLocaleString('es-BO', { maximumFractionDigits: 1 });
const COLOR_ESTADO: Record<Estado, string> = {
  Verificada: 'bg-ok-suave text-ok',
  'Solo buscador': 'bg-accion-suave text-accion',
  Supuesto: 'bg-alerta-suave text-alerta',
};

/** Calculadora de viabilidad: el jurado mueve los supuestos y ve si el acopio cierra. */
export function Economia() {
  const [s, setS] = useState<Supuestos>(SUPUESTOS);
  const r = calcular(s);
  const cambiar = (k: keyof Supuestos, v: number) =>
    setS((x) => {
      const n = { ...x, [k]: v };
      // Personas + animales no pueden pasar de 100 %.
      if (k === 'partePersonas' && n.partePersonas + n.parteAnimales > 1) n.parteAnimales = 1 - n.partePersonas;
      if (k === 'parteAnimales' && n.partePersonas + n.parteAnimales > 1) n.partePersonas = 1 - n.parteAnimales;
      return n;
    });
  const cierra = r.margenDia >= 0;

  return (
    <div className="min-h-dvh bg-papel p-4 lg:p-8">
      <header className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <a href="#/escenario" className="grid size-12 place-items-center rounded-full bg-hoja" aria-label="Volver al escenario">
            <ArrowLeft className="size-5" />
          </a>
          <div>
            <h1 className="text-2xl font-extrabold lg:text-4xl">¿Cierran las cuentas?</h1>
            <p className="text-sm text-tinta/70 lg:text-base">Un punto de acopio en el Nuevo Abasto, por día. Mueve los supuestos.</p>
          </div>
        </div>
        <button className="boton-claro" onClick={() => setS(SUPUESTOS)}>
          <RotateCcw className="size-5" aria-hidden />
          <span className="hidden sm:inline">Valores de partida</span>
        </button>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1fr_420px]">
        <div className="grid gap-4 md:grid-cols-2">
          {GRUPOS.map((g) => (
            <section key={g.titulo} className="tarjeta p-4">
              <h2 className="mb-2 text-lg font-extrabold">{g.titulo}</h2>
              <div className="space-y-4">
                {g.campos.map((c) => (
                  <label key={c.k} className="block">
                    <span className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="font-semibold">{c.etiqueta}</span>
                      <span className="shrink-0 font-titular text-lg font-extrabold tabular-nums">
                        {c.pct ? `${Math.round(s[c.k] * 100)} %` : `${t1(s[c.k])} ${c.unidad}`}
                      </span>
                    </span>
                    <input
                      type="range"
                      min={c.min}
                      max={c.max}
                      step={c.paso}
                      value={s[c.k]}
                      onChange={(e) => cambiar(c.k, Number(e.target.value))}
                      className="mt-1 h-8 w-full accent-[var(--color-accion)]"
                    />
                    <span className="flex items-center gap-2 text-xs text-tinta/65">
                      <span className={cn('rounded-full px-2 py-0.5 font-bold', COLOR_ESTADO[c.estado])}>{c.estado}</span>
                      {c.fuente}
                    </span>
                  </label>
                ))}
              </div>
            </section>
          ))}
        </div>

        <aside className="order-first space-y-4 lg:order-none">
          <section className={cn('tarjeta p-5', cierra ? 'border-ok' : 'border-alerta')} aria-live="polite">
            <p className={cn('text-sm font-bold uppercase tracking-[0.12em]', cierra ? 'text-ok' : 'text-alerta')}>{cierra ? 'Cierra' : 'No cierra'}</p>
            <p className="font-titular text-5xl font-extrabold tabular-nums">{bs(r.margenDia)}</p>
            <p className="text-sm text-tinta/70">
              por día para el acopio · {bs(r.margenDia * s.diasMes)} por mes
            </p>
            <p className="mt-2 text-sm">
              {r.equilibrio === null
                ? 'El cobro por tonelada no alcanza ni para el flete: así no cierra con ningún volumen.'
                : `Cierra desde ${t1(r.equilibrio)} t/día desviadas; hoy se desvían ${t1(r.toneladas)} t/día.`}
            </p>
          </section>

          <section className="tarjeta grid grid-cols-2 divide-x divide-regla">
            <div className="p-4">
              <p className="font-titular text-3xl font-extrabold tabular-nums">{bs(r.ahorroAlcaldiaDia)}</p>
              <p className="text-sm text-tinta/70">ahorra la alcaldía por día</p>
            </div>
            <div className="p-4">
              <p className="font-titular text-3xl font-extrabold tabular-nums">{bs(r.caserasDia)}</p>
              <p className="text-sm text-tinta/70">para las caseras por día</p>
            </div>
          </section>

          <section className="tarjeta p-4 text-sm">
            <h2 className="mb-2 text-lg font-extrabold">El acopio, por día</h2>
            <table className="w-full tabular-nums">
              <tbody className="divide-y divide-regla">
                <tr>
                  <td className="py-1.5">Desviado del relleno</td>
                  <td className="py-1.5 text-right">
                    {t1(r.toneladas)} t ({t1(r.tPersonas)} personas · {t1(r.tAnimales)} animales · {t1(r.tCompost)} compost)
                  </td>
                </tr>
                <tr>
                  <td className="py-1.5">Ingreso: alcaldía</td>
                  <td className="py-1.5 text-right font-semibold">{bs(r.ingresoDia)}</td>
                </tr>
                <tr>
                  <td className="py-1.5">Flete ({r.viajesAcopio} {r.viajesAcopio === 1 ? 'viaje' : 'viajes'}, personas y compost)</td>
                  <td className="py-1.5 text-right">−{bs(r.costoDia.flete)}</td>
                </tr>
                <tr>
                  <td className="py-1.5">Persona del acopio</td>
                  <td className="py-1.5 text-right">−{bs(r.costoDia.sueldo)}</td>
                </tr>
                <tr>
                  <td className="py-1.5">Servidor (planes pagos: el gratuito de Vercel no permite uso comercial)</td>
                  <td className="py-1.5 text-right">−{bs(r.costoDia.app)}</td>
                </tr>
                <tr className="font-extrabold">
                  <td className="py-1.5">Margen</td>
                  <td className={cn('py-1.5 text-right', cierra ? 'text-ok' : 'text-alerta')}>{bs(r.margenDia)}</td>
                </tr>
              </tbody>
            </table>
            <p className="mt-2 text-xs text-tinta/65">Los criadores recogen lo suyo; las caseras no pagan nada. El análisis de las fotos corre en el teléfono: no cuesta por foto.</p>
          </section>

          <section className={cn('tarjeta p-4 text-sm', !r.criador.conviene && 'border-alerta')}>
            <h2 className="mb-1 text-lg font-extrabold">¿Le conviene al criador?</h2>
            <p>
              1 kg de materia seca de fruta le cuesta <span className="font-bold tabular-nums">Bs {r.criador.frutaMS.toFixed(2).replace('.', ',')}</span> (pago a la casera más su flete); de maíz,{' '}
              <span className="font-bold tabular-nums">Bs {r.criador.maizMS.toFixed(2).replace('.', ',')}</span>.
            </p>
            <p className={cn('mt-1 font-semibold', r.criador.conviene ? 'text-ok' : 'text-alerta')}>
              {r.criador.conviene ? 'Le conviene.' : 'No le conviene: hay que bajar el pago por kilo o llenar más el viaje.'}
            </p>
            <p className="mt-1 text-xs text-tinta/65">
              Compara solo materia seca. Banana y cítricos convienen; papaya y tomate son casi agua (8 % y 7 %) y no pagan el flete. La fruta tiene menos proteína
              que el maíz: es un complemento, no el alimento completo.
            </p>
          </section>

          <p className="text-xs text-tinta/60">
            Fuentes y estado de cada valor: docs/investigacion/notas/economia.md. Rojo = supuesto, café = solo buscador, verde = verificado.
          </p>
        </aside>
      </div>
    </div>
  );
}
