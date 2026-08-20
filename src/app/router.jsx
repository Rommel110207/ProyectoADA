import { HashRouter, Routes, Route } from 'react-router-dom';

// 1. Flujo de Autenticación
import SeleccionAcceso from './seleccionAcceso';
import Login from './login';
import Registro from './registro';

// 2. Flujo del Estudiante
import SeleccionGrado from './seleccionGrado';
import RutaAprendizaje from './RutaAprendizaje';
import ContenidoEducativo from './ContenidoEducativo';
import MiniJuego from './miniJuego';
import PerfilProgreso from './perfilProgreso';

// 3. Flujo Administrativo / Docente
import PanelDocente from './panelDocente';
import PanelAdmin from './panelAdmin';
import Auditoria from './auditoria';

export default function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        {/* --- RUTAS DE AUTENTICACIÓN --- */}
        <Route path="/" element={<SeleccionAcceso />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />

        {/* --- RUTAS DEL ESTUDIANTE --- */}
        <Route path="/seleccionGrado" element={<SeleccionGrado />} />
        <Route path="/rutaAprendizaje" element={<RutaAprendizaje />} />
        <Route path="/contenido-educativo" element={<ContenidoEducativo />} />
        <Route path="/miniJuego" element={<MiniJuego />} />
        <Route path="/perfil" element={<PerfilProgreso />} />

        {/* Alias útiles para el menú de navegación */}
        <Route path="/inicio" element={<RutaAprendizaje />} />
        <Route path="/miaprendizaje" element={<RutaAprendizaje />} />

        {/* --- RUTAS DE ADMINISTRACIÓN --- */}
        <Route path="/panelDocente" element={<PanelDocente />} />
        <Route path="/panelAdmin" element={<PanelAdmin />} />
        <Route path="/auditoria" element={<Auditoria />} />
      </Routes>
    </HashRouter>
  );
}
