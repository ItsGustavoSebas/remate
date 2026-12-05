/**
 * Laboratorio (criterio B): etiquetar frutas de fotos propias (etapa y defectos, incluido el moho) y el destino
 * correcto de cada caja; entrenar la red en el navegador y compararla con la regla de color sobre fotos que la red
 * no vio; entrenar el modelo de aptitud y compararlo con las reglas solas. Además, la simulación del ordenador.
 */
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Download, FlaskConical, ImagePlus, Smartphone, Trash2, Upload } from 'lucide-react';
import type { Analisis, Defecto, Destino, Etapa, Fruta, Producto } from '@/tipos';
import { DEFECTOS, DESTINOS_APTITUD, ETAPAS, PRODUCTOS } from '@/tipos';
import { analizar, cargarImagen } from '@/vision/analizar';
import { olvidarModelo, recorte } from '@/vision/modelo';
import { FotoMarcada, COLOR_ETAPA } from '@/componentes/FotoMarcada';
import { NOMBRE_PRODUCTO, rasgosLote } from '@/reglas';
import {
  borrarEjemplosAptitud,
  ejemplosDeRechazos,
  entrenarAptitud,
  evaluarAptitud,
  guardarEjemploAptitud,
  guardarModeloAptitud,
  leerEjemplosAptitud,
  leerModeloAptitud,
  MIN_EJEMPLOS,
} from '@/destino/aptitud';
import { cargarDemo, conServidor, nuevoId, olvidarLoAprendido, quitarDemo, useLotes } from '@/datos/almacen';
import { lotesAlAzar, simular, type ResultadoPolitica } from '@/lab/simulacion';
import { borrarMuestras, exportar, guardarMuestras, importar, leerMuestras, type Muestra } from '@/lab/muestras';
import { descargar, entrenar, ultimoResultado, usarEnTelefono, type Progreso, type Resultado } from '@/lab/entrenar';
import type { Matriz } from '@/lab/metricas';
import { cn } from '@/lib/utils';

const NOMBRE_ETAPA: Record<Etapa, string> = { verde: 'Verde', punto: 'En punto', madura: 'Madura', pasada: 'Pasada' };
const NOMBRE_DEFECTO: Record<Defecto, string> = { moho: 'Moho', podredumbre: 'Podredumbre', golpe: 'Golpe', herida: 'Herida', plaga: 'Bichos', verdeo: 'Verdeo', brote: 'Brotes' };
const NOMBRE_DESTINO: Record<Destino, string> = { personas: 'Personas', animales: 'Animales', compost: 'Compost', descarte: 'Relleno' };
const pct = (x: number) => `${Math.round(x * 100)} %`;
/** Lado de los recortes guardados: 96 para la MobileNet de Colab; la red chica los reduce a 64. */
const LADO_MUESTRA = 96;

type Pincel = { tipo: 'etapa'; e: Etapa } | { tipo: 'defecto'; d: Defecto };
type EnCurso = Analisis & {
  canvas: HTMLCanvasElement;
  etiquetas: (Etapa | null)[];
  marcas: Defecto[][];
  /** Destino correcto de toda la caja, según quien etiqueta (para el modelo de aptitud). */
  destino: Destino | null;
  conjunto: Muestra['conjunto'];
  nombre: string;
  src: string;
};

/** Una de cada cuatro fotos va a prueba: así la prueba son fotos enteras que la red nunca ve. */
function siguienteConjunto(): Muestra['conjunto'] {
  const n = Number(localStorage.getItem('remate:lab-fotos') || '0');
  return n % 4 === 3 ? 'prueba' : 'entrenar';
}

