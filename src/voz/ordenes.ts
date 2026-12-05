/** Convierte lo que dijo la casera en una orden. Sin red: reglas y números en palabras. */
import type { Destino, Producto } from '@/tipos';

export type Orden =
  | { tipo: 'foto' }
  | { tipo: 'confirmar' }
  | { tipo: 'cancelar' }
  | { tipo: 'leer' }
  | { tipo: 'bajar' }
  | { tipo: 'precio'; valor: number }
  | { tipo: 'cajas'; valor: number }
  | { tipo: 'destino'; valor: Destino }
  | { tipo: 'producto'; valor: Producto }
  | { tipo: 'nada'; texto: string };

const UNIDADES: Record<string, number> = {
  cero: 0, un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9,
  diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17,
  dieciocho: 18, diecinueve: 19, veinte: 20, veintiun: 21, veintiuno: 21, veintidos: 22, veintitres: 23,
  veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29,
  treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90,
  cien: 100, ciento: 100, doscientos: 200, trescientos: 300, cuatrocientos: 400, quinientos: 500,
  // inglés
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  twenty: 20, thirty: 30, forty: 40, fifty: 50, hundred: 100,
};

export function normalizar(t: string): string {
  return t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Primer número de la frase, en cifras o en palabras ("treinta y cinco" → 35). */
export function numeroEn(t: string): number | null {
  const cifra = t.match(/\d+(?:[.,]\d+)?/);
  if (cifra) return Number(cifra[0].replace(',', '.'));
  const palabras = t.split(' ');
  let total = 0, visto = false;
  for (const p of palabras) {
    if (p in UNIDADES) {
      total += UNIDADES[p];
      visto = true;
    } else if (visto && (p === 'y' || p === 'and')) continue;
    else if (visto) break;
  }
  return visto ? total : null;
}

export function interpretar(dicho: string): Orden {
  const t = normalizar(dicho);
  if (!t) return { tipo: 'nada', texto: dicho };
  if (/\b(foto|saca|sacar|toma|tomar|photo|picture)\b/.test(t) && !/\botra\b/.test(t)) return { tipo: 'foto' };
  if (/\b(confirm\w*|publica\w*|listo|dale|si|yes|ok|okay)\b/.test(t)) return { tipo: 'confirmar' };
  if (/\b(cancela\w*|borra\w*|no|cancel)\b/.test(t)) return { tipo: 'cancelar' };
  if (/\b(lee|leer|repite|repetir|read|repeat)\b/.test(t)) return { tipo: 'leer' };
  if (/\b(baja|bajar|rebaja\w*|lower)\b/.test(t) && numeroEn(t) === null) return { tipo: 'bajar' };
  if (/\bcaja|cajas|box|boxes\b/.test(t)) {
    const n = numeroEn(t);
    if (n !== null) return { tipo: 'cajas', valor: n };
  }
  if (/\bjugo|cocina|juice|cook\w*\b/.test(t)) return { tipo: 'destino', valor: 'jugo' };
  if (/\banimal\w*|chancho\w*|cerdo\w*|pig\w*\b/.test(t)) return { tipo: 'destino', valor: 'animales' };
  if (/\bcompost\w*|abono\b/.test(t)) return { tipo: 'destino', valor: 'compost' };
  if (/\bmesa|table\b/.test(t)) return { tipo: 'destino', valor: 'mesa' };
  if (/\bbanan\w*|platan\w*|guineo\w*\b/.test(t)) return { tipo: 'producto', valor: 'banana' };
  if (/\btomat\w*\b/.test(t)) return { tipo: 'producto', valor: 'tomate' };
  if (/\bmandarin\w*|tangerin\w*\b/.test(t)) return { tipo: 'producto', valor: 'mandarina' };
  if (/\bpapaya\w*\b/.test(t)) return { tipo: 'producto', valor: 'papaya' };
  const n = numeroEn(t);
  if (n !== null && /\b(precio|ponle|pon|a|en|bs|bolivianos|price|set)\b|^\S+$/.test(t)) return { tipo: 'precio', valor: n };
  return { tipo: 'nada', texto: dicho };
}
