/**
 * Viabilidad económica (criterio F): cuentas por día del punto de acopio en el Nuevo Abasto.
 * Cada supuesto está a la vista y se puede mover en `#/economia`. Fuentes y estado de cada valor:
 * docs/investigacion/notas/economia.md.
 *
 * Modelo:
 * - Del orgánico del mercado, una parte se desvía del relleno y se reparte en personas, animales y compost.
 * - El acopio (una persona) lleva lo de personas y compost; los criadores recogen lo suyo y pagan por kilo a la casera.
 * - La alcaldía paga al acopio por tonelada desviada, menos de lo que le cuesta recogerla y enterrarla.
 */

export interface Supuestos {
  /** Orgánico que genera el mercado, t/día. */
  organicoDia: number;
  /** Parte que se desvía del relleno (0 a 1). */
  desvio: number;
  /** Reparto de lo desviado (suman 1). */
  partePersonas: number;
  parteAnimales: number;
  /** Lo que le cuesta hoy a la alcaldía recoger, llevar y enterrar una tonelada, Bs/t. */
  costoRelleno: number;
  /** Lo que el acopio cobra a la alcaldía por tonelada desviada, Bs/t. */
  cobroPorTonelada: number;
  /** Flete de un viaje (camioneta o camión chico, ida y vuelta), Bs. */
  fleteViaje: number;
  /** Toneladas por viaje. */
  toneladasViaje: number;
  /** Persona que atiende el acopio, Bs/mes. */
  sueldoMes: number;
  /** Servidor y dominio, Bs/mes. */
  appMes: number;
  /** Flete del criador (más lejos, unos 30 km ida y vuelta), Bs por viaje. */
  fleteCriador: number;
  /** Lo que el criador paga a la casera, Bs/kg. */
  pagoCaseraKg: number;
  /** Precio del maíz, Bs/kg. */
  precioMaizKg: number;
  /** Materia seca de la fruta y del maíz (0 a 1). */
  materiaSecaFruta: number;
  materiaSecaMaiz: number;
  /** Días de trabajo por mes. */
  diasMes: number;
}

/** Valores de partida, con su estado en docs/investigacion/notas/economia.md (5-dic-2026). */
export const SUPUESTOS: Supuestos = {
  organicoDia: 20, // Verificada: Swisscontact, 28-abr-2026 («más de 20 t/día»)
  desvio: 0.15, // [SUPUESTO] medir en el piloto
  partePersonas: 0.2, // [SUPUESTO]
  parteAnimales: 0.4, // [SUPUESTO]
  costoRelleno: 329, // Verificada (precios de 2022): 219,8 recolección + 109,0 disposición, Diagnóstico Nacional, tablas 24 y 25
  cobroPorTonelada: 230, // [SUPUESTO] propuesta: unos dos tercios de lo que le cuesta a la alcaldía
  fleteViaje: 310, // [SUPUESTO] camión de 3 a 5 t, 15 km ida y vuelta, diésel Bs 18,86 (Correo del Sur, 1-dic-2026)
  toneladasViaje: 3, // [SUPUESTO] camión de 3 a 5 t
  sueldoMes: 4170, // [SUPUESTO] salario mínimo Bs 3.300 (Verificada, D.S. 5516) + aportes y aguinaldo
  appMes: 540, // Vercel Pro US$ 20 + Supabase Pro US$ 25 (Verificada) × Bs 12 por dólar [SUPUESTO, redondeo del BCB]
  fleteCriador: 450, // [SUPUESTO] el mismo camión, 30 km ida y vuelta
  pagoCaseraKg: 0.2, // [SUPUESTO] precio del convenio
  precioMaizKg: 2.83, // [SUPUESTO] Bs 130 el quintal de 46 kg (Publiagro, 25-nov-2025: hasta Bs 140)
  materiaSecaFruta: 0.15, // [SUPUESTO] mezcla; banana 21,9 %, cítricos 15,8 %, papaya 8,2 %, tomate 7,3 % (Feedipedia, Verificada)
  materiaSecaMaiz: 0.867, // Verificada: Feedipedia
  diasMes: 26,
};

export interface Resultado {
  toneladas: number;
  tPersonas: number;
  tAnimales: number;
  tCompost: number;
  viajesAcopio: number;
  costoDia: { flete: number; sueldo: number; app: number; total: number };
  ingresoDia: number;
  margenDia: number;
  ahorroAlcaldiaDia: number;
  caserasDia: number;
  /** Lo que le cuesta al criador 1 kg de materia seca de fruta (pago + su flete), contra el maíz. */
  criador: { frutaMS: number; maizMS: number; conviene: boolean };
  /** Toneladas desviadas por día para que el acopio no pierda (null si nunca cierra). */
  equilibrio: number | null;
}

export function calcular(s: Supuestos): Resultado {
  const toneladas = s.organicoDia * s.desvio;
  const tPersonas = toneladas * s.partePersonas;
  const tAnimales = toneladas * s.parteAnimales;
  const tCompost = Math.max(0, toneladas - tPersonas - tAnimales);
  const tAcopio = tPersonas + tCompost;
  const viajesAcopio = tAcopio > 0 ? Math.ceil(tAcopio / s.toneladasViaje) : 0;
  const flete = viajesAcopio * s.fleteViaje;
  const sueldo = s.sueldoMes / s.diasMes;
  const app = s.appMes / s.diasMes;
  const total = flete + sueldo + app;
  const ingresoDia = toneladas * s.cobroPorTonelada;
  const fletePorKg = s.fleteCriador / (s.toneladasViaje * 1000);
  const frutaMS = (s.pagoCaseraKg + fletePorKg) / s.materiaSecaFruta;
  const maizMS = s.precioMaizKg / s.materiaSecaMaiz;
  // Equilibrio: cobro × t = fijos + flete por tonelada de lo que lleva el acopio (sin redondear viajes).
  const parteAcopio = 1 - s.parteAnimales;
  const porTonelada = s.cobroPorTonelada - (parteAcopio * s.fleteViaje) / s.toneladasViaje;
  return {
    toneladas,
    tPersonas,
    tAnimales,
    tCompost,
    viajesAcopio,
    costoDia: { flete, sueldo, app, total },
    ingresoDia,
    margenDia: ingresoDia - total,
    ahorroAlcaldiaDia: toneladas * (s.costoRelleno - s.cobroPorTonelada),
    caserasDia: tAnimales * 1000 * s.pagoCaseraKg,
    criador: { frutaMS, maizMS, conviene: frutaMS < maizMS },
    equilibrio: porTonelada > 0 ? (sueldo + app) / porTonelada : null,
  };
}
