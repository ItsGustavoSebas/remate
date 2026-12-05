export type Producto = 'banana' | 'tomate' | 'mandarina' | 'papaya';
/** Estado de cada fruta. «moho» va al final: una red vieja de 4 salidas sigue sirviendo para las cuatro primeras. */
export type Etapa = 'verde' | 'punto' | 'madura' | 'pasada' | 'moho';
/** Jerarquía de rescate de alimentos: primero personas, después animales, al final compost. */
export type Destino = 'personas' | 'animales' | 'compost';
export type Especie = 'cerdos' | 'bovinos' | 'aves';
export type VidaUtil = 'dias' | 'hoy' | 'no-personas';
export type EstadoLote = 'ofrecido' | 'aceptado' | 'entregado' | 'sin-destino';

export const PRODUCTOS: Producto[] = ['banana', 'tomate', 'mandarina', 'papaya'];
export const ETAPAS: Etapa[] = ['verde', 'punto', 'madura', 'pasada', 'moho'];
export const DESTINOS: Destino[] = ['personas', 'animales', 'compost'];

/** Una fruta encontrada en la foto. Coordenadas en píxeles de la imagen analizada. */
export interface Fruta {
  x: number;
  y: number;
  r: number;
  etapa: Etapa;
  /** Lo que dijo la regla de color, para la comparación del criterio B. */
  etapaRegla: Etapa;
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
