import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';

import SeleccionAcceso from './seleccionAcceso';
import Login from './login';
import Registro from './registro';
import SeleccionGrado from './seleccionGrado';
import RutaAprendizaje from './RutaAprendizaje';
import ContenidoEducativo from './ContenidoEducativo';
import GameLayout from '../components/layout/GameLayout';
import ResultadoActividad from './resultadoActividad';
import PerfilProgreso from './perfilProgreso';
import PerfilUsuario from './perfilUsuario';
import PanelDocente from './panelDocente';
import PanelAdmin from './panelAdmin';
import Auditoria from './auditoria';

export default function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        {/* 1. Entrada Principal: ¿Cómo quiere acceder? */}
        <Route path="/" element={<SeleccionAcceso />} />
        <Route path="/seleccionAcceso" element={<SeleccionAcceso />} />

        {/* 2. Login y Registro */}
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />

        {/* 3. Flujo Estudiante y Grados */}
        <Route path="/seleccionGrado" element={<SeleccionGrado />} />
        <Route path="/ruta-aprendizaje/:grado" element={<RutaAprendizaje />} />
        <Route path="/rutaAprendizaje" element={<RutaAprendizaje />} />
        <Route path="/ruta" element={<RutaAprendizaje />} />
        <Route path="/inicio" element={<RutaAprendizaje />} />

        {/* Contenidos y Actividades */}
        <Route path="/contenido/:grado/:idUnidad" element={<ContenidoEducativo />} />
        <Route path="/contenido/:grado" element={<ContenidoEducativo />} />
        <Route path="/contenido-educativo" element={<ContenidoEducativo />} />
        <Route path="/contenido" element={<ContenidoEducativo />} />
        <Route path="/aprendizaje" element={<ContenidoEducativo />} />

        <Route path="/miniJuego" element={<GameLayout />} />
        <Route path="/minijuego" element={<GameLayout />} />
        <Route path="/juegos/:grado/:juegoId" element={<GameLayout />} />
        <Route
          path="/resultadoActividad"
          element={<ResultadoActividad />}
        />
        <Route path="/perfil" element={<PerfilProgreso />} />
        <Route path="/logros" element={<PerfilProgreso />} />
        <Route path="/perfil-usuario" element={<PerfilUsuario />} />
        <Route path="/perfilUsuario" element={<PerfilUsuario />} />
        <Route path="/configuracion" element={<PerfilUsuario />} />

        {/* 4. Vistas Docente, Admin y Auditoría */}
        <Route path="/panelDocente" element={<PanelDocente />} />
        <Route path="/panelAdmin" element={<PanelAdmin />} />
        <Route path="/auditoria" element={<Auditoria />} />

        {/* Fallback de seguridad a Selección de Acceso */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}