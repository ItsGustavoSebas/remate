import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Easing, Img, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import pos from '../public/demo/posiciones.json';

/*
 * El video de la demo de Rescate del Abasto: capturas reales de la app (`videos/public/demo`, las saca
 * `pruebas/video/capturas.mjs`), animadas una pantalla a la vez. Primero el flujo de la casera (con su dibujo),
 * después el de quien recibe (con el suyo). Pantallas del rediseño: el mundo de la portada en toda la app.
 * Mundo de la portada (`DESIGN.md`): kraft, Geist 500, la trama y los dibujos propios del rubro en madera,
 * que caen a su lugar una vez. Nada se repite sin decir algo.
 *
 * Dos formatos con las mismas escenas: horizontal (1920 × 1080, la PC y la presentación) y vertical
 * (1080 × 1920, el celular). En el vertical, el texto va arriba, el teléfono más grande al centro y la lupa encima
 * de la parte de abajo del teléfono. Va sin sonido: lo relata quien expone.
 */

const CREMA = '#f3e8d6';
const HOJA = '#fffcf6';
const TINTA = '#2a1c12';
const TENUE = 'rgba(42,28,18,.8)';
// Los dos lados, de la misma madera y distintos por la luz (`DESIGN.md`): paja clara y madera tostada.
const CASERA = '#f1dfb6';
const RECIBE = '#dfc596';
const BORDE = '1px solid rgba(42,28,18,.1)';
const TRAMA_PAPEL = '#ebdcc3';
const TRAMA_TINTA = '#35261b';
const MARCA = '#a84e05';
const LETRA = "'Geist', Arial, sans-serif";
const C = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const suave = Easing.bezier(0.22, 1, 0.36, 1);
const enCurso = Easing.inOut(Easing.cubic);
const img = (n: string) => staticFile(`demo/${n}.png`);

type Caja = {x: number; y: number; w: number; h: number};
type Fijo = {cabecera: {y: number; h: number} | null; barra: {y: number; h: number} | null; boton: {y: number; h: number} | null; voz: Caja | null};
type Pantalla = {fijo: Fijo; alto?: number} & Record<string, unknown>;
const P = pos as unknown as Record<string, Pantalla>;
const caja = (n: string, k: string) => P[n][k] as Caja;

type Persona = 'casera' | 'recibe';
const COLOR: Record<Persona, string> = {casera: CASERA, recibe: RECIBE};
type NombreDibujo = 'casera-puesto' | 'recibe-cajas' | 'foto-caja' | 'decide-destino' | 'conversan';

/* ---- El formato: horizontal o vertical ---- */

type Formato = {
  vertical: boolean;
  W: number;
  H: number;
  /** Escala de la pantalla de la app (390 × 844) dentro del teléfono. */
  K: number;
  cel: {x: number; y: number};
  circulo: {x: number; y: number; d: number};
  dibujo: {x: number; y: number; ancho: number};
  paso: {x: number; y: number; ancho: number; titulo: number; texto: number};
  lupa: {x: number; y: number; ancho: number; alto: number};
  margen: number;
};

function useFormato(): Formato {
  const {width: W, height: H} = useVideoConfig();
  if (H > W) {
    const K = 1.22;
    const anchoCel = 390 * K + 28;
    const cel = {x: (W - anchoCel) / 2, y: 690};
    return {
      vertical: true,
      W,
      H,
      K,
      cel,
      circulo: {x: (W - 920) / 2, y: cel.y + 90, d: 920},
      dibujo: {x: 790, y: 470, ancho: 270},
      paso: {x: 80, y: 110, ancho: 920, titulo: 78, texto: 34},
      lupa: {x: 50, y: 1290, ancho: 980, alto: 470},
      margen: 80,
    };
  }
  const K = 1.07;
  const cel = {x: 1300, y: 74};
  return {
    vertical: false,
    W,
    H,
    K,
    cel,
    circulo: {x: cel.x - 230, y: cel.y + 20, d: 880},
    dibujo: {x: 850, y: 700, ancho: 440},
    paso: {x: 150, y: 140, ancho: 760, titulo: 88, texto: 36},
    lupa: {x: 150, y: 590, ancho: 700, alto: 360},
    margen: 150,
  };
}

