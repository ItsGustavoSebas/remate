import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Easing, Img, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import pos from '../public/demo/posiciones.json';

/*
 * El video de la demo de Rescate del Abasto: capturas reales de la app (`videos/public/demo`, las saca
 * `pruebas/video/capturas.mjs`), animadas una pantalla a la vez, como el de GranoScan.
 * Primero el flujo de la casera (con su dibujo), después el de quien recibe (con el suyo).
 * Mundo de la portada (`DESIGN.md`): kraft, Geist 500 y los dibujos de Open Doodles en madera.
 * Va sin sonido: lo relata quien expone.
 */

const CREMA = '#f3e8d6';
const HOJA = '#fffcf6';
const TINTA = '#2a1c12';
const TENUE = 'rgba(42,28,18,.72)';
const CASERA = '#f6d5b3';
const RECIBE = '#d6e2bd';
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

type Persona = 'casera' | 'recibe';
const COLOR: Record<Persona, string> = {casera: CASERA, recibe: RECIBE};
const DIBUJO: Record<Persona, string> = {casera: 'casera-puesto', recibe: 'plant'};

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

/** Una persona de Open Doodles, con el trazo de tinta y el acento de su lado. Entra con un salto y respira. */
const Dibujo: React.FC<{persona: Persona; ancho: number; at?: number; trazo?: string; espejo?: boolean; style?: React.CSSProperties}> = ({persona, ancho, at = 0, trazo = TINTA, espejo, style}) => {
  const [svg, setSvg] = useState('');
  const [h] = useState(() => delayRender('dibujo'));
  useEffect(() => {
    leerSvg(DIBUJO[persona]).then((t) => {
      setSvg(t);
      continueRender(h);
    });
  }, [persona, h]);
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = spring({frame: f - at, fps, config: {damping: 12, stiffness: 110}});
  const t = f - at;
  return (
    <div
      style={{
        width: ancho,
        aspectRatio: '4 / 3',
        color: trazo,
        ['--acento' as string]: COLOR[persona],
        opacity: interpolate(t, [0, 6], [0, 1], C),
        transformOrigin: '50% 100%',
        transform: `translateY(${(1 - e) * 60}px) scale(${(0.85 + 0.15 * e) * (espejo ? -1 : 1)}, ${(0.85 + 0.15 * e) * (1 + Math.sin(t / 10) * 0.012)})`,
        ...style,
      }}
      dangerouslySetInnerHTML={{__html: svg.replace('<svg ', '<svg style="width:100%;height:100%" ')}}
    />
  );
};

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
const Paso: React.FC<{persona: Persona; n: number; de: number; titulo: string; texto: string; at?: number}> = ({persona, n, de, titulo, texto, at = 6}) => (
  <div style={{position: 'absolute', left: 150, top: 140, width: 760}}>
    <Sube at={at}>
      <div style={{display: 'inline-flex', alignItems: 'center', gap: 14, background: COLOR[persona], borderRadius: 999, padding: '10px 26px 10px 12px', fontWeight: 600, fontSize: 28}}>
        <span style={{width: 42, height: 42, borderRadius: 21, background: TINTA, color: CREMA, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 24}}>{n}</span>
        {QUIEN[persona]} · paso {n} de {de}
      </div>
    </Sube>
    <Sube at={at + 6} style={{fontWeight: 500, fontSize: 88, lineHeight: 1.02, letterSpacing: '-0.04em', marginTop: 34}}>
      {titulo}
    </Sube>
    <Sube at={at + 12} style={{fontSize: 36, lineHeight: 1.35, marginTop: 24, color: TENUE, width: 700}}>
      {texto}
    </Sube>
  </div>
);

const Pie: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <p style={{position: 'absolute', left: 150, bottom: 40, margin: 0, fontSize: 20, color: TENUE}}>
    {children ?? 'Capturas de la app · convenios de ejemplo, sin contacto · lotes anteriores simulados'}
  </p>
);

/* ---- El teléfono ---- */

const K = 1.07;
const X_CEL = 1300;
const Y_CEL = 74;

