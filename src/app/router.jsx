import { HashRouter, Routes, Route } from 'react-router-dom';

// 1. Flujo de Autenticación
import SeleccionAcceso from './seleccionAcceso';
import Login from './login';
import Registro from './registro';
import Auditoria from './auditoria';

// 2. Flujo del Estudiante
import SeleccionGrado from './seleccionGrado';
import RutaAprendizaje from './RutaAprendizaje';
import ContenidoEducativo from './ContenidoEducativo';
import MiniJuego from './miniJuego';
import PerfilProgreso from './perfilProgreso';

// 3. Flujo del Docente
import PanelDocente from './panelDocente';

// 4. Panel Administrativo
import PanelAdmin from './panelAdmin';
import App from './App';

export default function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<SeleccionAcceso />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/auditoria" element={<Auditoria />} />
        <Route path="/seleccionGrado" element={<SeleccionGrado />} />
        <Route path="/rutaAprendizaje" element={<RutaAprendizaje />} />
        <Route path="/contenido-educativo" element={<ContenidoEducativo />} />
        <Route path="/miniJuego" element={<MiniJuego />} />
        <Route path="/perfil" element={<PerfilProgreso />} />
        <Route path="/panelDocente" element={<PanelDocente />} />
        <Route path="/panelAdmin" element={<PanelAdmin />} />
        <Route path="/dashboard" element={<App />} />
      </Routes>
    </HashRouter>
  );
}
