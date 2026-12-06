// Los videos para la web: comprime los renders (`npm run render` y `npm run render:vertical`) y los deja en la app.
//   npm run web
// - Convierte el color a BT.709 de rango normal, con sus etiquetas: Remotion saca rango completo con la matriz BT.601
//   sin etiquetar, y el navegador lo lee como BT.709 (el crema se ve amarillo).
// - CRF 27, `faststart` (empieza a verse antes de bajar todo) y sin audio.
// - Copia el horizontal y el vertical a `public/video/` (la portada) y el horizontal a `public/presentacion/`.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';

const color = 'scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p';
for (const n of ['demo', 'demo-vertical']) {
  if (!existsSync(`out/${n}.mp4`)) throw new Error(`Falta out/${n}.mp4: corre npm run render${n === 'demo' ? '' : ':vertical'}`);
  execFileSync(
    'npx',
    ['remotion', 'ffmpeg', '-y', '-loglevel', 'error', '-i', `out/${n}.mp4`, '-vf', color, '-c:v', 'libx264', '-crf', '27', '-preset', 'slow',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', '-an', `out/${n}-web.mp4`],
    { stdio: 'inherit', shell: process.platform === 'win32' },
  );
}
mkdirSync('../public/video', { recursive: true });
copyFileSync('out/demo-web.mp4', '../public/video/demo.mp4');
copyFileSync('out/demo-vertical-web.mp4', '../public/video/demo-vertical.mp4');
copyFileSync('out/demo-web.mp4', '../public/presentacion/demo.mp4');
for (const [de, a] of [['out/demo.jpg', '../public/video/demo.jpg'], ['out/demo-vertical.jpg', '../public/video/demo-vertical.jpg'], ['out/demo.jpg', '../public/presentacion/demo.jpg']])
  if (existsSync(de)) copyFileSync(de, a);
console.log('listo: public/video/ y public/presentacion/');
