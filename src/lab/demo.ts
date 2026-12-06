/**
 * Datos de demostración. Todo lo de aquí es SIMULADO: las respuestas de los convenios salen de las preferencias
 * inventadas de la simulación (GUSTOS), y los puestos son puntos al azar dentro del contorno del mercado.
 * Cada lote lleva `demo: true`: la app lo dice en pantalla y se borra con «Quitar datos de demostración».
 *
 * - Historial: tres semanas de cierres (unos 14 lotes por día), con la cascada completa y el ordenador
 *   aprendiendo en el camino, para que en la demo ya tenga respuestas y explique su orden.
 * - Hoy: 10 lotes de la última hora, entregados, por recoger y uno que fue a la planta, con ubicación y foto.
 */
import type { Lote, MotivoRechazo, Producto, Rasgos } from '../tipos.ts';
import { sinDefectos } from '../tipos.ts';
import { convenio } from '../destino/convenios.ts';
import { entrenarOrdenador, opciones, rutaDe, vector, type Ejemplo, type Modelo } from '../destino/ordenador.ts';
import { vidaUtil } from '../reglas.ts';
import { CONTORNO_MERCADO } from '../datos/ubicacion.ts';
import { GUSTOS, lotesAlAzar } from './simulacion.ts';

const DIAS = 21;
const POR_DIA = 14;
const SANA = { verde: 2, punto: 12, madura: 2, pasada: 0 };
const MADURA = { verde: 0, punto: 3, madura: 11, pasada: 2 };
const PASADA = { verde: 0, punto: 0, madura: 4, pasada: 12 };
// El moho es un defecto aparte, no una etapa: 3 de las 16 frutas lo tienen.
const CON_MOHO = { verde: 0, punto: 2, madura: 9, pasada: 5 };
const sanos = sinDefectos();
const MOHO = { ...sinDefectos(), moho: 3 };
const HOY_LOTES: Omit<Rasgos, 'hora'>[] = [
  { producto: 'tomate', kilos: 36, etapas: SANA, defectos: sanos, dano: 0.05 },
  { producto: 'banana', kilos: 54, etapas: PASADA, defectos: sanos, dano: 0.15 },
  { producto: 'mandarina', kilos: 36, etapas: SANA, defectos: sanos, dano: 0.04 },
  { producto: 'banana', kilos: 18, etapas: MADURA, defectos: sanos, dano: 0.08 },
  { producto: 'tomate', kilos: 18, etapas: CON_MOHO, defectos: MOHO, dano: 0.25 },
  { producto: 'mandarina', kilos: 54, etapas: SANA, defectos: sanos, dano: 0.06 },
  { producto: 'banana', kilos: 36, etapas: PASADA, defectos: sanos, dano: 0.18 },
  { producto: 'tomate', kilos: 54, etapas: MADURA, defectos: sanos, dano: 0.1 },
  { producto: 'banana', kilos: 72, etapas: PASADA, defectos: sanos, dano: 0.2 },
  { producto: 'tomate', kilos: 36, etapas: SANA, defectos: sanos, dano: 0.05 },
];
const HOY = HOY_LOTES.length;
const FOTOS: Partial<Record<Producto, string>> = { banana: '/ejemplos/bananas.jpg', tomate: '/ejemplos/tomates.jpg', mandarina: '/ejemplos/mandarinas.jpg' };

function azar(semilla: number) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function dentro(lng: number, lat: number) {
  let si = false;
  for (let i = 0, j = CONTORNO_MERCADO.length - 1; i < CONTORNO_MERCADO.length; j = i++) {
    const [xi, yi] = CONTORNO_MERCADO[i];
    const [xj, yj] = CONTORNO_MERCADO[j];
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) si = !si;
  }
  return si;
}

/** Puestos de ejemplo: número y un punto dentro del mercado. */
function puestos(rnd: () => number, n = 28) {
  const lngs = CONTORNO_MERCADO.map((p) => p[0]);
  const lats = CONTORNO_MERCADO.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...lngs), Math.max(...lngs), Math.min(...lats), Math.max(...lats)];
  const usados = new Set<string>();
  const out: { puesto: string; lat: number; lng: number }[] = [];
  while (out.length < n) {
    const lng = x0 + rnd() * (x1 - x0);
    const lat = y0 + rnd() * (y1 - y0);
    if (!dentro(lng, lat)) continue;
    const puesto = String(1 + Math.floor(rnd() * 480));
    if (usados.has(puesto)) continue;
    usados.add(puesto);
    out.push({ puesto, lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) });
  }
  return out;
}

/** Por qué dice que no cada convenio, coherente con sus preferencias inventadas. */
function motivo(id: string, r: Rasgos): MotivoRechazo {
  if (id === 'banco') return r.kilos < 20 ? 'poco' : 'estado';
  if (id === 'comedor') return r.kilos > 40 ? 'lleno' : 'producto';
  if (id === 'cerdos') return r.producto === 'mandarina' ? 'producto' : 'poco';
  if (id === 'lecheria') return 'producto';
  return r.kilos > 40 ? 'lleno' : 'otro';
}

