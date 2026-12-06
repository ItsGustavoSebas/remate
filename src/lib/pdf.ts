import type { jsPDF } from 'jspdf';
import type { useIdioma } from '@/i18n';
import type { Destino, Etapa, Lote } from '@/tipos';
import { DEFECTOS, ETAPAS } from '@/tipos';
import type { Situacion } from '@/destino/ordenador';
import { convenio, pagoLote } from '@/destino/convenios';
import { COLOR_ETAPA } from '@/componentes/FotoMarcada';

/*
 * Los PDF de la casera, armados en el teléfono y sin internet (jsPDF se carga solo al pedir uno):
 *
 * - `descargarDocumentoLote`: la **constancia de entrega** si el lote ya se recogió, o la **ficha del lote** si
 *   todavía no. Con la foto, el estado de la fruta, el destino, lo que deja, el recorrido (quién respondió y
 *   cuándo), la verificación de la entrega por foto y líneas para firmar si se imprime.
 * - `descargarReporteDia`: todo el día consolidado, con los totales y una tabla de los lotes.
 *
 * Todo sale de los datos guardados del lote: no se inventa nada. La constancia **no es una factura** (en
 * Bolivia la emite quien está inscrito en Impuestos Nacionales); es el respaldo de que se entregó, y lo dice.
 */

type Textos = ReturnType<typeof useIdioma>['t'];
export type LoteConSituacion = { l: Lote; s: Situacion };

const TINTA: [number, number, number] = [42, 28, 18];
const TINTA_SUAVE: [number, number, number] = [110, 96, 86];
const PAJA: [number, number, number] = [246, 236, 214];
const REGLA: [number, number, number] = [222, 208, 186];
const OK: [number, number, number] = [59, 107, 38];
const ANCHO = 210;
const MARGEN = 18;

const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const bs = (n: number) => `Bs ${n.toLocaleString('es-BO', { maximumFractionDigits: n < 10 ? 1 : 0 })}`;
const kg = (n: number) => `${n.toLocaleString('es-BO', { maximumFractionDigits: n < 10 ? 1 : 0 })} kg`;
const fecha = (ms: number) => new Date(ms).toLocaleDateString('es-BO', { day: 'numeric', month: 'long', year: 'numeric' });
const hora = (ms: number) => new Date(ms).toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit', hour12: false });
const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** El número del lote, corto y legible (de su id). */
export const numeroLote = (l: Lote) => {
  const limpio = l.id.replace(/[^a-z0-9]/gi, '').toUpperCase().slice(-8).padStart(8, '0');
  return `${limpio.slice(0, 4)}-${limpio.slice(4)}`;
};

async function nuevo() {
  const { jsPDF } = await import('jspdf');
  return new jsPDF({ unit: 'mm', format: 'a4' });
}

/** La cabecera: una franja paja con el nombre, el tipo de documento y la fecha. */
function cabecera(doc: jsPDF, titulo: string, derecha: string) {
  doc.setFillColor(...PAJA);
  doc.rect(0, 0, ANCHO, 30, 'F');
  doc.setTextColor(...TINTA);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Rescate del Abasto', MARGEN, 12);
  doc.setFontSize(20);
  doc.text(titulo, MARGEN, 22);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...TINTA_SUAVE);
  doc.text(derecha, ANCHO - MARGEN, 22, { align: 'right' });
}

/** El título de una sección con su raya fina. Devuelve la altura donde sigue el contenido. */
function seccion(doc: jsPDF, titulo: string, y: number) {
  doc.setTextColor(...TINTA);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(titulo, MARGEN, y);
  doc.setDrawColor(...REGLA);
  doc.setLineWidth(0.3);
  doc.line(MARGEN, y + 2, ANCHO - MARGEN, y + 2);
  return y + 8;
}

/** Un dato: el nombre chico arriba y el valor debajo. */
function dato(doc: jsPDF, nombre: string, valor: string, x: number, y: number, ancho = 50) {
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...TINTA_SUAVE);
  doc.text(nombre, x, y);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...TINTA);
  doc.text(doc.splitTextToSize(valor, ancho), x, y + 5);
}

