export type Producto = 'banana' | 'tomate' | 'mandarina' | 'papaya';
export type Etapa = 'verde' | 'punto' | 'madura' | 'pasada';
export type Destino = 'mesa' | 'jugo' | 'animales' | 'compost';
export type VidaUtil = 'hoy' | 'manana' | 'no-mesa';
export type EstadoLote = 'ofrecido' | 'pizarra' | 'reservado' | 'entregado' | 'compost';

export const PRODUCTOS: Producto[] = ['banana', 'tomate', 'mandarina', 'papaya'];
export const ETAPAS: Etapa[] = ['verde', 'punto', 'madura', 'pasada'];
export const DESTINOS: Destino[] = ['mesa', 'jugo', 'animales', 'compost'];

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

export interface Lote {
  id: string;
  puesto: string;
  producto: Producto;
  cajas: number;
  kilos: number;
  conteo: number;
  etapas: Record<Etapa, number>;
  vida: VidaUtil;
  destino: Destino;
  precioInicial: number;
  creado: number;
  /** Hora del cierre del remate (ms). */
  cierre: number;
  estado: EstadoLote;
  foto: string;
  compradorConvenio?: string;
  reservadoPor?: string;
  reservadoEn?: number;
  /** Precio al que se reservó o aceptó. */
  precioFinal?: number;
  /** Parecido entre la foto de entrega y la de publicación (0 a 1). */
  entregadoCon?: number;
}

export interface Comprador {
  id: string;
  nombre: string;
  destino: Destino;
}