/** El día `dias` atrás, a la hora `h` (hora local del teléfono). */
function aLas(ahora: number, dias: number, h: number) {
  const d = new Date(ahora);
  d.setDate(d.getDate() - dias);
  d.setHours(0, 0, 0, 0);
  return d.getTime() + h * 3600_000;
}

export function generarDemo(ahora = Date.now(), semilla = 2026): Lote[] {
  const rnd = azar(semilla);
  const lugares = puestos(rnd);
  const base = lotesAlAzar(DIAS * POR_DIA + HOY * 3, semilla);
  const ejemplos: Ejemplo[] = [];
  let modelo: Modelo | null = null;
  const lotes: Lote[] = [];
  let k = 0;

  const armar = (creado: number, hoy: boolean, propio?: Omit<Rasgos, 'hora'>): Lote | null => {
    const sorteo = base[k++];
    const u = sorteo.u;
    let r: Rasgos = propio ? { ...propio, hora: 0 } : sorteo.r;
    const hora = new Date(creado).getHours() + new Date(creado).getMinutes() / 60;
    r = { ...r, hora };
    const dia = new Date(creado).toDateString();
    const kilosHoy: Record<string, number> = {};
    for (const l of lotes) if (new Date(l.creado).toDateString() === dia && l.aceptadoPor) kilosHoy[l.aceptadoPor] = (kilosHoy[l.aceptadoPor] ?? 0) + l.kilos;
    const ruta = rutaDe(opciones(r, modelo, kilosHoy));
    if (!ruta.length) return null;
    const respuestas: Lote['respuestas'] = [];
    let t = creado;
    let aceptadoPor = '';
    for (const id of ruta) {
      const c = convenio(id)!;
      if (c.autoAcepta) {
        aceptadoPor = id;
        break;
      }
      const acepta = u[id] < (GUSTOS[id]?.(r) ?? 0);
      // Contestan entre 1 y 9 minutos después de recibir el aviso (dentro de la ventana de 6 horas).
      t += (1 + rnd() * 8) * 60_000;
      respuestas.push({ convenio: id, acepta, en: Math.min(t, ahora - 30_000), ...(acepta ? {} : { motivo: motivo(id, r) }) });
      ejemplos.push({ convenio: id, x: vector(r), acepta });
      if (acepta) {
        aceptadoPor = id;
        break;
      }
    }
    const lugar = lugares[Math.floor(rnd() * lugares.length)];
    const c = convenio(aceptadoPor)!;
    const conteo = Object.values(r.etapas).reduce((a, b) => a + b, 0);
    return {
      ...r,
      id: `demo-${creado.toString(36)}-${k}`,
      puesto: lugar.puesto,
      cajas: Math.max(1, Math.round(r.kilos / 18)),
      conteo,
      vida: vidaUtil(r.etapas, r.defectos),
      creado,
      foto: hoy ? FOTOS[r.producto]! : '',
      ruta,
      respuestas,
      estado: 'aceptado',
      aceptadoPor,
      aceptadoEn: respuestas.at(-1)?.en ?? creado,
      pago: Math.round(r.kilos * (c.precioKg[r.producto] ?? 0)),
      ubicacion: { lat: lugar.lat, lng: lugar.lng, precision: 8 + Math.round(rnd() * 20) },
      demo: true,
    };
  };

  for (let dias = DIAS; dias >= 1; dias--) {
    for (let i = 0; i < POR_DIA; i++) {
      // Cierre del mercado: entre las 16:00 y las 19:00.
      const l = armar(aLas(ahora, dias, 16 + rnd() * 3), false);
      if (l) lotes.push({ ...l, estado: 'entregado', entregadoCon: 0.82 + rnd() * 0.15 });
      if (ejemplos.length && lotes.length % 10 === 0) modelo = entrenarOrdenador(ejemplos, 80);
    }
  }

  // Hoy: la última hora, del más viejo al más nuevo. Los tres primeros ya se entregaron.
  // Producto, estado y kilos van con la foto de ejemplo (tomates y mandarinas sanos, bananas maduras);
  // las respuestas siguen saliendo de las preferencias simuladas.
  const hoy: Lote[] = [];
  HOY_LOTES.forEach((propio, i) => {
    const l = armar(ahora - (58 - i * 5.5) * 60_000, true, propio);
    if (l) hoy.push(l);
  });
  hoy.forEach((l, i) => lotes.push(i < 3 && !convenio(l.aceptadoPor)?.autoAcepta ? { ...l, estado: 'entregado', entregadoCon: 0.9 } : l));
  return lotes;
}