/** El pie, igual en todos: de dónde sale el documento y lo que no es. */
function pie(doc: jsPDF, codigo: string) {
  const paginas = doc.getNumberOfPages();
  for (let p = 1; p <= paginas; p++) {
    doc.setPage(p);
    doc.setDrawColor(...REGLA);
    doc.line(MARGEN, 276, ANCHO - MARGEN, 276);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...TINTA_SUAVE);
    doc.text(
      doc.splitTextToSize(
        'Generado por Rescate del Abasto en el teléfono de la casera, sin internet. No es una factura: es el respaldo de lo que pasó con el lote. ' +
          'La fruta se clasifica por su aspecto: no reemplaza las normas sanitarias. Convenios de ejemplo, sin contacto.',
        ANCHO - MARGEN * 2,
      ),
      MARGEN,
      281,
    );
    doc.text(`${codigo} · página ${p} de ${paginas}`, ANCHO - MARGEN, 291, { align: 'right' });
  }
}

/** La constancia de entrega (si ya se recogió) o la ficha del lote (si todavía no). */
export async function descargarDocumentoLote(l: Lote, s: Situacion, t: Textos) {
  const doc = await nuevo();
  const entregado = s.estado === 'entregado';
  const numero = numeroLote(l);
  const c = convenio(s.convenio ?? l.aceptadoPor ?? l.ruta[0]);
  cabecera(doc, entregado ? 'Constancia de entrega' : 'Ficha del lote', `Lote N.º ${numero}`);

  // Quién, dónde y cuándo.
  let y = 42;
  dato(doc, 'Fecha', `${fecha(l.creado)}, ${hora(l.creado)}`, MARGEN, y, 70);
  dato(doc, 'Puesto', l.puesto, MARGEN + 80, y);
  dato(doc, 'Mercado', 'Mayorista Nuevo Abasto, Santa Cruz de la Sierra', MARGEN + 110, y, 64);

  // La foto y lo principal del lote.
  y = 60;
  try {
    const formato = l.foto.startsWith('data:image/png') ? 'PNG' : 'JPEG';
    doc.addImage(l.foto, formato, MARGEN, y, 56, 42);
  } catch {
    /* sin foto: el documento sigue */
  }
  const x2 = MARGEN + 64;
  dato(doc, 'Producto', mayuscula(t.producto(l.producto, l.conteo)), x2, y + 4);
  dato(doc, 'Frutas a la vista', String(l.conteo), x2 + 56, y + 4);
  dato(doc, 'Peso estimado', `${kg(l.kilos)} (${t.cajas(l.cajas)})`, x2, y + 20);
  dato(doc, 'Vida útil', t.vidas[l.vida], x2 + 56, y + 20);
  dato(doc, 'Estado del lote', t.estados[s.estado], x2, y + 36);
  if (l.ubicacion) dato(doc, 'Ubicación', `${l.ubicacion.lat.toFixed(4)}, ${l.ubicacion.lng.toFixed(4)}`, x2 + 56, y + 36);

  // El estado de la fruta: cada etapa con su barra.
  y = seccion(doc, 'Estado de la fruta', 114);
  const total = ETAPAS.reduce((a, e) => a + l.etapas[e], 0) || 1;
  ETAPAS.forEach((e: Etapa, i) => {
    const fila = y + i * 7;
    const parte = l.etapas[e] / total;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(...TINTA);
    doc.text(t.etapa[e], MARGEN, fila);
    doc.setFillColor(238, 230, 216);
    doc.roundedRect(MARGEN + 30, fila - 2.6, 100, 3, 1.5, 1.5, 'F');
    if (parte > 0) {
      doc.setFillColor(...hex(COLOR_ETAPA[e]));
      doc.roundedRect(MARGEN + 30, fila - 2.6, Math.max(3, 100 * parte), 3, 1.5, 1.5, 'F');
    }
    doc.text(String(l.etapas[e]), MARGEN + 140, fila, { align: 'right' });
    doc.text(`${Math.round(parte * 100)} %`, ANCHO - MARGEN, fila, { align: 'right' });
  });
  y += 4 * 7;
  const defectos = l.defectos ? DEFECTOS.filter((d) => (l.defectos![d] ?? 0) > 0).map((d) => `${t.defecto[d]} ${l.defectos![d]}`) : [];
  doc.setFont('helvetica', 'bold');
  doc.text('Defectos', MARGEN, y);
  doc.setFont('helvetica', 'normal');
  doc.text(defectos.length ? defectos.join(' · ') : 'Ninguno a la vista', MARGEN + 30, y);

  // El destino y lo que deja.
  y = seccion(doc, 'Destino', y + 12);
  if (l.causaDescarte) {
    dato(doc, 'Destino', `Relleno: ${t.causas[l.causaDescarte]}`, MARGEN, y, 170);
    y += 14;
  } else if (c) {
    const pago = l.pago ?? pagoLote(c, l.producto, l.kilos).total;
    dato(doc, entregado ? 'Recibió' : 'Convenio', c.nombre, MARGEN, y, 60);
    dato(doc, 'Destino', t.destinos[c.destino as Destino], MARGEN + 64, y);
    dato(doc, 'Recojo', c.recojo, MARGEN + 104, y);
    dato(doc, entregado ? 'Le dejó' : 'Le deja', bs(pago), MARGEN + 142, y, 30);
    y += 14;
  }

  // El recorrido: cuándo se avisó y qué respondió cada convenio.
  y = seccion(doc, 'Recorrido del lote', y + 4);
  const eventos: [number, string][] = [[l.creado, `Se publicó y se avisó a ${convenio(l.ruta[0])?.nombre ?? 'el primer convenio'}.`]];
  // Los pasos de la cascada: cada convenio que tuvo el lote y qué hizo (o si no respondió a tiempo).
  for (const p of s.pasos) {
    const quien = convenio(p.convenio)?.nombre ?? p.convenio;
    const que = p.sinRespuesta
      ? `${quien} no respondió a tiempo.`
      : p.acepta
        ? `${quien} aceptó el lote.`
        : `${quien} dijo que no${p.motivo ? `: ${t.motivosRechazo[p.motivo].toLowerCase()}` : ''}.`;
    eventos.push([p.en, que]);
  }
  if ((s.estado === 'aceptado' || entregado) && c && !s.pasos.some((p) => p.acepta)) eventos.push([l.aceptadoEn ?? s.desde, `${c.nombre} aceptó el lote.`]);
  if (entregado) eventos.push([Math.max(l.aceptadoEn ?? l.creado, ...s.pasos.map((p) => p.en)) + 1, 'Se entregó el lote.']);
  eventos.sort((a, b) => a[0] - b[0]);
  doc.setFontSize(10);
  for (const [cuando, que] of eventos) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...TINTA);
    doc.text(hora(cuando), MARGEN, y);
    doc.setFont('helvetica', 'normal');
    const lineas = doc.splitTextToSize(que, 150);
    doc.text(lineas, MARGEN + 16, y);
    y += 5 * lineas.length + 1.5;
  }

  // La verificación de la entrega, por foto.
  if (entregado) {
    y = seccion(doc, 'Verificación de la entrega', y + 4);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(...TINTA);
    const texto =
      l.entregadoCon !== undefined
        ? `La foto tomada en el recojo coincide en ${Math.round(l.entregadoCon * 100)} % con la foto de publicación.`
        : 'La entrega se marcó sin foto de recojo.';
    doc.setTextColor(...(l.entregadoCon !== undefined ? OK : TINTA));
    doc.text(texto, MARGEN, y);
    y += 8;
  }

  // Las firmas, por si se imprime.
  const yFirmas = Math.max(y + 14, 246);
  doc.setDrawColor(...TINTA);
  doc.setLineWidth(0.3);
  doc.line(MARGEN, yFirmas, MARGEN + 70, yFirmas);
  doc.line(ANCHO - MARGEN - 70, yFirmas, ANCHO - MARGEN, yFirmas);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...TINTA_SUAVE);
  doc.text(`Entregó: casera del puesto ${l.puesto}`, MARGEN, yFirmas + 5);
  doc.text(`Recibió: ${c?.nombre ?? '...'}`, ANCHO - MARGEN - 70, yFirmas + 5);

  pie(doc, `Lote N.º ${numero}`);
  doc.save(`${entregado ? 'constancia' : 'ficha'}-lote-${numero}.pdf`);
}