/** El teléfono, con su persona al lado: el dibujo dice de quién es el flujo. */
const Celular: React.FC<{persona: Persona; children: React.ReactNode; at?: number}> = ({persona, children, at = 0}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - at, fps, config: {damping: 14, stiffness: 90}});
  return (
    <>
      <div style={{position: 'absolute', left: X_CEL - 230, top: Y_CEL + 20, width: 880, height: 880, borderRadius: 440, background: COLOR[persona], transform: `scale(${0.7 + 0.3 * s})`, opacity: s}} />
      <Dibujo persona={persona} ancho={persona === 'casera' ? 470 : 420} at={at + 8} style={{position: 'absolute', left: persona === 'casera' ? 860 : 900, top: persona === 'casera' ? 690 : 680}} />
      <div style={{position: 'absolute', left: X_CEL, top: Y_CEL + (1 - s) * 240, opacity: s, width: 390 * K + 28, height: 844 * K + 28, borderRadius: 58, background: TINTA, padding: 14, boxShadow: '0 50px 90px -30px rgba(42,28,18,.45)', transform: `rotate(${Math.sin(f / 40) * 0.5}deg)`}}>
        <div style={{width: 390 * K, height: 844 * K, borderRadius: 44, overflow: 'hidden', position: 'relative', background: '#f6efe3'}}>{children}</div>
      </div>
    </>
  );
};

/** Una pantalla tal cual (390 × 844). */
const Captura: React.FC<{n: string; opacity?: number}> = ({n, opacity = 1}) => <Img src={img(n)} style={{position: 'absolute', left: 0, top: 0, width: 390 * K, opacity}} />;

/** Un pedazo de la pantalla tal cual, en su lugar (lo fijo: cabecera, barra, botón y micrófono). */
const Recorte: React.FC<{n: string; c: Caja}> = ({n, c}) => (
  <div style={{position: 'absolute', left: c.x * K, top: c.y * K, width: c.w * K, height: c.h * K, overflow: 'hidden', zIndex: 3}}>
    <Img src={img(n)} style={{position: 'absolute', left: -c.x * K, top: -c.y * K, width: 390 * K}} />
  </div>
);

/** La página entera, desplazada `scroll` px de la app, con lo fijo encima. */
const Pagina: React.FC<{n: string; scroll: number; opacity?: number; children?: React.ReactNode}> = ({n, scroll, opacity = 1, children}) => {
  const {fijo} = P[n];
  return (
    <AbsoluteFill style={{opacity}}>
      <Img src={img(`${n}-full`)} style={{position: 'absolute', left: 0, top: -scroll * K, width: 390 * K}} />
      <div style={{position: 'absolute', left: 0, top: -scroll * K, width: 390 * K}}>{children}</div>
      {fijo.cabecera && <Recorte n={n} c={{x: 0, y: fijo.cabecera.y, w: 390, h: fijo.cabecera.h}} />}
      {fijo.boton && <Recorte n={n} c={{x: 0, y: fijo.boton.y, w: 390, h: fijo.boton.h}} />}
      {fijo.voz && <Recorte n={n} c={fijo.voz} />}
      {fijo.barra && <Recorte n={n} c={{x: 0, y: fijo.barra.y, w: 390, h: fijo.barra.h}} />}
    </AbsoluteFill>
  );
};

/** El toque de un dedo, en px de la app (de la pantalla, no de la página). */
const Toque: React.FC<{at: number; x: number; y: number}> = ({at, x, y}) => {
  const f = useCurrentFrame();
  if (f < at - 10 || f > at + 16) return null;
  const llega = interpolate(f, [at - 10, at], [0, 1], {...C, easing: suave});
  const onda = interpolate(f, [at, at + 16], [0, 1], C);
  return (
    <div style={{position: 'absolute', inset: 0, zIndex: 6}}>
      <div style={{position: 'absolute', left: x * K - 60, top: y * K - 60, width: 120, height: 120, borderRadius: 60, border: `5px solid ${TINTA}`, opacity: (1 - onda) * (f >= at ? 1 : 0), transform: `scale(${0.4 + onda})`}} />
      <div style={{position: 'absolute', left: x * K - 26, top: y * K - 26 + (1 - llega) * 50, width: 52, height: 52, borderRadius: 26, background: 'rgba(42,28,18,.5)', border: '3px solid #fff', opacity: llega * (1 - onda), transform: `scale(${f >= at ? 0.85 : 1})`}} />
    </div>
  );
};

