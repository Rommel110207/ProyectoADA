import { createHashRouter } from 'react-router-dom';

// 1. Flujo del Estudiante
import Login from './login';
import SeleccionGrado from './seleccionGrado';
import RutaAprendizaje from './RutaAprendizaje';
import ContenidoEducativo from './ContenidoEducativo';
import MiniJuego from './miniJuego';
import PerfilProgreso from './perfilProgreso';

// 2. Flujo/Docente 
import PanelDocente from './panelDocente';
import Auditoria from './auditoria';

const router = createHashRouter([
  
  { path: "/", element: <Login /> },
  { path: "/seleccionGrado", element: <SeleccionGrado /> },
  { path: "/rutaAprendizaje", element: <RutaAprendizaje /> },
  { path: "/contenido-educativo", element: <ContenidoEducativo /> },
  { path: "/miniJuego", element: <MiniJuego /> },
  { path: "/perfil", element: <PerfilProgreso /> },
  
  // Alias útiles para el menú de navegación
  { path: "/inicio", element: <RutaAprendizaje /> },
  { path: "/miaprendizaje", element: <RutaAprendizaje /> },

  // --- RUTAS DE ADMINISTRACIÓN ---
  { path: "/panelDocente", element: <PanelDocente /> },
  { path: "/auditoria", element: <Auditoria /> }
]);

export default router;