/* ---- Fuentes y dibujos ---- */

const Fuentes: React.FC = () => {
  const [h] = useState(() => delayRender('fuentes'));
  useEffect(() => {
    const fs = [
      new FontFace('Geist', `url(${staticFile('fuentes/geist-100-900.woff2')})`, {weight: '100 900'}),
      new FontFace('Kalam', `url(${staticFile('fuentes/kalam-700.woff2')})`, {weight: '700'}),
    ];
    Promise.all(fs.map((f) => f.load()))
      .then((cargadas) => cargadas.forEach((f) => document.fonts.add(f)))
      .finally(() => continueRender(h));
  }, [h]);
  return null;
};

const svgs = new Map<string, Promise<string>>();
const leerSvg = (n: string) => {
  if (!svgs.has(n)) svgs.set(n, fetch(staticFile(`doodles/${n}.svg`)).then((r) => r.text()));
  return svgs.get(n)!;
};

/** La caída de la portada (`caer` en `estilos.css`): baja 90 px inclinado, se pasa apenas y se asienta, en 0,9 s. Una vez. */
function caida(t: number) {
  const k = interpolate(t, [0, 27], [0, 1], C);
  const y = k < 0.65 ? interpolate(k, [0, 0.65], [-90, 5], {easing: Easing.out(Easing.cubic)}) : interpolate(k, [0.65, 1], [5, 0], {easing: Easing.inOut(Easing.sin)});
  const giro = k < 0.65 ? interpolate(k, [0, 0.65], [-6, 0.8], {easing: Easing.out(Easing.cubic)}) : interpolate(k, [0.65, 1], [0.8, 0]);
  return {opacity: interpolate(k, [0, 0.2], [0, 1], C), transform: `translateY(${y}px) rotate(${giro}deg)`};
}

/** Un dibujo propio del rubro (`public/doodles/`), con el trazo de tinta y su acento. Cae a su lugar en `at`. */
const Dibujo: React.FC<{nombre: NombreDibujo; ancho: number; at?: number; trazo?: string; acento?: string; espejo?: boolean; style?: React.CSSProperties}> = ({nombre, ancho, at = 0, trazo = TINTA, acento = HOJA, espejo, style}) => {
  const [svg, setSvg] = useState('');
  const [h] = useState(() => delayRender('dibujo'));
  useEffect(() => {
    leerSvg(nombre).then((t) => {
      setSvg(t);
      continueRender(h);
    });
  }, [nombre, h]);
  const f = useCurrentFrame();
  const c = caida(f - at);
  return (
    <div style={{width: ancho, aspectRatio: '4 / 3', ...style, opacity: c.opacity, transform: `${c.transform}${espejo ? ' scaleX(-1)' : ''}`, transformOrigin: '50% 100%'}}>
      <div
        style={{width: '100%', height: '100%', color: trazo, ['--acento' as string]: acento, ['--casera' as string]: CASERA, ['--recibe' as string]: RECIBE}}
        dangerouslySetInnerHTML={{__html: svg.replace('<svg ', '<svg style="width:100%;height:100%" ')}}
      />
    </div>
  );
};

/** La trama de la portada (`Trama.tsx`): círculos, rombos y cuadrados casi del color del fondo, en olas. */
const PASO_TRAMA = 19;
const azar = (c: number, f: number) => {
  const n = Math.sin(c * 127.1 + f * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
const ola = (x: number, y: number, t: number) => {
  const n = Math.sin(x * 0.0085 + t * 1.05 + Math.sin(y * 0.006 + t * 0.4)) * Math.cos(y * 0.0105 - t * 0.5 + Math.sin(x * 0.004) * 0.8);
  const k = Math.min(1, Math.max(0, n + 0.25));
  return k * k * (3 - 2 * k);
};
const Trama: React.FC<{color: string}> = ({color}) => {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const f = useCurrentFrame();
  const {W, H} = useFormato();
  React.useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    const t = f / 30;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = color;
    ctx.beginPath();
    const centro = W / 2;
    for (let fila = 0, y = PASO_TRAMA / 2; y < H + PASO_TRAMA; fila++, y += PASO_TRAMA) {
      const columnas = Math.ceil(centro / PASO_TRAMA);
      for (let k = -columnas; k <= columnas; k++) {
        const x = centro + k * PASO_TRAMA;
        const r = 0.7 + ola(k * PASO_TRAMA, y, t) * 6.6;
        const forma = azar(k, fila);
        if (forma < 0.4) {
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, Math.PI * 2);
        } else if (forma < 0.7) {
          ctx.moveTo(x, y - r * 1.15);
          ctx.lineTo(x + r * 1.15, y);
          ctx.lineTo(x, y + r * 1.15);
          ctx.lineTo(x - r * 1.15, y);
          ctx.closePath();
        } else ctx.rect(x - r * 0.92, y - r * 0.92, r * 1.84, r * 1.84);
      }
    }
    ctx.fill();
  }, [f, color, W, H]);
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />;
};

