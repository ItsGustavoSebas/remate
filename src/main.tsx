import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BoilFilter } from '@oreo-design/doodle-icons';
import './estilos.css';
import { App } from './App';
import { ProveedorIdioma } from './i18n';
import { ProveedorAsistente } from './asistente/Asistente';

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    {/* El temblor del trazo a mano, uno para toda la app: lo comparten los íconos a mano y los dibujos. */}
    <BoilFilter id="temblor" />
    {/* El de los botones, más suave y más lento: es un gesto que se repite en cada hover. */}
    <BoilFilter id="temblor-suave" amplitude={2} duration="1.2s" />
    <ProveedorIdioma>
      <ProveedorAsistente>
        <App />
      </ProveedorAsistente>
    </ProveedorIdioma>
  </StrictMode>,
);
