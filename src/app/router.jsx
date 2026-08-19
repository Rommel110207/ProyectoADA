import { HashRouter, Routes, Route } from 'react-router-dom';

// 1. Flujo del Estudiante
import Login from './login';
import SeleccionGrado from './seleccionGrado';
import RutaAprendizaje from './RutaAprendizaje';
import ContenidoEducativo from './ContenidoEducativo';
import MiniJuego from './miniJuego';
import PerfilProgreso from './perfilProgreso';

// 2. Flujo Administrativo / Docente
import PanelDocente from './panelDocente';
import Auditoria from './auditoria';

export default function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        {/* --- RUTAS DEL ESTUDIANTE --- */}
        <Route path="/" element={<Login />} />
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
        <Route path="/auditoria" element={<Auditoria />} />
      </Routes>
    </HashRouter>
  );
}