export function Laboratorio() {
  const [muestras, setMuestras] = useState<Muestra[]>([]);
  const [foto, setFoto] = useState<EnCurso | null>(null);
  const [pincel, setPincel] = useState<Pincel>({ tipo: 'etapa', e: 'punto' });
  /** Producto elegido a mano; si no hay, la app lo adivina en cada foto. */
  const [fijo, setFijo] = useState<Producto | null>(null);
  const [quien, setQuien] = useState(() => localStorage.getItem('remate:lab-quien') || '');
  const [ocupado, setOcupado] = useState('');
  const [epocas, setEpocas] = useState(30);
  const [progreso, setProgreso] = useState<Progreso | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(ultimoResultado);
  const [red, setRed] = useState<Awaited<ReturnType<typeof entrenar>>['red'] | null>(null);
  const [aviso, setAviso] = useState('');
  const entrada = useRef<HTMLInputElement>(null);
  const entradaDatos = useRef<HTMLInputElement>(null);

  const recargar = () => leerMuestras().then(setMuestras);
  useEffect(() => {
    void recargar();
  }, []);

  async function abrirFoto(src: string, nombre: string, p = fijo) {
    setOcupado('Buscando las frutas…');
    try {
      const img = await cargarImagen(src);
      const a = await analizar(img, p ?? undefined);
      setFoto({ ...a, etiquetas: a.frutas.map(() => null), marcas: a.frutas.map(() => []), destino: null, conjunto: siguienteConjunto(), nombre, src });
    } finally {
      setOcupado('');
    }
  }

  async function guardarFoto() {
    if (!foto) return;
    const grupo = nuevoId();
    const ms: Muestra[] = [];
    foto.frutas.forEach((f, i) => {
      const etapa = foto.etiquetas[i];
      if (!etapa) return;
      ms.push({
        id: `${grupo}-${i}`,
        grupo,
        conjunto: foto.conjunto,
        producto: foto.producto,
        etapa,
        etapaRegla: f.etapaRegla,
        defectos: foto.marcas[i],
        defectosRegla: f.defectosRegla,
        recorte: recorte(foto.canvas, f.x, f.y, f.r, LADO_MUESTRA).toDataURL('image/jpeg', 0.9),
        quien: quien.trim() || 'sin nombre',
        creado: Date.now(),
      });
    });
    if (!ms.length) return setAviso('Marca al menos una fruta antes de guardar.');
    await guardarMuestras(ms);
    if (foto.destino) {
      const etiquetadas = frutasVista.filter((_, i) => foto.etiquetas[i]);
      guardarEjemploAptitud({ id: grupo, rasgos: rasgosLote(foto.producto, etiquetadas, 1, 17), destino: foto.destino, conjunto: foto.conjunto, quien: quien.trim() || 'sin nombre' });
    }
    localStorage.setItem('remate:lab-fotos', String(Number(localStorage.getItem('remate:lab-fotos') || '0') + 1));
    localStorage.setItem('remate:lab-quien', quien.trim());
    setAviso(`Guardadas ${ms.length} frutas (${foto.conjunto === 'prueba' ? 'para prueba' : 'para entrenar'}).`);
    setFoto(null);
    void recargar();
  }

  async function correrEntrenamiento() {
    setAviso('');
    setOcupado('Entrenando…');
    try {
      const r = await entrenar(muestras, epocas, setProgreso);
      setRed(r.red);
      if (r.resultado) setResultado(r.resultado);
      else setAviso('Entrenada, pero no hay fotos de prueba: no se puede comparar todavía.');
    } catch (e) {
      setAviso(e instanceof Error ? e.message : 'No se pudo entrenar.');
    } finally {
      setOcupado('');
    }
  }

  const cuenta = (c: Muestra['conjunto'], e: Etapa) => muestras.filter((m) => m.conjunto === c && m.etapa === e).length;
  const cuentaDef = (c: Muestra['conjunto'], d: Defecto) => muestras.filter((m) => m.conjunto === c && m.defectos.includes(d)).length;
  const fotosDe = (c: Muestra['conjunto']) => new Set(muestras.filter((m) => m.conjunto === c).map((m) => m.grupo)).size;
  const marcadas = foto ? foto.etiquetas.filter(Boolean).length : 0;
  const frutasVista: Fruta[] = foto
    ? foto.frutas.map((f, i) => ({
        ...f,
        etapa: foto.etiquetas[i] ?? f.etapa,
        defectos: foto.marcas[i],
        dudas: [],
        revisar: !foto.etiquetas[i],
        corregida: !!foto.etiquetas[i],
        dano: foto.marcas[i].some((d) => d === 'golpe' || d === 'herida' || d === 'podredumbre'),
      }))
    : [];

  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-5 px-4 py-5">
      <header className="flex items-center gap-3">
        <a href="#/" className="grid size-12 place-items-center rounded-full active:bg-tinta/5" aria-label="Volver a la app">
          <ArrowLeft className="size-6" />
        </a>
        <div>
          <h1 className="flex items-center gap-2 font-titular text-2xl font-extrabold tracking-tight">
            <FlaskConical className="size-6 text-accion" aria-hidden /> Laboratorio
          </h1>
          <p className="text-sm text-tinta/70">Etiqueta frutas de tus fotos, entrena la red aquí mismo y compárala con la regla de color.</p>
        </div>
      </header>

      {aviso && (
        <p role="status" className="rounded-2xl bg-accion-suave px-4 py-3 text-sm font-semibold text-accion">
          {aviso}
        </p>
      )}

      {/* 1. Etiquetar */}
      <section className="tarjeta flex flex-col gap-4 p-4">
        <h2 className="text-lg font-bold">1. Etiquetar</h2>
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Quién etiqueta
            <input
              value={quien}
              onChange={(e) => setQuien(e.target.value)}
              placeholder="Tu nombre"
              className="h-12 rounded-xl border border-regla bg-hoja px-3 font-normal"
            />
          </label>
          <div className="flex flex-col gap-1 text-sm font-semibold">
            Producto {fijo ? '(fijo)' : '(lo adivina la app; toca para fijarlo)'}
            <div className="flex flex-wrap gap-1.5">
              {PRODUCTOS.map((p) => (
                <button
                  key={p}
                  onClick={() => {
                    setFijo(fijo === p ? null : p);
                    // La regla de color depende del producto: se vuelve a analizar la foto.
                    if (foto && foto.producto !== p) void abrirFoto(foto.src, foto.nombre, p);
                  }}
                  aria-pressed={(foto?.producto ?? fijo) === p}
                  className={cn('h-12 rounded-xl border border-regla px-3 font-semibold', (foto?.producto ?? fijo) === p && 'border-accion bg-accion-suave text-accion')}
                >
                  {NOMBRE_PRODUCTO[p].varios}
                </button>
              ))}
            </div>
          </div>
        </div>

        <input
          ref={entrada}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void abrirFoto(URL.createObjectURL(f), f.name);
            e.target.value = '';
          }}
        />

        {!foto ? (
          <div className="flex flex-wrap gap-2">
            <button className="boton" onClick={() => entrada.current?.click()} disabled={!!ocupado}>
              <ImagePlus className="size-5" aria-hidden /> Agregar una foto
            </button>
            <button className="boton-claro" onClick={() => void abrirFoto('/ejemplos/bananas.jpg', 'bananas.jpg')} disabled={!!ocupado}>
              Foto de ejemplo
            </button>
          </div>
        ) : (
          <>
            <p className="text-sm text-tinta/70">
              Elige una etapa y toca cada fruta. Después elige un defecto y toca las que lo tienen (otra vez para quitarlo): una fruta puede tener
              varios. Las de línea cortada todavía no tienen etapa y no se guardan. Mira la fruta, no lo que diría la regla.
            </p>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Etapa para marcar">
              {ETAPAS.map((e) => (
                <button
                  key={e}
                  role="radio"
                  aria-checked={pincel.tipo === 'etapa' && pincel.e === e}
                  onClick={() => setPincel({ tipo: 'etapa', e })}
                  className={cn('flex h-12 items-center gap-2 rounded-xl border-2 px-3 font-semibold', pincel.tipo === 'etapa' && pincel.e === e ? 'border-tinta' : 'border-regla')}
                >
                  <span className="size-4 rounded-full" style={{ background: COLOR_ETAPA[e] }} aria-hidden />
                  {NOMBRE_ETAPA[e]}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Defecto para marcar">
              {DEFECTOS.map((d) => (
                <button
                  key={d}
                  role="radio"
                  aria-checked={pincel.tipo === 'defecto' && pincel.d === d}
                  onClick={() => setPincel({ tipo: 'defecto', d })}
                  className={cn(
                    'h-11 rounded-xl border-2 px-3 text-sm font-semibold',
                    pincel.tipo === 'defecto' && pincel.d === d ? 'border-alerta bg-alerta-suave text-alerta' : 'border-regla',
                  )}
                >
                  {NOMBRE_DEFECTO[d]} ({foto.marcas.filter((m) => m.includes(d)).length})
                </button>
              ))}
            </div>
            <FotoMarcada
              foto={foto.canvas}
              ancho={foto.ancho}
              alto={foto.alto}
              frutas={frutasVista}
              alTocar={(i) => {
                if (pincel.tipo === 'etapa') {
                  const et = [...foto.etiquetas];
                  et[i] = et[i] === pincel.e ? null : pincel.e;
                  setFoto({ ...foto, etiquetas: et });
                } else {
                  const mk = foto.marcas.map((m, k) => (k !== i ? m : m.includes(pincel.d) ? m.filter((x) => x !== pincel.d) : [...m, pincel.d]));
                  setFoto({ ...foto, marcas: mk });
                }
              }}
            />
            <div className="flex flex-wrap items-center gap-2 text-sm">
              {pincel.tipo === 'etapa' && (
                <button className="boton-claro" onClick={() => setFoto({ ...foto, etiquetas: foto.etiquetas.map((x) => x ?? pincel.e) })}>
                  Las que faltan, {NOMBRE_ETAPA[pincel.e].toLowerCase()}
                </button>
              )}
              <button
                className="boton-claro"
                onClick={() => setFoto({ ...foto, conjunto: foto.conjunto === 'prueba' ? 'entrenar' : 'prueba' })}
                aria-label="Cambiar si la foto es para entrenar o para prueba"
              >
                Esta foto va a: <strong>{foto.conjunto === 'prueba' ? 'prueba' : 'entrenar'}</strong>
              </button>
            </div>
            <div className="flex flex-col gap-1.5 text-sm font-semibold">
              ¿A dónde mandarías esta caja? (opcional, para el modelo de aptitud)
              <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Destino correcto de la caja">
                {DESTINOS_APTITUD.map((d) => (
                  <button
                    key={d}
                    role="radio"
                    aria-checked={foto.destino === d}
                    onClick={() => setFoto({ ...foto, destino: foto.destino === d ? null : d })}
                    className={cn('h-11 rounded-xl border-2 px-3', foto.destino === d ? 'border-accion bg-accion-suave text-accion' : 'border-regla')}
                  >
                    {NOMBRE_DESTINO[d]}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="boton" onClick={() => void guardarFoto()} disabled={!marcadas}>
                Guardar {marcadas} de {foto.frutas.length} frutas
              </button>
              <button className="boton-claro" onClick={() => setFoto(null)}>
                Descartar
              </button>
            </div>
          </>
        )}
        {ocupado && <p className="text-sm font-semibold text-tinta/70">{ocupado}</p>}
      </section>

      {/* 2. Datos */}
      <section className="tarjeta flex flex-col gap-3 p-4">
        <h2 className="text-lg font-bold">2. Datos guardados en este teléfono</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm tabular-nums">
            <thead>
              <tr className="text-left text-tinta/70">
                <th className="py-1 pr-3 font-semibold">Conjunto</th>
                {ETAPAS.map((e) => (
                  <th key={e} className="py-1 pr-3 font-semibold">
                    {NOMBRE_ETAPA[e]}
                  </th>
                ))}
                {DEFECTOS.map((d) => (
                  <th key={d} className="py-1 pr-3 font-semibold text-alerta">
                    {NOMBRE_DEFECTO[d]}
                  </th>
                ))}
                <th className="py-1 font-semibold">Fotos</th>
              </tr>
            </thead>
            <tbody>
              {(['entrenar', 'prueba'] as const).map((c) => (
                <tr key={c} className="border-t border-regla">
                  <td className="py-1.5 pr-3 font-semibold">{c === 'entrenar' ? 'Entrenar' : 'Prueba'}</td>
                  {ETAPAS.map((e) => (
                    <td key={e} className="py-1.5 pr-3">
                      {cuenta(c, e)}
                    </td>
                  ))}
                  {DEFECTOS.map((d) => (
                    <td key={d} className="py-1.5 pr-3">
                      {cuentaDef(c, d)}
                    </td>
                  ))}
                  <td className="py-1.5">{fotosDe(c)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <input
          ref={entradaDatos}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (!f) return;
            const n = await importar(f);
            setAviso(`Importadas ${n} frutas.`);
            void recargar();
          }}
        />
        <div className="flex flex-wrap gap-2">
          <button className="boton-claro" onClick={() => exportar(muestras)} disabled={!muestras.length}>
            <Download className="size-4" aria-hidden /> Exportar
          </button>
          <button className="boton-claro" onClick={() => entradaDatos.current?.click()}>
            <Upload className="size-4" aria-hidden /> Importar de otro teléfono
          </button>
          <button
            className="boton-claro text-alerta"
            disabled={!muestras.length}
            onClick={async () => {
              if (!confirm(`¿Borrar las ${muestras.length} frutas etiquetadas de este teléfono?`)) return;
              await borrarMuestras();
              void recargar();
            }}
          >
            <Trash2 className="size-4" aria-hidden /> Borrar todo
          </button>
        </div>
      </section>

      {/* 3. Entrenar */}
      <section className="tarjeta flex flex-col gap-3 p-4">
        <h2 className="text-lg font-bold">3. Entrenar la red</h2>
        <p className="text-sm text-tinta/70">
          Red convolucional pequeña sobre recortes de 64 × 64 px, con giros y cambios de brillo, y tres salidas: etapa, defectos y producto.
          Entrena solo con las fotos de «entrenar». La MobileNet ajustada en Colab (más precisa) se publica en <code>public/modelo/</code>.
        </p>
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Épocas
            <input
              type="number"
              min={5}
              max={200}
              value={epocas}
              onChange={(e) => setEpocas(Math.max(5, Math.min(200, Number(e.target.value) || 30)))}
              className="h-12 w-24 rounded-xl border border-regla bg-hoja px-3 font-normal tabular-nums"
            />
          </label>
          <button className="boton" onClick={() => void correrEntrenamiento()} disabled={!!ocupado || !muestras.length}>
            Entrenar con {muestras.filter((m) => m.conjunto === 'entrenar').length} frutas
          </button>
        </div>
        {progreso && (
          <div className="flex flex-col gap-1.5">
            <div className="h-3 overflow-hidden rounded-full bg-regla" role="progressbar" aria-valuenow={progreso.epoca} aria-valuemax={progreso.epocas}>
              <div className="h-full bg-accion transition-[width]" style={{ width: pct(progreso.epoca / progreso.epocas) }} />
            </div>
            <p className="text-sm tabular-nums text-tinta/70">
              Época {progreso.epoca} de {progreso.epocas} · pérdida {progreso.perdida.toFixed(3).replace('.', ',')} · aciertos al entrenar {pct(progreso.exactitud)}
            </p>
          </div>
        )}
        {red && (
          <div className="flex flex-wrap gap-2">
            <button
              className="boton"
              onClick={async () => {
                await usarEnTelefono(red, resultado?.umbrales);
                olvidarModelo();
                setAviso('Listo: la app ya usa esta red en este teléfono.');
              }}
            >
              <Smartphone className="size-5" aria-hidden /> Usar en este teléfono
            </button>
            <button className="boton-claro" onClick={() => void descargar(red)}>
              <Download className="size-4" aria-hidden /> Descargar para publicarla
            </button>
          </div>
        )}
      </section>

      {/* 4. Resultado */}
      <section className="tarjeta flex flex-col gap-4 p-4">
        <h2 className="text-lg font-bold">4. Red contra regla de color</h2>
        {!resultado ? (
          <p className="text-sm text-tinta/70">Todavía no hay resultado. Hace falta entrenar con al menos una foto marcada para prueba.</p>
        ) : (
          <ResultadoVista r={resultado} />
        )}
      </section>

      {/* 5. Aptitud */}
      <AptitudVista />

      {/* 6. Ordenador */}
      <SimulacionVista />

      {/* 7. Datos de demostración */}
      <DemoVista />
    </div>
  );
}

/** Datos de demostración: tres semanas simuladas y diez lotes de hoy, marcados como tales. */
function DemoVista() {
  const [estado, setEstado] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [seguro, setSeguro] = useState(false);
  const donde = conServidor ? 'en el servidor (los ven todos los teléfonos)' : 'solo en este equipo (no hay servidor)';
  return (
    <section className="tarjeta flex flex-col gap-3 p-4">
      <h2 className="text-lg font-bold">7. Datos de demostración</h2>
      <p className="text-sm text-tinta/70">
        Tres semanas de cierres simulados (unos 300 lotes) y diez lotes de la última hora, con ubicación en el mercado. Las respuestas salen de las mismas
        preferencias inventadas de la simulación: sirven para que la demo no empiece vacía, no son datos del Abasto. La pantalla del escenario dice que son de
        demostración. Se cargan {donde}.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          className="boton"
          disabled={ocupado}
          onClick={async () => {
            setOcupado(true);
            setEstado('Cargando…');
            const r = await cargarDemo();
            setOcupado(false);
            setEstado(r.error ? `Se cargaron ${r.lotes} lotes y falló el resto: ${r.error}` : `Listo: ${r.lotes} lotes de demostración.`);
          }}
        >
          Cargar datos de demostración
        </button>
        <button
          className={cn('boton-claro', seguro && 'border-alerta text-alerta')}
          disabled={ocupado}
          onClick={async () => {
            if (!seguro) return setSeguro(true);
            setSeguro(false);
            setOcupado(true);
            const r = await quitarDemo();
            setOcupado(false);
            setEstado(r.error ? `No se pudieron borrar del servidor: ${r.error}` : 'Listo: se quitaron los datos de demostración. Los lotes de verdad quedan.');
          }}
        >
          <Trash2 className="size-4" aria-hidden />
          {seguro ? '¿Seguro? Toca otra vez para quitarlos' : 'Quitar datos de demostración'}
        </button>
      </div>
      {estado && <p className="text-sm text-tinta/80">{estado}</p>}
    </section>
  );
}

function SimulacionVista() {
  const [res, setRes] = useState<{ fija: ResultadoPolitica; aprendida: ResultadoPolitica } | null>(null);
  const [olvidado, setOlvidado] = useState(false);
  const filas = res
    ? [
        { nombre: 'Orden fijo (jerarquía)', d: res.fija },
        { nombre: 'Orden aprendido', d: res.aprendida },
      ]
    : [];
  return (
    <section className="tarjeta flex flex-col gap-3 p-4">
      <h2 className="text-lg font-bold">6. El ordenador: ¿aprende?</h2>
      <p className="text-sm text-tinta/70">
        300 lotes al azar y cinco convenios con preferencias escondidas que inventamos nosotros (el ordenador no las conoce). Los dos órdenes ven los mismos
        lotes y las mismas respuestas. Prueba el mecanismo; no promete un resultado en el mercado.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          className="boton"
          onClick={() => {
            const lotes = lotesAlAzar(300, Date.now() % 1000);
            setRes({ fija: simular(lotes, false), aprendida: simular(lotes, true) });
          }}
        >
          Correr la simulación
        </button>
        <button
          className="boton-claro"
          onClick={() => {
            olvidarLoAprendido();
            setOlvidado(true);
          }}
        >
          Olvidar lo aprendido en la app
        </button>
      </div>
      {olvidado && <p className="text-sm text-ok">Listo: el ordenador vuelve a empezar sin respuestas, solo con la jerarquía.</p>}
      {res && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm tabular-nums">
            <thead>
              <tr className="border-b border-regla text-tinta/70">
                <th className="py-1 font-semibold">Orden</th>
                <th className="py-1 font-semibold">Aceptado al primer aviso</th>
                <th className="py-1 font-semibold">Esperas por lote</th>
                <th className="py-1 font-semibold">Personas</th>
                <th className="py-1 font-semibold">Animales</th>
                <th className="py-1 font-semibold">Compost</th>
              </tr>
            </thead>
            <tbody>
              {filas.map((f) => (
                <tr key={f.nombre} className="border-b border-regla/60">
                  <td className="py-1.5 font-semibold">{f.nombre}</td>
                  <td className="py-1.5">{pct(f.d.primero)}</td>
                  <td className="py-1.5">{f.d.esperas.toFixed(2).replace('.', ',')}</td>
                  <td className="py-1.5">{(f.d.kg.personas / 1000).toFixed(1).replace('.', ',')} t</td>
                  <td className="py-1.5">{(f.d.kg.animales / 1000).toFixed(1).replace('.', ',')} t</td>
                  <td className="py-1.5">{(f.d.kg.compost / 1000).toFixed(1).replace('.', ',')} t</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-sm text-tinta/70">
            Aprendido, aceptado al primer aviso por tramos de 50 lotes: {res.aprendida.curva.map(pct).join(' → ')}. Ojo: al dejar de ofrecer a quien casi nunca acepta,
            se ahorra espera pero algo más puede terminar en compost.
          </p>
        </div>
      )}
    </section>
  );
}

function ResultadoVista({ r }: { r: Resultado }) {
  const { comparacion: c } = r;
  const filas = [
    { nombre: 'Nuestra red', d: c.red, grave: r.graveRed },
    { nombre: 'Regla de color', d: c.regla, grave: r.graveRegla },
  ];
  return (
    <>
      <p className="text-sm text-tinta/70">
        {c.n} frutas de prueba, de fotos que la red no vio. Entrenada con {r.entrenadas} frutas ({new Date(r.fecha).toLocaleString('es-BO')}).
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm tabular-nums">
          <thead>
            <tr className="text-left text-tinta/70">
              <th className="py-1 pr-3 font-semibold">Método</th>
              <th className="py-1 pr-3 font-semibold">Aciertos</th>
              <th className="py-1 pr-3 font-semibold">IC 95 % (Wilson)</th>
              <th className="py-1 pr-3 font-semibold">F1 macro</th>
              <th className="py-1 font-semibold">Defecto peligroso que no vio, o pasada leída como sana</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((f) => (
              <tr key={f.nombre} className="border-t border-regla">
                <td className="py-1.5 pr-3 font-semibold">{f.nombre}</td>
                <td className="py-1.5 pr-3">
                  {f.d.aciertos}/{c.n} ({pct(f.d.aciertos / c.n)})
                </td>
                <td className="py-1.5 pr-3">
                  {pct(f.d.ic[0])} a {pct(f.d.ic[1])}
                </td>
                <td className="py-1.5 pr-3">{f.d.f1.toFixed(2).replace('.', ',')}</td>
                <td className="py-1.5">{f.grave}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm">
        <strong>McNemar exacto:</strong> la red acierta y la regla falla en {c.b} frutas; al revés, en {c.c}. p = {c.p < 0.001 ? '< 0,001' : c.p.toFixed(3).replace('.', ',')}.{' '}
        {c.p < 0.05
            ? c.b > c.c
              ? 'La red es mejor que la regla en esta prueba.'
              : 'La regla es mejor que la red en esta prueba.'
            : 'La diferencia no es significativa con estos datos.'}
        {c.n < 30 && ' Con menos de 30 frutas de prueba, tómalo solo como indicio.'}
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Confusion titulo="Nuestra red" m={c.red.matriz} />
        <Confusion titulo="Regla de color" m={c.regla.matriz} />
      </div>
      {r.defectos && Object.keys(r.defectos).length > 0 && (
        <div className="overflow-x-auto">
          <p className="mb-1 text-sm font-semibold">Defectos: cuánto del defecto real ve cada método (recall), con IC 95 %</p>
          <table className="w-full text-sm tabular-nums">
            <thead>
              <tr className="text-left text-tinta/70">
                <th className="py-1 pr-3 font-semibold">Defecto</th>
                <th className="py-1 pr-3 font-semibold">Reales</th>
                <th className="py-1 pr-3 font-semibold">Red: ve</th>
                <th className="py-1 pr-3 font-semibold">Regla: ve</th>
                <th className="py-1 pr-3 font-semibold">Falsas alarmas (red / regla)</th>
                <th className="py-1 font-semibold">Umbral de duda</th>
              </tr>
            </thead>
            <tbody>
              {(Object.entries(r.defectos) as [Defecto, NonNullable<Resultado['defectos'][Defecto]>][]).map(([d, m]) => (
                <tr key={d} className="border-t border-regla">
                  <td className="py-1.5 pr-3 font-semibold">{NOMBRE_DEFECTO[d]}</td>
                  <td className="py-1.5 pr-3">{m.red.reales}</td>
                  <td className="py-1.5 pr-3">
                    {pct(m.red.recall)} ({pct(m.red.icRecall[0])} a {pct(m.red.icRecall[1])})
                  </td>
                  <td className="py-1.5 pr-3">
                    {pct(m.regla.recall)} ({pct(m.regla.icRecall[0])} a {pct(m.regla.icRecall[1])})
                  </td>
                  <td className="py-1.5 pr-3">
                    {m.red.fp} / {m.regla.fp}
                  </td>
                  <td className="py-1.5">{r.umbrales?.[d] !== undefined ? r.umbrales[d]!.toFixed(2).replace('.', ',') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-1 text-xs text-tinta/65">
            El umbral de duda se calibra para ver al menos el 95 % del moho, la podredumbre y el verdeo. Como se calibra y se mide sobre las mismas fotos
            de prueba, el recall de la red sale optimista: para el pitch, medir con un tercer grupo de fotos.
          </p>
        </div>
      )}
    </>
  );
}

function AptitudVista() {
  const [ejemplos, setEjemplos] = useState(leerEjemplosAptitud);
  const [modelo, setModelo] = useState(leerModeloAptitud);
  const rechazos = ejemplosDeRechazos(useLotes());
  const ev = evaluarAptitud(ejemplos, modelo);
  const ent = [...ejemplos.filter((e) => e.conjunto === 'entrenar'), ...rechazos];
  return (
    <section className="tarjeta flex flex-col gap-3 p-4">
      <h2 className="text-lg font-bold">5. Aptitud: ¿a qué destino va cada caja?</h2>
      <p className="text-sm text-tinta/70">
        Regresión logística multinomial sobre lo que midió la IA (producto, madurez, cada defecto y superficie manchada), entrenada con el destino que eligió
        quien etiqueta. Las reglas de seguridad son un candado: el modelo solo elige entre los destinos permitidos. Hacen falta {MIN_EJEMPLOS} cajas para entrenar.
      </p>
      <table className="w-full text-sm tabular-nums">
        <thead>
          <tr className="text-left text-tinta/70">
            <th className="py-1 pr-3 font-semibold">Conjunto</th>
            {DESTINOS_APTITUD.map((d) => (
              <th key={d} className="py-1 pr-3 font-semibold">
                {NOMBRE_DESTINO[d]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(['entrenar', 'prueba'] as const).map((c) => (
            <tr key={c} className="border-t border-regla">
              <td className="py-1.5 pr-3 font-semibold">{c === 'entrenar' ? 'Entrenar' : 'Prueba'}</td>
              {DESTINOS_APTITUD.map((d) => (
                <td key={d} className="py-1.5 pr-3">
                  {ejemplos.filter((e) => e.conjunto === c && e.destino === d).length}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex flex-wrap gap-2">
        <button
          className="boton"
          disabled={ent.length < MIN_EJEMPLOS}
          onClick={() => {
            const m = entrenarAptitud([...ejemplos, ...rechazos]);
            guardarModeloAptitud(m);
            setModelo(m);
          }}
        >
          Entrenar con {ent.length} cajas{rechazos.length > 0 && ` (${rechazos.length} de rechazos «por el estado»)`}
        </button>
        <button
          className="boton-claro text-alerta"
          disabled={!ejemplos.length}
          onClick={() => {
            if (!confirm(`¿Borrar las ${ejemplos.length} cajas etiquetadas y el modelo de aptitud?`)) return;
            borrarEjemplosAptitud();
            setEjemplos([]);
            setModelo(null);
          }}
        >
          <Trash2 className="size-4" aria-hidden /> Borrar
        </button>
      </div>
      {modelo ? (
        <p className="text-sm text-ok">La app ya usa este modelo para recomendar ({modelo.n} cajas).</p>
      ) : (
        <p className="text-sm text-tinta/70">Sin modelo: la app recomienda solo por la jerarquía (personas, animales, compost) y lo dice.</p>
      )}
      {ev.n > 0 && (
        <table className="w-full text-sm tabular-nums">
          <thead>
            <tr className="text-left text-tinta/70">
              <th className="py-1 pr-3 font-semibold">Método</th>
              <th className="py-1 pr-3 font-semibold">Acierta el destino</th>
              <th className="py-1 font-semibold">Manda a personas o animales lo que era compost o relleno</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-regla">
              <td className="py-1.5 pr-3 font-semibold">Solo reglas</td>
              <td className="py-1.5 pr-3">
                {ev.reglas}/{ev.n} ({pct(ev.reglas / ev.n)})
              </td>
              <td className="py-1.5">{ev.graveReglas}</td>
            </tr>
            <tr className="border-t border-regla">
              <td className="py-1.5 pr-3 font-semibold">Modelo + reglas</td>
              <td className="py-1.5 pr-3">
                {ev.modelo}/{ev.n} ({pct(ev.modelo / ev.n)})
              </td>
              <td className="py-1.5">{ev.graveModelo}</td>
            </tr>
          </tbody>
        </table>
      )}
    </section>
  );
}

function Confusion({ titulo, m }: { titulo: string; m: Matriz }) {
  const max = Math.max(1, ...m.m.flat());
  return (
    <figure className="flex flex-col gap-1.5">
      <figcaption className="text-sm font-semibold">{titulo}: real (filas) contra leída (columnas)</figcaption>
      <table className="text-xs tabular-nums">
        <thead>
          <tr>
            <th />
            {m.clases.map((k) => (
              <th key={k} className="px-1 py-1 font-semibold text-tinta/70">
                {NOMBRE_ETAPA[k as Etapa]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {m.m.map((fila, i) => (
            <tr key={i}>
              <th className="pr-2 text-left font-semibold text-tinta/70">{NOMBRE_ETAPA[m.clases[i] as Etapa]}</th>
              {fila.map((v, j) => (
                <td
                  key={j}
                  className={cn('h-9 min-w-12 text-center', i === j && 'font-bold')}
                  style={{ background: v ? `color-mix(in oklab, ${i === j ? '#3b6b26' : '#b3261e'} ${Math.round((v / max) * 55) + 8}%, white)` : undefined }}
                >
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