/** Un recuadro que señala algo de la pantalla (px de la página, dentro de `Pagina`). */
const Recuadro: React.FC<{c: Caja; desde: number; hasta: number}> = ({c, desde, hasta}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = spring({frame: f - desde, fps, config: {damping: 11, stiffness: 120}});
  const o = Math.min(e, interpolate(f, [hasta - 8, hasta], [1, 0], C));
  if (f < desde) return null;
  return <div style={{position: 'absolute', left: (c.x - 6) * K, top: (c.y - 6) * K, width: (c.w + 12) * K, height: (c.h + 12) * K, borderRadius: 22, border: `5px solid ${MARCA}`, opacity: o, transform: `scale(${1.08 - 0.08 * e})`, zIndex: 4}} />;
};

/** La lupa: el mismo pedazo de la captura, agrandado, a la izquierda. */
const Lupa: React.FC<{n: string; c: Caja; desde: number; hasta: number; zoom: [number, number]; paneo?: [number, number]; ancho?: number; alto?: number; children?: React.ReactNode}> = ({n, c, desde, hasta, zoom, paneo = [0, 0], ancho = 700, alto = 360, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = spring({frame: f - desde, fps, config: {damping: 13, stiffness: 100}}) * interpolate(f, [hasta - 10, hasta], [1, 0], C);
  const z = interpolate(f, [desde, hasta], zoom, C);
  const px = interpolate(f, [desde, hasta], paneo, C);
  if (f < desde) return null;
  return (
    <div style={{position: 'absolute', left: 150, top: 590, zIndex: 5, width: ancho, height: alto, borderRadius: 28, overflow: 'hidden', border: `6px solid ${HOJA}`, boxShadow: '0 40px 80px -30px rgba(42,28,18,.5)', opacity: e, transform: `scale(${0.85 + 0.15 * e})`, transformOrigin: '100% 50%', background: HOJA}}>
      <Img src={img(`${n}-full`)} style={{position: 'absolute', width: 390 * z, left: -(c.x + px) * z, top: -c.y * z}} />
      {children}
    </div>
  );
};

/* ---- Escenas ---- */

const Intro: React.FC<{dur: number}> = ({dur}) => (
  <Escena dur={dur} fondo={TINTA}>
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: CREMA, textAlign: 'center'}}>
      <Sube at={6} style={{fontSize: 30, color: 'rgba(243,232,214,.7)', fontWeight: 500}}>La demo, en la app</Sube>
      <Sube at={10} style={{fontWeight: 500, fontSize: 136, letterSpacing: '-0.04em', marginTop: 12}}>Rescate del Abasto</Sube>
      <Sube at={18} style={{fontSize: 46, color: 'rgba(243,232,214,.8)', marginTop: 18}}>
        La caja que sobra, de la foto al <Subrayado at={34}>recojo</Subrayado>
      </Sube>
    </AbsoluteFill>
    <Dibujo persona="casera" ancho={380} at={14} trazo={CREMA} style={{position: 'absolute', left: 90, bottom: 40}} />
    <Dibujo persona="recibe" ancho={330} at={20} trazo={CREMA} style={{position: 'absolute', right: 90, bottom: 40}} />
  </Escena>
);

/** El cambio de flujo: quién es, con su dibujo grande. */
const Quien: React.FC<{dur: number; persona: Persona; ceja: string; titulo: React.ReactNode; texto: string}> = ({dur, persona, ceja, titulo, texto}) => (
  <Escena dur={dur} fondo={COLOR[persona]}>
    <Dibujo persona={persona} ancho={720} at={2} style={{position: 'absolute', left: 110, top: 200}} />
    <div style={{position: 'absolute', left: 930, top: 300, width: 860}}>
      <Sube at={6} style={{fontSize: 32, fontWeight: 600, color: TENUE}}>{ceja}</Sube>
      <Sube at={10} style={{fontWeight: 500, fontSize: 96, letterSpacing: '-0.04em', lineHeight: 1.02, marginTop: 18}}>{titulo}</Sube>
      <Sube at={18} style={{fontSize: 36, color: TENUE, marginTop: 28, lineHeight: 1.35}}>{texto}</Sube>
    </div>
  </Escena>
);

const QuienCasera: React.FC<{dur: number}> = ({dur}) => (
  <Quien dur={dur} persona="casera" ceja="1 · El flujo de la casera" titulo={<>Le sobró una caja al <Subrayado at={30}>cierre</Subrayado>.</>} texto="En su puesto del Nuevo Abasto, de pie, con una mano libre y sin señal." />
);

