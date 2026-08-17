import { HashRouter, Routes, Route } from "react-router-dom";
import SeleccionAcceso from "./SeleccionAcceso";
import Login from "./login";
import Registro from "./registro";
import Auditoria from './auditoria';
import SeleccionGrado from "./SeleccionGrado";

import PanelDocente from './panelDocente';     // Revisa que coincida mayúsculas/minúsculas
import App from "./App";

// import PanelAdmin from './panelAdmin'; // Pendiente: crear el componente del panel de administrador


export default function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<SeleccionAcceso />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/auditoria" element={<Auditoria />} />
        <Route path="/seleccionGrado" element={<SeleccionGrado />} />
        <Route path="/panelDocente" element={<PanelDocente />} />
        {/* <Route path="/panelAdmin" element={<PanelAdmin />} /> */}
        <Route path="/dashboard" element={<App />} />
      </Routes>
    </HashRouter>
  );
}