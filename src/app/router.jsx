import { HashRouter, Routes, Route, Link } from "react-router-dom";
import App from "./App";

// Componente temporal para la ruta de prueba
function PaginaPrueba() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 p-6">
      <h1 className="text-3xl font-bold text-indigo-700">🧪 Página de Prueba</h1>
      <p className="mt-2 text-slate-600">¡La navegación con React Router está funcionando correctamente!</p>
      <Link to="/" className="mt-4 text-indigo-600 underline font-semibold">
        ← Volver al Inicio
      </Link>
    </div>
  );
}

export default function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/prueba" element={<PaginaPrueba />} />
      </Routes>
    </HashRouter>
  );
}