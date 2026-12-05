/*
 * La mascota de Remate: una mandarina con su cabito y una hoja.
 *
 * Usa el motor de Soyi (GranoScan), pero el personaje es otro: Soyi no se usa
 * en Remate (CLAUDE.md). Mantiene la cara en el mismo lugar de la caja de 200,
 * así las expresiones del motor sirven sin tocarlas. Esta es la fuente de su
 * geometría y de sus colores; la dibujan `Mascota` (quieta) y
 * `componentes/mascota/motor.ts` (viva). Las reglas: `.agents/rules/mascota.md`.
 *
 * El nombre todavía no está elegido: va en `NOMBRE_DE_LA_MASCOTA`.
 *
 * Sin dependencias y con datos planos.
 */

/** El nombre de la mascota, cuando el equipo lo elija. Nunca se muestra mientras sea `null`. */
export const NOMBRE_DE_LA_MASCOTA: string | null = null;

/**
 * Los colores de la mandarina y de su hoja. Son de la mascota y no se usan en la
 * interfaz: la interfaz sigue en «Cajón de madera» (`src/estilos.css`).
 */
export const COLORES_DE_LA_MASCOTA = {
  /** Los puntitos y las zetas que salen del cuerpo, sobre papel. */
  tinta: '#2a1c12',
  /** El cuerpo: la cáscara. */
  cuerpo: '#f29a2e',
  /** La sombra de la cáscara, abajo a la derecha. */
  sombra: '#de7f1f',
  /** Los poros de la cáscara. */
  poros: '#e0832a',
  /** Los brillos. */
  brillo: '#fde4b8',
  /** Los ojos. */
  ojos: '#2a1c12',
  /** La hoja. */
  verde: '#5e8f37',
  /** La nervadura y la cara de abajo de la hoja. */
  verdeOscuro: '#3b6b26',
  /** El cabito. */
  tallo: '#6b4a2b',
  /** El fondo de la variante de papel: el `accion-suave` de Cajón. */
  suave: '#efe2d0',
  /** El papel de fondo del sticker: el `papel` de Cajón. */
  papel: '#f6efe3',
  /** El borde de papel: la `hoja` de Cajón. */
  hoja: '#fffcf6',
  /** El delineado: la tinta de Cajón. */
  contorno: '#2a1c12',
} as const;

/** El grosor del delineado de tinta. 0 lo apaga. */
export const CONTORNO = 13;

/** El grosor del borde de papel, en la quieta y en el motor. */
export const BORDE_DE_PAPEL = 32;

/** La caja de dibujo de todas las piezas. */
export const CAJA = 200;

/**
 * La silueta: una mandarina apenas achatada, centrada en (103, 122). El motor la
 * recorre punto por punto y los ordena por ángulo alrededor de (100, 116): la
 * forma no puede tener entradas profundas vistas desde ahí.
 */
export const SILUETA =
  'M103 64C139 64 169 90 169 122C169 154 139 180 103 180C67 180 37 154 37 122C37 90 67 64 103 64Z';

/**
 * La sombra: todo el cuerpo en `sombra` menos esta elipse en `cuerpo`. Queda una
 * medialuna abajo a la derecha.
 */
export const LUZ = { cx: 98, cy: 116, rx: 62, ry: 55 } as const;

/** Los poros de la cáscara: pocos, para que se lea mandarina y no pelota. */
export const POROS = [
  { cx: 62, cy: 98, r: 1.8 },
  { cx: 54, cy: 128, r: 1.6 },
  { cx: 70, cy: 152, r: 1.8 },
  { cx: 96, cy: 160, r: 1.6 },
  { cx: 124, cy: 152, r: 1.8 },
  { cx: 146, cy: 128, r: 1.6 },
  { cx: 128, cy: 82, r: 1.6 },
  { cx: 84, cy: 80, r: 1.6 },
] as const;

/** Los brillos, arriba a la derecha y uno abajo. */
export const BRILLOS = [
  { cx: 145, cy: 88, rx: 4, ry: 6 },
  { cx: 152, cy: 103, rx: 2.6, ry: 2.6 },
  { cx: 132, cy: 168, rx: 2.2, ry: 2.2 },
] as const;

