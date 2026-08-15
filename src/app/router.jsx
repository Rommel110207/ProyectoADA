import { HashRouter, Routes, Route } from "react-router-dom";
import SeleccionAcceso from "./SeleccionAcceso";
import Login from "./Login";
import SeleccionGrado from "./SeleccionGrado";
import App from "./App";

export default function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<SeleccionAcceso />} />
        <Route path="/login" element={<Login />} />
        <Route path="/seleccion-grado" element={<SeleccionGrado />} />
        <Route path="/dashboard" element={<App />} />
      </Routes>
    </HashRouter>
  );
}