const QuienRecibe: React.FC<{dur: number}> = ({dur}) => (
  <Quien dur={dur} persona="recibe" ceja="2 · El flujo de quien recibe" titulo={<>Un banco de alimentos la <Subrayado at={30}>aprovecha</Subrayado>.</>} texto="O un criadero, una lechería, una lombricultura. (Convenios de ejemplo, sin contacto.)" />
);

const Foto: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const flash = interpolate(f, [dur - 24, dur - 20, dur - 8], [0, 0.95, 0], C);
  const tomar = P['c-camara'].tomar as Caja;
  return (
    <Escena dur={dur}>
      <Paso persona="casera" n={1} de={4} titulo="La foto de la caja" texto="El teléfono está en modo avión: todo lo que sigue pasa en el teléfono, sin internet." />
      <Celular persona="casera" at={2}>
        <Captura n="c-camara" />
        <Toque at={dur - 28} x={tomar.x + tomar.w / 2} y={tomar.y + tomar.h / 2} />
        <AbsoluteFill style={{background: '#fff', opacity: flash, zIndex: 7}} />
      </Celular>
      <Pie>Capturas de la app · la cámara es la foto de ejemplo de tomates</Pie>
    </Escena>
  );
};

const Vision: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const foto = P['c-resultado'].foto as Caja;
  const barrido = interpolate(f, [12, 62], [0, 1], {...C, easing: enCurso});
  return (
    <Escena dur={dur}>
      <Paso persona="casera" n={2} de={4} titulo="Ve cada fruta" texto="La red encuentra los 40 tomates y marca el estado de cada uno. La regla de color lo confirma: 40 de 40." />
      <Lupa n="c-resultado" c={{...foto, x: foto.x + 40, y: foto.y + 60}} desde={70} hasta={190} zoom={[3.4, 3.8]} paneo={[0, 120]} />
      <Celular persona="casera" at={-30}>
        <Pagina n="c-resultado" scroll={0}>
          {/* La foto sin marcar, que el barrido va revelando con los aros. */}
          <div style={{position: 'absolute', left: foto.x * K, top: foto.y * K, width: foto.w * K, height: foto.h * K, overflow: 'hidden', borderRadius: 24, opacity: f < 64 ? 1 : 0}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: `${barrido * 100}%`, bottom: 0, overflow: 'hidden'}}>
              <Img src={staticFile('demo/foto.jpg')} style={{position: 'absolute', left: 0, bottom: 0, width: foto.w * K, height: foto.h * K}} />
            </div>
            <div style={{position: 'absolute', left: 0, right: 0, top: `calc(${barrido * 100}% - 3px)`, height: 6, background: '#fff', boxShadow: `0 0 26px 10px ${CASERA}`}} />
          </div>
          <Recuadro c={{x: 16, y: 424, w: 358, h: 118}} desde={196} hasta={dur - 4} />
        </Pagina>
      </Celular>
      <Pie />
    </Escena>
  );
};

const Fruta: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const t = P['c-fruta'].toque as {x: number; y: number};
  return (
    <Escena dur={dur}>
      <Paso persona="casera" n={3} de={4} titulo="Si duda, decide ella" texto="Toca una fruta: ve su estado y la seguridad de la red, y lo corrige con un toque." />
      <Celular persona="casera" at={-30}>
        <Pagina n="c-resultado" scroll={0} />
        <AbsoluteFill style={{opacity: interpolate(f, [34, 44], [0, 1], C), transform: `translateY(${interpolate(f, [34, 46], [60, 0], {...C, easing: suave})}px)`}}>
          <Captura n="c-fruta" />
        </AbsoluteFill>
        <Toque at={30} x={t.x} y={t.y} />
      </Celular>
      <Pie />
    </Escena>
  );
};

const Destino: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const scroll = interpolate(f, [12, 52], [0, 560], {...C, easing: enCurso});
  const boton = P['c-resultado'].fijo.boton!;
  return (
    <Escena dur={dur}>
      <Paso persona="casera" n={4} de={4} titulo="A quién le sirve" texto="Primero personas, después animales, al final compost, con su porqué. Las reglas de seguridad no son IA. Confirma ella." />
      <Celular persona="casera" at={-30}>
        <Pagina n="c-resultado" scroll={scroll}>
          <Recuadro c={{x: 14, y: 900, w: 362, h: 142}} desde={58} hasta={136} />
        </Pagina>
        <Toque at={142} x={240} y={boton.y + boton.h / 2} />
        <AbsoluteFill style={{opacity: interpolate(f, [150, 160], [0, 1], C), zIndex: 8}}>
          <Captura n="c-avisado" />
        </AbsoluteFill>
      </Celular>
      <Pie />
    </Escena>
  );
};

