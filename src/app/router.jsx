import { HashRouter, Routes, Route } from "react-router-dom";
import Login from "./Login";
import App from "./App";

export default function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        {/* Paso 1: Acceso a ADA */}
        <Route path="/" element={<Login />} />
        
        {/* Paso 2: Aprender con ADA (Inicio · Mi ruta) */}
        <Route path="/dashboard" element={<App />} />
      </Routes>
    </HashRouter>
  );
}