export type Producto = 'banana' | 'tomate' | 'mandarina' | 'papaya' | 'papa' | 'cebolla';
/**
 * Madurez de cada unidad. En las verduras (papa, cebolla) solo valen «punto» (fresca) y «pasada» (vieja o blanda).
 * El moho ya no es una etapa: es un defecto, porque una fruta madura también puede tener moho.
 */
export type Etapa = 'verde' | 'punto' | 'madura' | 'pasada';
/** Lo que la IA busca en cada unidad, además de la madurez. Varios a la vez. */
export type Defecto = 'moho' | 'podredumbre' | 'golpe' | 'herida' | 'plaga' | 'verdeo' | 'brote';
/**
 * Jerarquía de rescate de alimentos: primero personas, después animales, al final compost.
 * «descarte» (relleno sanitario) solo cuando la casera declara una causa: la cámara no ve químicos.
 */
export type Destino = 'personas' | 'animales' | 'compost' | 'descarte';
export type CausaDescarte = 'quimico' | 'no-organico' | 'otro';
export type Especie = 'cerdos' | 'bovinos' | 'aves';
export type VidaUtil = 'dias' | 'hoy' | 'no-personas';
export type EstadoLote = 'ofrecido' | 'aceptado' | 'entregado' | 'sin-destino' | 'descartado';

export const PRODUCTOS: Producto[] = ['banana', 'tomate', 'mandarina', 'papaya', 'papa', 'cebolla'];
export const VERDURAS: Producto[] = ['papa', 'cebolla'];
export const ETAPAS: Etapa[] = ['verde', 'punto', 'madura', 'pasada'];
export const DEFECTOS: Defecto[] = ['moho', 'podredumbre', 'golpe', 'herida', 'plaga', 'verdeo', 'brote'];
/** Defectos que enferman: si la IA duda, cuenta como presente hasta que la casera lo confirme. */
export const PELIGROSOS: Defecto[] = ['moho', 'podredumbre', 'verdeo'];
/** Destinos de la cascada de convenios. */
export const DESTINOS: Destino[] = ['personas', 'animales', 'compost'];
/** Destinos que juzga el modelo de aptitud. */
export const DESTINOS_APTITUD: Destino[] = ['personas', 'animales', 'compost', 'descarte'];

export const sinDefectos = (): Record<Defecto, number> => ({ moho: 0, podredumbre: 0, golpe: 0, herida: 0, plaga: 0, verdeo: 0, brote: 0 });

/** Una fruta encontrada en la foto. Coordenadas en píxeles de la imagen analizada. */
export interface Fruta {
  x: number;
  y: number;
  r: number;
  etapa: Etapa;
  /** Lo que dijo la regla de color, para la comparación del criterio B. */
  etapaRegla: Etapa;
  /** Defectos presentes (la red los ve con probabilidad ≥ 0,5, o la casera los marcó). */
  defectos: Defecto[];
  /** Defectos peligrosos en duda (probabilidad entre el umbral calibrado y 0,5): bloquean personas y animales. */
  dudas: Defecto[];
  defectosRegla: Defecto[];
  /** Fracción de la superficie con manchas o moho (0 a 1), medida por píxeles. */
  afectado: number;
  /** Golpe, herida o podredumbre. */
  dano: boolean;
  confianza: number;
  revisar: boolean;
  /** Corregida a mano por la casera. */
  corregida?: boolean;
}

export interface ControlFoto {
  nitidez: number;
  brillo: number;
  problemas: ('oscura' | 'movida' | 'quemada')[];
}

export interface Analisis {
  producto: Producto;
  frutas: Fruta[];
  ancho: number;
  alto: number;
  control: ControlFoto;
  metodo: 'red' | 'regla';
  ms: number;
}

/** Lo que el ordenador y las reglas de seguridad necesitan saber de un lote. */
export interface Rasgos {
  producto: Producto;
  kilos: number;
  etapas: Record<Etapa, number>;
  /** Cuántas unidades tienen cada defecto (presente o en duda). Lotes viejos no lo traen. */
  defectos?: Record<Defecto, number>;
  /** Unidades con un defecto peligroso en duda, sin revisar. */
  dudas?: number;
  /** Superficie afectada promedio (0 a 1). */
  afectado?: number;
  /** Fracción de frutas con golpes o manchas fuertes (0 a 1). */
  dano: number;
  /** Hora del día en que se ofrece (0 a 24). */
  hora: number;
}

/** Respuesta explícita de un convenio. Si no responde a tiempo, la cascada lo cuenta como «no». */
export interface Respuesta {
  convenio: string;
  acepta: boolean;
  en: number;
  motivo?: MotivoRechazo;
}

export type MotivoRechazo = 'poco' | 'producto' | 'estado' | 'lleno' | 'otro';

export interface Lote extends Rasgos {
  id: string;
  puesto: string;
  cajas: number;
  conteo: number;
  vida: VidaUtil;
  creado: number;
  foto: string;
  /** Convenios permitidos, en el orden que propuso el ordenador (y eligió la casera). */
  ruta: string[];
  respuestas: Respuesta[];
  /** Solo para «aceptado» y «entregado»; lo demás se deduce de la ruta y la hora. */
  estado: EstadoLote;
  /** Lo declaró la casera: el lote va al relleno y no entra en la cascada. */
  causaDescarte?: CausaDescarte;
  aceptadoPor?: string;
  aceptadoEn?: number;
  /** Bs que recibe la casera: kilos × precio por kilo del convenio que aceptó. */
  pago?: number;
  /** Parecido entre la foto del recojo y la de publicación (0 a 1). */
  entregadoCon?: number;
  /** Dónde está el puesto (GPS del teléfono de la casera), para el mapa del convenio. */
  ubicacion?: { lat: number; lng: number; precision: number };
  /** Lote de los datos de demostración (simulado): se muestra como tal y se borra con un botón. */
  demo?: boolean;
}