const Oferta: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const scroll = interpolate(f, [18, 50], [0, 130], {...C, easing: enCurso});
  const tarjeta = P['r-oferta'].tarjeta as Caja;
  const aceptar = P['r-oferta'].aceptar as Caja;
  return (
    <Escena dur={dur}>
      <Paso persona="recibe" n={1} de={3} titulo="Le llega la oferta" texto="Con la foto, los kilos y el estado. Acepta o dice por qué no; si no contesta a tiempo, el lote pasa al siguiente." />
      <Celular persona="recibe" at={2}>
        <Pagina n="r-oferta" scroll={scroll}>
          <Recuadro c={tarjeta} desde={54} hasta={124} />
        </Pagina>
        <Toque at={dur - 26} x={aceptar.x + aceptar.w / 2} y={aceptar.y + aceptar.h / 2 - 130} />
      </Celular>
      <Pie />
    </Escena>
  );
};

const Recojo: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const scroll = interpolate(f, [10, 48], [0, 340], {...C, easing: enCurso});
  const mapa = P['r-recojo'].mapa as Caja;
  const vale = P['r-recojo'].vale as Caja;
  const puestos = P['r-recojo'].puestos as Caja;
  return (
    <Escena dur={dur}>
      <Paso persona="recibe" n={2} de={3} titulo="Sabe a dónde ir" texto="Los puestos con lo que aceptó, en el mapa del Abasto. Cuándo vale el viaje y cómo llegar a cada uno." />
      <Celular persona="recibe" at={-30}>
        <Pagina n="r-recojo" scroll={scroll}>
          <Recuadro c={mapa} desde={54} hasta={100} />
          <Recuadro c={{x: vale.x, y: vale.y - 4, w: vale.w, h: puestos.y + puestos.h - vale.y + 4}} desde={104} hasta={dur - 4} />
        </Pagina>
      </Celular>
      <Pie />
    </Escena>
  );
};

const Resumen: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const scroll = interpolate(f, [120, 175], [0, 330], {...C, easing: enCurso});
  const dias = P['r-resumen'].dias as Caja;
  return (
    <Escena dur={dur}>
      <Paso persona="recibe" n={3} de={3} titulo="Su semana" texto="Kilos por día y por producto, los puestos que más le dan y a qué hora llegan las ofertas." />
      <Lupa n="r-resumen" c={{x: 16, y: dias.y - 18, w: 358, h: 230}} desde={34} hasta={118} zoom={[1.62, 1.7]} ancho={600} alto={380} />
      <Celular persona="recibe" at={-30}>
        <Pagina n="r-resumen" scroll={scroll}>
          <Recuadro c={{x: 16, y: (P['r-resumen'].puestos as Caja).y - 18, w: 358, h: 230}} desde={182} hasta={dur - 4} />
        </Pagina>
      </Celular>
      <Pie>Capturas de la app · datos de demostración, simulados · convenios de ejemplo, sin contacto</Pie>
    </Escena>
  );
};

const Cierre: React.FC<{dur: number}> = ({dur}) => (
  <Escena dur={dur} fondo={TINTA}>
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: CREMA, textAlign: 'center'}}>
      <Sube at={6} style={{fontWeight: 500, fontSize: 112, letterSpacing: '-0.04em', lineHeight: 1.02, maxWidth: 1200}}>
        La caja que sobra hoy ya tiene <Subrayado at={24}>destino</Subrayado>.
      </Sube>
      <Sube at={18} style={{fontSize: 40, color: 'rgba(243,232,214,.8)', marginTop: 36}}>remate-abasto.vercel.app</Sube>
    </AbsoluteFill>
  </Escena>
);

const PARTES: [React.FC<{dur: number}>, number][] = [
  [Intro, 78],
  [QuienCasera, 72],
  [Foto, 114],
  [Vision, 260],
  [Fruta, 120],
  [Destino, 210],
  [QuienRecibe, 72],
  [Oferta, 165],
  [Recojo, 165],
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