/** El reporte del día: los totales y una tabla con todos los lotes. */
export async function descargarReporteDia(lotes: LoteConSituacion[], puesto: string, t: Textos, pagoDe: (l: Lote, s: Situacion) => number) {
  const doc = await nuevo();
  const hoy = Date.now();
  cabecera(doc, 'Reporte del día', `${fecha(hoy)} · Puesto ${puesto}`);

  const rescatados = lotes.filter(({ s }) => s.estado === 'aceptado' || s.estado === 'entregado');
  const kilos = rescatados.reduce((a, { l }) => a + l.kilos, 0);
  const plata = rescatados.reduce((a, { l, s }) => a + pagoDe(l, s), 0);
  const relleno = lotes.filter(({ s }) => s.estado === 'descartado' || s.estado === 'sin-destino').reduce((a, { l }) => a + l.kilos, 0);

  let y = 44;
  dato(doc, 'Lotes', String(lotes.length), MARGEN, y);
  dato(doc, 'Rescatados', kg(kilos), MARGEN + 40, y);
  dato(doc, 'Le dejan', bs(plata), MARGEN + 86, y);
  dato(doc, 'Al relleno', kg(relleno), MARGEN + 128, y);

  // Por destino.
  y = seccion(doc, 'Por destino', 64);
  const destinos: Destino[] = ['personas', 'animales', 'compost'];
  destinos.forEach((d, i) => {
    const k = rescatados.filter(({ s }) => convenio(s.convenio)?.destino === d).reduce((a, { l }) => a + l.kilos, 0);
    dato(doc, t.destinos[d], kg(k), MARGEN + i * 56, y);
  });

  // La tabla de lotes.
  y = seccion(doc, 'Lotes del día', y + 18);
  const columnas = [MARGEN, MARGEN + 16, MARGEN + 52, MARGEN + 70, MARGEN + 128, ANCHO - MARGEN];
  const encabezado = ['Hora', 'Producto', 'Peso', 'Convenio · destino', 'Estado', 'Le deja'];
  doc.setFontSize(8.5);
  doc.setTextColor(...TINTA_SUAVE);
  doc.setFont('helvetica', 'normal');
  encabezado.forEach((e, i) => doc.text(e, columnas[i], y, i === 5 ? { align: 'right' } : undefined));
  y += 3;
  doc.setDrawColor(...REGLA);
  doc.line(MARGEN, y, ANCHO - MARGEN, y);
  y += 6;
  doc.setFontSize(10);
  for (const { l, s } of [...lotes].sort((a, b) => a.l.creado - b.l.creado)) {
    if (y > 262) {
      doc.addPage();
      y = 24;
    }
    const c = convenio(s.convenio);
    doc.setTextColor(...TINTA);
    doc.setFont('helvetica', 'normal');
    doc.text(hora(l.creado), columnas[0], y);
    doc.text(mayuscula(t.producto(l.producto, l.conteo)), columnas[1], y);
    doc.text(kg(l.kilos), columnas[2], y);
    const destino = doc.splitTextToSize(l.causaDescarte ? 'Relleno' : c ? `${c.nombre} · ${t.destinos[c.destino as Destino]}` : '-', 54);
    doc.text(destino, columnas[3], y);
    doc.text(t.estados[s.estado], columnas[4], y);
    const pago = pagoDe(l, s);
    doc.setFont('helvetica', 'bold');
    doc.text(pago > 0 ? bs(pago) : '-', columnas[5], y, { align: 'right' });
    y += 4.6 * (destino.length - 1) + 4;
    doc.setDrawColor(...REGLA);
    doc.line(MARGEN, y, ANCHO - MARGEN, y);
    y += 6;
  }

  pie(doc, `Reporte del día · Puesto ${puesto}`);
  doc.save(`reporte-puesto-${puesto}-${new Date(hoy).toISOString().slice(0, 10)}.pdf`);
}