/** Los dos ojos, siempre dos. Nunca boca. */
export const OJOS = [
  { x: 83, y: 100.8, ancho: 13, alto: 26.4, radio: 6.5 },
  { x: 110, y: 100.8, ancho: 13, alto: 26.4, radio: 6.5 },
] as const;

/**
 * El accesorio: el cabito con su hoja. Se dibuja derecho alrededor de `ancla`
 * (donde nace el cabito en la cáscara) y se inclina `giro` grados. En el motor
 * tiene su propia física: se atrasa, se mece y salta un poco cuando la
 * mandarina frena.
 */
export const ACCESORIO = {
  ancla: { x: 104, y: 66 },
  giro: 6,
  tallo: 'M100 68C99 60 101 52 106 46L112 49C108 54 106 61 107 68Z',
  hoja: 'M109 52C117 36 139 28 160 34C152 50 132 62 109 52Z',
  /** La nervadura y su par de venitas. */
  nervios: ['M111 51C126 46 142 40 156 35', 'M128 46L134 38', 'M141 41L148 34'],
} as const;

/*
 * Los dibujos que comparten la quieta y la viva, como texto SVG en la caja de
 * 200. Así el motor y `Mascota` no se separan.
 */

const C = COLORES_DE_LA_MASCOTA;
const A = ACCESORIO;
const derecho = `rotate(${A.giro} ${A.ancla.x} ${A.ancla.y})`;
const elipse = (e: { cx: number; cy: number; rx: number; ry: number }) =>
  `cx="${e.cx}" cy="${e.cy}" rx="${e.rx}" ry="${e.ry}"`;

/** Lo de adentro del cuerpo: la sombra, los poros y los brillos. Va recortado por la silueta. */
export function detallesDelCuerpo() {
  return (
    `<rect width="200" height="200" fill="${C.sombra}"/>` +
    `<ellipse ${elipse(LUZ)} fill="${C.cuerpo}"/>` +
    POROS.map((p) => `<circle cx="${p.cx}" cy="${p.cy}" r="${p.r}" fill="${C.poros}"/>`).join('') +
    BRILLOS.map((b) => `<ellipse ${elipse(b)} fill="${C.brillo}"/>`).join('')
  );
}

/**
 * El borde de papel del accesorio: va detrás de todo el personaje, para que el
 * papel rodee la silueta de afuera (cuerpo y hoja juntos) y nunca pase por encima
 * de un delineado.
 */
export function bordeDelAccesorio(ancho: number) {
  return `<g transform="${derecho}" fill="${C.hoja}" stroke="${C.hoja}" stroke-width="${ancho}" stroke-linejoin="round"><path d="${A.tallo}"/><path d="${A.hoja}"/></g>`;
}

/** El cabito y la hoja. `clave` queda por compatibilidad con el motor (no hay recortes). */
export function dibujoDelAccesorio(_clave: string, contorno = CONTORNO) {
  const filo = contorno
    ? `stroke="${C.contorno}" stroke-width="${contorno / 2}"`
    : `stroke="${C.verdeOscuro}" stroke-width="2"`;
  return `<g transform="${derecho}" stroke-linejoin="round">
    <path d="${A.tallo}" fill="${C.tallo}" ${filo}/>
    <path d="${A.hoja}" fill="${C.verde}"/>
    <g fill="none" stroke="${C.verdeOscuro}" stroke-width="2" stroke-linecap="round">${A.nervios.map((d) => `<path d="${d}"/>`).join('')}</g>
    <path d="${A.hoja}" fill="none" ${filo}/>
  </g>`;
}

/** Las dos variantes. `borde` es el grosor del borde de papel. */
export const VARIANTES = {
  papel: {
    nombre: 'Papel troquelado',
    descripcion: 'Un borde de papel alrededor, como recortada de una hoja.',
    fondo: COLORES_DE_LA_MASCOTA.suave,
    borde: BORDE_DE_PAPEL,
    rotacion: 0,
  },
  sticker: {
    nombre: 'Sticker',
    descripcion: 'Borde más fino, sombra suave y un poco de inclinación. Para piezas sueltas y redes.',
    fondo: COLORES_DE_LA_MASCOTA.papel,
    borde: 14,
    rotacion: -7,
  },
} as const;

export type VarianteDeLaMascota = keyof typeof VARIANTES;
