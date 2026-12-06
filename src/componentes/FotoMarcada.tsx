import { useEffect, useRef } from 'react';
import type { Etapa, Fruta } from '@/tipos';
import { cn } from '@/lib/utils';
import { useIdioma } from '@/i18n';

export const COLOR_ETAPA: Record<Etapa, string> = {
  verde: '#17766a',
  punto: '#c48600',
  madura: '#a84e05',
  pasada: '#4a2c55',
};
/** Moho y podredumbre: aro doble con puntos de este color, para que no dependa solo del color. */
export const COLOR_MOHO = '#56656d';

/** El mismo rojo de alerta de estilos.css. «Revisar» lleva además línea cortada y «?», no solo color. */
const ALERTA = '#b3261e';

interface Props {
  /** La foto: la original (mejor nitidez) o la reducida del análisis; las coordenadas van en `ancho` × `alto`. */
  foto: CanvasImageSource | string;
  ancho: number;
  alto: number;
  frutas: Fruta[];
  alTocar?: (indice: number) => void;
  /** Muestra lo que dijo la regla de color en lugar de la etapa final. */
  verRegla?: boolean;
  seleccionada?: number | null;
  className?: string;
}

/** La foto con un aro por fruta: color = estado, aro doble = moho o podredumbre, línea cortada = para revisar, cruz = daño, % = superficie manchada. */
export function FotoMarcada({ foto, ancho, alto, frutas, alTocar, verRegla, seleccionada, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { t } = useIdioma();

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const escala = 2;
    c.width = ancho * escala;
    c.height = alto * escala;
    const ctx = c.getContext('2d')!;
    const dibujar = (img: CanvasImageSource) => {
      ctx.drawImage(img, 0, 0, c.width, c.height);
      frutas.forEach((f, i) => {
        const etapa = verRegla ? f.etapaRegla : f.etapa;
        const defectos = verRegla ? f.defectosRegla : f.defectos;
        const podrida = defectos.includes('moho') || defectos.includes('podredumbre');
        const x = f.x * escala, y = f.y * escala, r = f.r * escala;
        ctx.save();
        ctx.lineWidth = i === seleccionada ? 9 : 6;
        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(x, y, r + 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = f.revisar && !f.corregida ? ALERTA : COLOR_ETAPA[etapa];
        ctx.lineWidth = i === seleccionada ? 7 : 4.5;
        if (f.revisar && !f.corregida) ctx.setLineDash([10, 7]);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        // Moho: aro doble con puntos, para que no dependa solo del color.
        if (podrida && !(f.revisar && !f.corregida)) {
          ctx.strokeStyle = COLOR_MOHO;
          ctx.lineWidth = 3;
          ctx.setLineDash([3, 6]);
          ctx.beginPath();
          ctx.arc(x, y, r * 0.72, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        if (f.dano) {
          const k = r * 0.28;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(x - k, y - k); ctx.lineTo(x + k, y + k); ctx.moveTo(x + k, y - k); ctx.lineTo(x - k, y + k);
          ctx.stroke();
          ctx.strokeStyle = ALERTA;
          ctx.lineWidth = 3.5;
          ctx.stroke();
        }
        // Superficie manchada, medida por píxeles: el «cuánto» que acompaña al «qué» de la red.
        if (f.afectado >= 0.1) {
          const texto = `${Math.round(f.afectado * 100)}%`;
          ctx.font = 'bold 20px system-ui';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.lineWidth = 5;
          ctx.strokeStyle = '#ffffff';
          ctx.strokeText(texto, x, y + r * 0.62);
          ctx.fillStyle = '#2a1c12';
          ctx.fillText(texto, x, y + r * 0.62);
        }
        if (f.revisar && !f.corregida) {
          ctx.fillStyle = ALERTA;
          ctx.beginPath();
          ctx.arc(x + r * 0.7, y - r * 0.7, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 18px system-ui';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('?', x + r * 0.7, y - r * 0.7 + 1);
        }
        ctx.restore();
      });
    };
    if (typeof foto === 'string') {
      const img = new Image();
      img.onload = () => dibujar(img);
      img.src = foto;
    } else dibujar(foto);
  }, [foto, ancho, alto, frutas, verRegla, seleccionada]);

  const tocar = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!alTocar) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * ancho;
    const y = ((e.clientY - rect.top) / rect.height) * alto;
    let mejor = -1, dist = Infinity;
    frutas.forEach((f, i) => {
      const d = Math.hypot(f.x - x, f.y - y);
      if (d < f.r * 1.3 && d < dist) {
        dist = d;
        mejor = i;
      }
    });
    if (mejor >= 0) alTocar(mejor);
  };

  return (
    <canvas
      ref={ref}
      onPointerUp={tocar}
      className={cn('block h-auto w-full rounded-3xl bg-tinta/5', className)}
      style={{ aspectRatio: `${ancho} / ${alto}` }}
      role="img"
      aria-label={t.fotoMarcada}
    />
  );
}