/** El garabato del logo (`Simbolo`). */
const Simbolo: React.FC<{size: number}> = ({size}) => (
  <svg viewBox="0 0 40 40" width={size} height={size}>
    <path d="M8 26c4-10 9-15 13-13s-3 10 2 11 7-9 9-12" fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="31" cy="30" r="3" fill="currentColor" />
  </svg>
);

/* ---- Piezas ---- */

const Sube: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, children, style}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 18], [0, 1], {...C, easing: suave});
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * 32}px)`, ...style}}>{children}</div>;
};

/** El subrayado a mano de la portada, que se dibuja. */
const Subrayado: React.FC<{children: React.ReactNode; at: number; color?: string}> = ({children, at, color = 'currentColor'}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 22], [1, 0], {...C, easing: enCurso});
  return (
    <span style={{position: 'relative', whiteSpace: 'nowrap'}}>
      {children}
      <svg viewBox="0 0 200 14" preserveAspectRatio="none" style={{position: 'absolute', left: 0, right: 0, bottom: '-0.1em', width: '100%', height: '0.2em', overflow: 'visible'}}>
        <path d="M3 9C50 3 120 2 197 6" pathLength={1} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" style={{strokeDasharray: 1, strokeDashoffset: p}} />
      </svg>
    </span>
  );
};

const Escena: React.FC<{dur: number; children: React.ReactNode; fondo?: string}> = ({dur, children, fondo = CREMA}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8, dur - 8, dur], [0, 1, 1, 0], C);
  return <AbsoluteFill style={{background: fondo, opacity: o, fontFamily: LETRA, color: TINTA, overflow: 'hidden'}}>{children}</AbsoluteFill>;
};

const QUIEN: Record<Persona, string> = {casera: 'La casera', recibe: 'Quien recibe'};

/** El texto del paso: de quién es el flujo, en qué paso va, qué pasa. */
const Paso: React.FC<{persona: Persona; n: number; de: number; titulo: string; texto: string; at?: number}> = ({persona, n, de, titulo, texto, at = 6}) => {
  const {paso} = useFormato();
  return (
    <div style={{position: 'absolute', left: paso.x, top: paso.y, width: paso.ancho}}>
      <Sube at={at}>
        <div style={{display: 'inline-flex', alignItems: 'center', gap: 14, background: COLOR[persona], border: BORDE, borderRadius: 999, padding: '10px 26px 10px 12px', fontWeight: 600, fontSize: 28}}>
          <span style={{width: 42, height: 42, borderRadius: 21, background: TINTA, color: CREMA, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 24}}>{n}</span>
          {QUIEN[persona]} · paso {n} de {de}
        </div>
      </Sube>
      <Sube at={at + 6} style={{fontWeight: 500, fontSize: paso.titulo, lineHeight: 1.02, letterSpacing: '-0.04em', marginTop: 30}}>
        {titulo}
      </Sube>
      <Sube at={at + 12} style={{fontSize: paso.texto, lineHeight: 1.35, marginTop: 22, color: TENUE, width: Math.min(paso.ancho, 720)}}>
        {texto}
      </Sube>
    </div>
  );
};

const Pie: React.FC<{children?: React.ReactNode}> = ({children}) => {
  const {margen, vertical} = useFormato();
  return (
    <p style={{position: 'absolute', left: margen, right: margen, bottom: vertical ? 50 : 40, margin: 0, fontSize: vertical ? 22 : 20, color: TENUE, textAlign: vertical ? 'center' : 'left'}}>
      {children ?? 'Capturas de la app · convenios de ejemplo, sin contacto · lotes anteriores simulados'}
    </p>
  );
};

/* ---- El teléfono ---- */

/** El teléfono, con su persona al lado: el dibujo dice de quién es el flujo y qué hace en este paso. */
const Celular: React.FC<{persona: Persona; dibujo: NombreDibujo; children: React.ReactNode; at?: number; caeEn?: number}> = ({persona, dibujo, children, at = 0, caeEn = 10}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const F = useFormato();
  const s = spring({frame: f - at, fps, config: {damping: 16, stiffness: 90}});
  const fondo = spring({frame: f, fps, config: {damping: 16, stiffness: 90}});
  return (
    <>
      <div style={{position: 'absolute', left: F.circulo.x, top: F.circulo.y, width: F.circulo.d, height: F.circulo.d, borderRadius: F.circulo.d / 2, background: COLOR[persona], border: BORDE, transform: `scale(${0.85 + 0.15 * fondo})`, opacity: fondo}} />
      <Dibujo nombre={dibujo} ancho={F.dibujo.ancho} at={caeEn} acento={HOJA} style={{position: 'absolute', left: F.dibujo.x, top: F.dibujo.y}} />
      <div style={{position: 'absolute', left: F.cel.x, top: F.cel.y + (1 - s) * 240, opacity: s, width: 390 * F.K + 28, height: 844 * F.K + 28, borderRadius: 58, background: TINTA, padding: 14, boxShadow: '0 50px 90px -30px rgba(42,28,18,.45)'}}>
        <div style={{width: 390 * F.K, height: 844 * F.K, borderRadius: 44, overflow: 'hidden', position: 'relative', background: '#f6efe3'}}>{children}</div>
      </div>
    </>
  );
};

/** Una pantalla tal cual (390 × 844). */
const Captura: React.FC<{n: string; opacity?: number}> = ({n, opacity = 1}) => {
  const {K} = useFormato();
  return <Img src={img(n)} style={{position: 'absolute', left: 0, top: 0, width: 390 * K, opacity}} />;
};

/** Un pedazo de la pantalla tal cual, en su lugar (lo fijo: cabecera, barras de abajo y micrófono). */
const Recorte: React.FC<{n: string; c: Caja; redondo?: boolean}> = ({n, c, redondo}) => {
  const {K} = useFormato();
  return (
    <div style={{position: 'absolute', left: c.x * K, top: c.y * K, width: c.w * K, height: c.h * K, overflow: 'hidden', zIndex: 3, borderRadius: redondo ? '50%' : undefined}}>
      <Img src={img(n)} style={{position: 'absolute', left: -c.x * K, top: -c.y * K, width: 390 * K}} />
    </div>
  );
};

/** La página entera, desplazada `scroll` px de la app, con lo fijo encima. */
const Pagina: React.FC<{n: string; scroll: number; opacity?: number; children?: React.ReactNode}> = ({n, scroll: pedido, opacity = 1, children}) => {
  const {fijo, alto} = P[n];
  // No más allá del final de la página: abajo no hay nada.
  const scroll = Math.min(pedido, Math.max(0, (alto ?? 844) - 844));
  const {K} = useFormato();
  return (
    <AbsoluteFill style={{opacity}}>
      <Img src={img(`${n}-full`)} style={{position: 'absolute', left: 0, top: -scroll * K, width: 390 * K}} />
      <div style={{position: 'absolute', left: 0, top: -scroll * K, width: 390 * K}}>{children}</div>
      {fijo.cabecera && <Recorte n={n} c={{x: 0, y: fijo.cabecera.y, w: 390, h: fijo.cabecera.h}} />}
      {/* La barra de acción, sin los bordes de la página que se ven detrás (quedarían quietos al desplazar). */}
      {fijo.boton && <Recorte n={n} c={{x: 0, y: fijo.boton.y + 6, w: 390, h: fijo.boton.h - 14}} />}
      {fijo.voz && <Recorte n={n} c={fijo.voz} redondo />}
      {fijo.barra && <Recorte n={n} c={{x: 0, y: fijo.barra.y, w: 390, h: fijo.barra.h}} />}
    </AbsoluteFill>
  );
};

/** Una pantalla que aparece encima (una hoja que sube o la pantalla siguiente), desde el cuadro `at`. */
const Aparece: React.FC<{at: number; children: React.ReactNode; sube?: boolean}> = ({at, children, sube}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{zIndex: 8, opacity: interpolate(f, [at, at + 10], [0, 1], C), transform: sube ? `translateY(${interpolate(f, [at, at + 12], [60, 0], {...C, easing: suave})}px)` : undefined}}>
      {children}
    </AbsoluteFill>
  );
};

/** El toque de un dedo, en px de la app (de la pantalla, no de la página). */
const Toque: React.FC<{at: number; x: number; y: number}> = ({at, x, y}) => {
  const f = useCurrentFrame();
  const {K} = useFormato();
  if (f < at - 10 || f > at + 16) return null;
  const llega = interpolate(f, [at - 10, at], [0, 1], {...C, easing: suave});
  const onda = interpolate(f, [at, at + 16], [0, 1], C);
  return (
    <div style={{position: 'absolute', inset: 0, zIndex: 9}}>
      <div style={{position: 'absolute', left: x * K - 60, top: y * K - 60, width: 120, height: 120, borderRadius: 60, border: `5px solid ${TINTA}`, opacity: (1 - onda) * (f >= at ? 1 : 0), transform: `scale(${0.4 + onda})`}} />
      <div style={{position: 'absolute', left: x * K - 26, top: y * K - 26 + (1 - llega) * 50, width: 52, height: 52, borderRadius: 26, background: 'rgba(42,28,18,.5)', border: '3px solid #fff', opacity: llega * (1 - onda), transform: `scale(${f >= at ? 0.85 : 1})`}} />
    </div>
  );
};

/** Un recuadro que señala algo de la pantalla (px de la página, dentro de `Pagina`). */
const Recuadro: React.FC<{c: Caja; desde: number; hasta: number}> = ({c, desde, hasta}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {K} = useFormato();
  const e = spring({frame: f - desde, fps, config: {damping: 11, stiffness: 120}});
  const o = Math.min(e, interpolate(f, [hasta - 8, hasta], [1, 0], C));
  if (f < desde) return null;
  return <div style={{position: 'absolute', left: (c.x - 6) * K, top: (c.y - 6) * K, width: (c.w + 12) * K, height: (c.h + 12) * K, borderRadius: 30, border: `5px solid ${MARCA}`, opacity: o, transform: `scale(${1.08 - 0.08 * e})`, zIndex: 4}} />;
};

/** La lupa: el mismo pedazo de la captura, agrandado (al costado en horizontal; sobre el teléfono en vertical). */
const Lupa: React.FC<{n: string; c: Caja; desde: number; hasta: number; zoom: [number, number]; paneo?: [number, number]; soloHorizontal?: boolean}> = ({n, c, desde, hasta, zoom, paneo = [0, 0], soloHorizontal}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {lupa, vertical} = useFormato();
  const e = spring({frame: f - desde, fps, config: {damping: 13, stiffness: 100}}) * interpolate(f, [hasta - 10, hasta], [1, 0], C);
  const z = interpolate(f, [desde, hasta], zoom, C) * (vertical ? lupa.ancho / 700 : 1);
  const px = interpolate(f, [desde, hasta], paneo, C);
  if (f < desde || (soloHorizontal && vertical)) return null;
  return (
    <div style={{position: 'absolute', left: lupa.x, top: lupa.y, zIndex: 20, width: lupa.ancho, height: lupa.alto, borderRadius: 28, overflow: 'hidden', border: `6px solid ${HOJA}`, boxShadow: '0 40px 80px -30px rgba(42,28,18,.55)', opacity: e, transform: `scale(${0.85 + 0.15 * e})`, transformOrigin: vertical ? '50% 100%' : '100% 50%', background: HOJA}}>
      <Img src={img(`${n}-full`)} style={{position: 'absolute', width: 390 * z, left: -(c.x + px) * z, top: -c.y * z}} />
    </div>
  );
};

/* ---- Escenas ---- */

const Intro: React.FC<{dur: number}> = ({dur}) => {
  const {vertical} = useFormato();
  return (
    <Escena dur={dur}>
      <Trama color={TRAMA_PAPEL} />
      <AbsoluteFill style={{alignItems: 'center', flexDirection: 'column', textAlign: 'center', paddingTop: vertical ? 380 : 170, paddingLeft: 60, paddingRight: 60}}>
        <Sube at={4} style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 34, fontWeight: 600, letterSpacing: '-0.03em'}}>
          <Simbolo size={46} /> Rescate del Abasto
        </Sube>
        <Sube at={10} style={{fontWeight: 500, fontSize: vertical ? 96 : 112, letterSpacing: '-0.04em', lineHeight: 1.02, marginTop: 30, maxWidth: vertical ? 900 : 1300}}>
          La caja que sobra, de la foto al <Subrayado at={30}>recojo</Subrayado>
        </Sube>
        <Sube at={18} style={{fontSize: 34, color: TENUE, marginTop: 26, maxWidth: vertical ? 800 : undefined}}>
          La demo, en la app: primero la casera, después quien recibe.
        </Sube>
      </AbsoluteFill>
      <Dibujo nombre="conversan" ancho={vertical ? 760 : 560} at={20} style={{position: 'absolute', left: vertical ? 160 : 680, top: vertical ? 1180 : 610}} />
    </Escena>
  );
};

/** El cambio de flujo: quién es, con su dibujo grande. */
const Quien: React.FC<{dur: number; persona: Persona; dibujo: NombreDibujo; ceja: string; titulo: React.ReactNode; texto: string}> = ({dur, persona, dibujo, ceja, titulo, texto}) => {
  const {vertical} = useFormato();
  return (
    <Escena dur={dur} fondo={COLOR[persona]}>
      <Dibujo nombre={dibujo} ancho={vertical ? 780 : 720} at={4} acento={HOJA} style={{position: 'absolute', left: vertical ? 150 : 110, top: vertical ? 250 : 200}} />
      <div style={{position: 'absolute', left: vertical ? 90 : 930, top: vertical ? 950 : 300, width: vertical ? 900 : 860}}>
        <Sube at={6} style={{fontSize: 32, fontWeight: 600, color: TENUE}}>{ceja}</Sube>
        <Sube at={10} style={{fontWeight: 500, fontSize: vertical ? 88 : 96, letterSpacing: '-0.04em', lineHeight: 1.02, marginTop: 18}}>{titulo}</Sube>
        <Sube at={18} style={{fontSize: 36, color: TENUE, marginTop: 28, lineHeight: 1.35}}>{texto}</Sube>
      </div>
    </Escena>
  );
};

const QuienCasera: React.FC<{dur: number}> = ({dur}) => (
  <Quien dur={dur} persona="casera" dibujo="casera-puesto" ceja="1 · El flujo de la casera" titulo={<>Le sobró una caja al <Subrayado at={30}>cierre</Subrayado>.</>} texto="En su puesto del Nuevo Abasto, de pie, con una mano libre y sin señal." />
);

const QuienRecibe: React.FC<{dur: number}> = ({dur}) => (
  <Quien dur={dur} persona="recibe" dibujo="recibe-cajas" ceja="2 · El flujo de quien recibe" titulo={<>Un criadero la <Subrayado at={30}>aprovecha</Subrayado>.</>} texto="O un banco de alimentos, un comedor, una lechería o una lombricultura. (Convenios de ejemplo, sin contacto.)" />
);

const Foto: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const flash = interpolate(f, [dur - 24, dur - 20, dur - 8], [0, 0.95, 0], C);
  const tomar = caja('c-camara', 'tomar');
  return (
    <Escena dur={dur}>
      <Paso persona="casera" n={1} de={4} titulo="La foto de la caja" texto="El teléfono está en modo avión: todo lo que sigue pasa en el teléfono, sin internet." />
      <Celular persona="casera" dibujo="foto-caja" at={2}>
        <Captura n="c-camara" />
        <Toque at={dur - 28} x={tomar.x + tomar.w / 2} y={tomar.y + tomar.h / 2} />
        <AbsoluteFill style={{background: '#fff', opacity: flash, zIndex: 10}} />
      </Celular>
      <Pie>Capturas de la app · la cámara es la foto de ejemplo de tomates</Pie>
    </Escena>
  );
};

const Vision: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const foto = caja('c-resultado', 'foto');
  const estado = caja('c-resultado', 'estado');
  const scroll = interpolate(f, [150, 186], [0, estado.y - 110], {...C, easing: enCurso});
  return (
    <Escena dur={dur}>
      <Paso persona="casera" n={2} de={4} titulo="Ve cada fruta" texto="Encuentra los 41 tomates y marca cómo está cada uno: en punto, maduro, pasado, con daño o con moho. En el teléfono, sin internet." />
      <Lupa n="c-resultado" c={{x: foto.x + 30, y: foto.y + 40, w: 300, h: 200}} desde={70} hasta={150} zoom={[2.6, 3]} paneo={[0, 90]} />
      <Celular persona="casera" dibujo="casera-puesto" at={-30} caeEn={-30}>
        <Captura n="c-revisando" />
        <Aparece at={40}>
          <Pagina n="c-resultado" scroll={scroll}>
            <Recuadro c={estado} desde={190} hasta={dur - 4} />
          </Pagina>
        </Aparece>
      </Celular>
      <Pie />
    </Escena>
  );
};

const Fruta: React.FC<{dur: number}> = ({dur}) => {
  const t = P['c-fruta'].toque as {x: number; y: number};
  const defecto = caja('c-fruta', 'defecto');
  const listo = caja('c-fruta', 'listo');
  return (
    <Escena dur={dur}>
      <Paso persona="casera" n={3} de={4} titulo="Si duda, decide ella" texto="La red vio podredumbre en un tomate. Ella lo toca, mira qué vio la red y con cuánta seguridad, y lo corrige con un toque." />
      <Celular persona="casera" dibujo="casera-puesto" at={-30} caeEn={-30}>
        <Pagina n="c-resultado" scroll={0} />
        <Toque at={26} x={t.x} y={t.y} />
        <Aparece at={34} sube>
          <Captura n="c-fruta" />
        </Aparece>
        <Toque at={82} x={defecto.x + defecto.w / 2} y={defecto.y + defecto.h / 2} />
        <Aparece at={88}>
          <Captura n="c-fruta-corregida" />
        </Aparece>
        <Toque at={dur - 24} x={listo.x + listo.w / 2} y={listo.y + listo.h / 2} />
      </Celular>
      <Pie />
    </Escena>
  );
};

const Destino: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const destino = caja('c-final', 'destino');
  const scroll = interpolate(f, [16, 60], [0, destino.y - 90], {...C, easing: enCurso});
  const boton = P['c-final'].fijo.boton!;
  return (
    <Escena dur={dur}>
      <Paso persona="casera" n={4} de={4} titulo="A quién le sirve" texto="Hay un tomate pasado: por seguridad no va a personas (son reglas escritas, no IA). Va primero al criadero, que suele aceptar tomates. Confirma ella." />
      <Celular persona="casera" dibujo="decide-destino" at={-30} caeEn={8}>
        <Pagina n="c-final" scroll={scroll}>
          <Recuadro c={{x: destino.x, y: destino.y, w: destino.w, h: 470}} desde={66} hasta={154} />
        </Pagina>
        <Toque at={164} x={195} y={boton.y + boton.h / 2} />
        <Aparece at={172}>
          <Captura n="c-avisado" />
        </Aparece>
      </Celular>
      <Pie />
    </Escena>
  );
};

const Oferta: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const fila = caja('r-ofertas', 'fila');
  const paraTi = caja('r-oferta', 'paraTi');
  const aceptar = caja('r-oferta', 'aceptar');
  const scroll = interpolate(f, [72, 112], [0, paraTi.y - 150], {...C, easing: enCurso});
  return (
    <Escena dur={dur}>
      <Paso persona="recibe" n={1} de={3} titulo="Le llega la oferta" texto="Con la foto, los kilos y el estado de cada fruta, y lo que significa para él. Acepta o dice por qué no; si no contesta, pasa al siguiente." />
      <Celular persona="recibe" dibujo="recibe-cajas" at={2}>
        <Captura n="r-ofertas" />
        <Toque at={34} x={fila.x + fila.w / 2} y={fila.y + fila.h / 2} />
        <Aparece at={42}>
          <Pagina n="r-oferta" scroll={scroll}>
            <Recuadro c={paraTi} desde={116} hasta={168} />
          </Pagina>
        </Aparece>
        <Toque at={176} x={aceptar.x + aceptar.w / 2} y={aceptar.y + aceptar.h / 2} />
        <Aparece at={184}>
          <Captura n="r-aceptado" />
        </Aparece>
      </Celular>
      <Pie />
    </Escena>
  );
};

const Recojo: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const mapa = caja('r-recojo', 'mapa');
  const pin = caja('r-recojo', 'pin');
  const puesto = caja('r-recojo-puesto', 'puesto');
  const scroll = interpolate(f, [104, 140], [0, puesto.y - 330], {...C, easing: enCurso});
  return (
    <Escena dur={dur}>
      <Paso persona="recibe" n={2} de={3} titulo="Sabe a dónde ir" texto="El puesto, en el mapa del Abasto. Lo toca y ve qué recoge ahí y cómo llegar." />
      <Celular persona="recibe" dibujo="recibe-cajas" at={-30} caeEn={-30}>
        <Pagina n="r-recojo" scroll={0}>
          <Recuadro c={mapa} desde={22} hasta={74} />
        </Pagina>
        <Toque at={84} x={pin.x + pin.w / 2} y={pin.y + pin.h / 2} />
        <Aparece at={92}>
          <Pagina n="r-recojo-puesto" scroll={scroll}>
            <Recuadro c={puesto} desde={144} hasta={dur - 4} />
          </Pagina>
        </Aparece>
      </Celular>
      <Pie />
    </Escena>
  );
};

const Resumen: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const tasa = caja('r-resumen', 'tasa');
  const aprendido = caja('r-resumen', 'aprendido');
  const scroll = interpolate(f, [92, 140], [0, aprendido.y - 150], {...C, easing: enCurso});
  return (
    <Escena dur={dur}>
      <Paso persona="recibe" n={3} de={3} titulo="Su resumen, medido" texto="Qué aceptó, cuánto tarda en responder y lo que aprendió el ordenador de sus respuestas, para ofrecerle mejor la próxima vez." />
      <Lupa n="r-resumen" c={{x: aprendido.x, y: aprendido.y - 8, w: aprendido.w, h: aprendido.h}} desde={148} hasta={dur - 6} zoom={[1.9, 2]} soloHorizontal />
      <Celular persona="recibe" dibujo="recibe-cajas" at={-30} caeEn={-30}>
        <Pagina n="r-resumen" scroll={scroll}>
          <Recuadro c={tasa} desde={24} hasta={86} />
          <Recuadro c={aprendido} desde={142} hasta={dur - 4} />
        </Pagina>
      </Celular>
      <Pie>Capturas de la app · datos de demostración, simulados · convenios de ejemplo, sin contacto</Pie>
    </Escena>
  );
};

const Cierre: React.FC<{dur: number}> = ({dur}) => {
  const {vertical} = useFormato();
  return (
    <Escena dur={dur} fondo={TINTA}>
      <Trama color={TRAMA_TINTA} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: CREMA, textAlign: 'center', padding: 60}}>
        <Sube at={6} style={{fontWeight: 500, fontSize: vertical ? 96 : 112, letterSpacing: '-0.04em', lineHeight: 1.02, maxWidth: vertical ? 900 : 1200}}>
          La caja que sobra hoy ya tiene <Subrayado at={24}>destino</Subrayado>.
        </Sube>
        <Sube at={18} style={{fontSize: 40, color: 'rgba(243,232,214,.8)', marginTop: 36}}>remate-abasto.vercel.app</Sube>
      </AbsoluteFill>
    </Escena>
  );
};

const PARTES: [React.FC<{dur: number}>, number][] = [
  [Intro, 78],
  [QuienCasera, 72],
  [Foto, 114],
  [Vision, 250],
  [Fruta, 150],
  [Destino, 230],
  [QuienRecibe, 72],
  [Oferta, 214],
  [Recojo, 190],
  [Resumen, 240],
  [Cierre, 90],
];
export const DEMO_FRAMES = PARTES.reduce((a, p) => a + p[1], 0);

export const Demo: React.FC = () => {
  let desde = 0;
  return (
    <AbsoluteFill style={{background: CREMA}}>
      <Fuentes />
      {PARTES.map(([Parte, dur], i) => {
        const from = desde;
        desde += dur;
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <Parte dur={dur} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
