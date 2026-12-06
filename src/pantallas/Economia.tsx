import { useState } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { calcular, SUPUESTOS, type Supuestos } from '@/economia';
import { localeDe, useIdioma, type Textos } from '@/i18n';
import { usePantalla } from '@/asistente/Asistente';

type Estado = 'verificada' | 'buscador' | 'supuesto';
type Unidad = 'pct' | keyof Textos['economia']['unidades'];
type ClaveCampo = keyof Textos['economia']['campos'];

interface Campo {
  k: ClaveCampo;
  unidad: Unidad;
  min: number;
  max: number;
  paso: number;
  estado: Estado;
}

/**
 * Estado y rango de cada supuesto. La etiqueta y la fuente están en `economia.campos` de cada idioma.
 * Se actualiza con docs/investigacion/notas/economia.md.
 */
const GRUPOS: { grupo: keyof Textos['economia']['grupos']; campos: Campo[] }[] = [
  {
    grupo: 'volumen',
    campos: [
      { k: 'organicoDia', unidad: 'tDia', min: 2, max: 40, paso: 1, estado: 'verificada' },
      { k: 'desvio', unidad: 'pct', min: 0.02, max: 0.6, paso: 0.01, estado: 'supuesto' },
      { k: 'partePersonas', unidad: 'pct', min: 0, max: 0.6, paso: 0.05, estado: 'supuesto' },
      { k: 'parteAnimales', unidad: 'pct', min: 0, max: 0.8, paso: 0.05, estado: 'supuesto' },
    ],
  },
  {
    grupo: 'alcaldia',
    campos: [
      { k: 'costoRelleno', unidad: 'bsT', min: 50, max: 800, paso: 1, estado: 'verificada' },
      { k: 'cobroPorTonelada', unidad: 'bsT', min: 0, max: 800, paso: 10, estado: 'supuesto' },
    ],
  },
  {
    grupo: 'transporte',
    campos: [
      { k: 'fleteViaje', unidad: 'bs', min: 50, max: 900, paso: 10, estado: 'supuesto' },
      { k: 'toneladasViaje', unidad: 't', min: 0.5, max: 8, paso: 0.5, estado: 'supuesto' },
      { k: 'sueldoMes', unidad: 'bsMes', min: 0, max: 8000, paso: 10, estado: 'supuesto' },
      { k: 'appMes', unidad: 'bsMes', min: 0, max: 2000, paso: 10, estado: 'verificada' },
    ],
  },
  {
    grupo: 'criadores',
    campos: [
      { k: 'pagoCaseraKg', unidad: 'bsKg', min: 0, max: 1, paso: 0.05, estado: 'supuesto' },
      { k: 'fleteCriador', unidad: 'bs', min: 50, max: 900, paso: 10, estado: 'supuesto' },
      { k: 'precioMaizKg', unidad: 'bsKg', min: 0.5, max: 5, paso: 0.01, estado: 'supuesto' },
      { k: 'materiaSecaFruta', unidad: 'pct', min: 0.05, max: 0.3, paso: 0.01, estado: 'supuesto' },
    ],
  },
];

const COLOR_ESTADO: Record<Estado, string> = {
  verificada: 'bg-ok-suave text-ok',
  buscador: 'bg-accion-suave text-accion',
  supuesto: 'bg-alerta-suave text-alerta',
};

/** Lo que va entre ** sale en negrita: el orden de las palabras cambia con el idioma. */
function ConNegrita({ texto }: { texto: string }) {
  return (
    <>
      {texto.split('**').map((parte, i) =>
        i % 2 ? (
          <span key={i} className="font-bold tabular-nums">
            {parte}
          </span>
        ) : (
          parte
        ),
      )}
    </>
  );
}

