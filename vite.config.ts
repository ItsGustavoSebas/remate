import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // `recursos/` no es código: ahí se pegan imágenes grandes y, en Windows, vigilarlas mientras se
  // guardan tumba el servidor (EBUSY). El catálogo se sigue sirviendo, solo no se recarga solo.
  server: { watch: { ignored: ['**/recursos/**'] } },
});
