import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * El scroll con inercia de la portada (Lenis): la rueda no salta de a pasos,
 * desliza. Va atado al reloj de GSAP para que ScrollTrigger lea el mismo scroll.
 * En pantallas táctiles queda el scroll nativo. Los enlaces `#…` también
 * deslizan, y respetan el `scroll-mt-*` de cada sección. Solo vive en la portada:
 * al salir a la app, se destruye.
 */
export function ScrollSuave() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ autoRaf: false, lerp: 0.09, anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    const reloj = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(reloj);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(reloj);
      lenis.destroy();
    };
  }, []);
  return null;
}