/** Calculadora de viabilidad: el jurado mueve los supuestos y ve si el acopio cierra. */
export function Economia() {
  const { t: textos, idioma } = useIdioma();
  const t = textos.economia;
  const loc = localeDe(idioma);
  const bs = (n: number) => `Bs ${Math.round(n).toLocaleString(loc)}`;
  const bs2 = (n: number) => `Bs ${n.toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const t1 = (n: number) => n.toLocaleString(loc, { maximumFractionDigits: 1 });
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

  const campos = GRUPOS.flatMap((g) => g.campos);
  usePantalla({
    nombre: 'economia',
    sugerencias: () => textos.asistente.sugerencias.economia,
    estado: () => ({
      pantalla: 'Calculadora: ¿cierran las cuentas del acopio?',
      supuestos: Object.fromEntries(
        campos.map((c) => [c.k, { etiqueta: t.campos[c.k].etiqueta, valor: c.unidad === 'pct' ? `${Math.round(s[c.k] * 100)} %` : `${s[c.k]} ${t.unidades[c.unidad]}`, estado: c.estado }]),
      ),
      resultado: {
        cierra,
        margenDiaBs: Math.round(r.margenDia),
        cierraDesdeToneladasDia: r.equilibrio,
        ahorroAlcaldiaDiaBs: Math.round(r.ahorroAlcaldiaDia),
        paraLasCaserasDiaBs: Math.round(r.caserasDia),
        alCriadorLeConviene: r.criador.conviene,
      },
    }),
    acciones: () => ({
      poner_supuesto: {
        descripcion: `Cambiar un supuesto. args: {"campo": ${campos.map((c) => `"${c.k}"`).join(' | ')}, "valor": número}. Los que están en % se dan en porcentaje (30 = 30 %).`,
        hacer: (x) => {
          const c = campos.find((k) => k.k === x.campo);
          const n = Number(String(x.valor ?? '').replace(',', '.'));
          if (!c || !Number.isFinite(n)) return textos.asistente.noEntendi;
          const v = Math.min(c.max, Math.max(c.min, c.unidad === 'pct' ? n / 100 : n));
          cambiar(c.k, v);
          return `${t.campos[c.k].etiqueta}: ${c.unidad === 'pct' ? `${Math.round(v * 100)} %` : `${t1(v)} ${t.unidades[c.unidad]}`}.`;
        },
      },
      valores_de_partida: { descripcion: 'Volver a los supuestos de partida.', hacer: () => (setS(SUPUESTOS), t.partida) },
    }),
  });

  return (
    <div className="min-h-dvh bg-papel p-4 lg:p-8">
      <header className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <a href="#/escenario" className="grid size-12 place-items-center rounded-full bg-hoja" aria-label={t.volver}>
            <ArrowLeft className="size-5" />
          </a>
          <div>
            <h1 className="text-2xl font-extrabold lg:text-4xl">{t.titulo}</h1>
            <p className="text-sm text-tinta/70 lg:text-base">{t.frase}</p>
          </div>
        </div>
        <button className="boton-claro" onClick={() => setS(SUPUESTOS)}>
          <RotateCcw className="size-5" aria-hidden />
          <span className="hidden sm:inline">{t.partida}</span>
        </button>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1fr_420px]">
        <div className="grid gap-4 md:grid-cols-2">
          {GRUPOS.map((g) => (
            <section key={g.grupo} className="tarjeta p-4">
              <h2 className="mb-2 text-lg font-extrabold">{t.grupos[g.grupo]}</h2>
              <div className="space-y-4">
                {g.campos.map((c) => (
                  <label key={c.k} className="block">
                    <span className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="font-semibold">{t.campos[c.k].etiqueta}</span>
                      <span className="shrink-0 font-titular text-lg font-extrabold tabular-nums">
                        {c.unidad === 'pct' ? `${Math.round(s[c.k] * 100)} %` : `${t1(s[c.k])} ${t.unidades[c.unidad]}`}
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
                      <span className={cn('rounded-full px-2 py-0.5 font-bold', COLOR_ESTADO[c.estado])}>{t.estados[c.estado]}</span>
                      {t.campos[c.k].fuente}
                    </span>
                  </label>
                ))}
              </div>
            </section>
          ))}
        </div>

        <aside className="order-first space-y-4 lg:order-none">
          <section className={cn('tarjeta p-5', cierra ? 'border-ok' : 'border-alerta')} aria-live="polite">
            <p className={cn('text-sm font-bold uppercase tracking-[0.12em]', cierra ? 'text-ok' : 'text-alerta')}>{cierra ? t.cierra : t.noCierra}</p>
            <p className="font-titular text-5xl font-extrabold tabular-nums">{bs(r.margenDia)}</p>
            <p className="text-sm text-tinta/70">{t.porDia(bs(r.margenDia * s.diasMes))}</p>
            <p className="mt-2 text-sm">{r.equilibrio === null ? t.noAlcanza : t.cierraDesde(t1(r.equilibrio), t1(r.toneladas))}</p>
          </section>

          <section className="tarjeta grid grid-cols-2 divide-x divide-regla">
            <div className="p-4">
              <p className="font-titular text-3xl font-extrabold tabular-nums">{bs(r.ahorroAlcaldiaDia)}</p>
              <p className="text-sm text-tinta/70">{t.ahorraAlcaldia}</p>
            </div>
            <div className="p-4">
              <p className="font-titular text-3xl font-extrabold tabular-nums">{bs(r.caserasDia)}</p>
              <p className="text-sm text-tinta/70">{t.paraCaseras}</p>
            </div>
          </section>

          <section className="tarjeta p-4 text-sm">
            <h2 className="mb-2 text-lg font-extrabold">{t.acopioDia}</h2>
            <table className="w-full tabular-nums">
              <tbody className="divide-y divide-regla">
                <tr>
                  <td className="py-1.5">{t.desviado}</td>
                  <td className="py-1.5 text-right">{t.detalleDesviado(t1(r.toneladas), t1(r.tPersonas), t1(r.tAnimales), t1(r.tCompost))}</td>
                </tr>
                <tr>
                  <td className="py-1.5">{t.ingreso}</td>
                  <td className="py-1.5 text-right font-semibold">{bs(r.ingresoDia)}</td>
                </tr>
                <tr>
                  <td className="py-1.5">{t.flete(r.viajesAcopio)}</td>
                  <td className="py-1.5 text-right">−{bs(r.costoDia.flete)}</td>
                </tr>
                <tr>
                  <td className="py-1.5">{t.persona}</td>
                  <td className="py-1.5 text-right">−{bs(r.costoDia.sueldo)}</td>
                </tr>
                <tr>
                  <td className="py-1.5">{t.servidor}</td>
                  <td className="py-1.5 text-right">−{bs(r.costoDia.app)}</td>
                </tr>
                <tr className="font-extrabold">
                  <td className="py-1.5">{t.margen}</td>
                  <td className={cn('py-1.5 text-right', cierra ? 'text-ok' : 'text-alerta')}>{bs(r.margenDia)}</td>
                </tr>
              </tbody>
            </table>
            <p className="mt-2 text-xs text-tinta/65">{t.notaAcopio}</p>
          </section>

          <section className={cn('tarjeta p-4 text-sm', !r.criador.conviene && 'border-alerta')}>
            <h2 className="mb-1 text-lg font-extrabold">{t.convieneTitulo}</h2>
            <p>
              <ConNegrita texto={t.compara(bs2(r.criador.frutaMS), bs2(r.criador.maizMS))} />
            </p>
            <p className={cn('mt-1 font-semibold', r.criador.conviene ? 'text-ok' : 'text-alerta')}>{r.criador.conviene ? t.conviene : t.noConviene}</p>
            <p className="mt-1 text-xs text-tinta/65">{t.notaCriador}</p>
          </section>

          <p className="text-xs text-tinta/60">{t.fuentes}</p>
        </aside>
      </div>
    </div>
  );
}
