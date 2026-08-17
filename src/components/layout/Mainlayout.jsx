import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function MainLayout({ children }) {
  const location = useLocation();

  // Función para resaltar la pestaña activa en el menú
  const isActive = (path) => {
    return location.pathname === path 
      ? 'text-ada-purple font-extrabold border-b-2 border-ada-purple pb-1' 
      : 'text-slate-500 hover:text-ada-purple font-bold transition-colors';
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      
      {/* Barra de Navegación Superior (Navbar) */}
      <header className="bg-white px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        
        {/* Espacio reservado para Logo ADA (si tienes la imagen, la pones aquí) */}
        <div className="flex items-center md:w-1/4">
          <span className="text-2xl font-black text-ada-purple tracking-tighter">ADA</span>
        </div>

        {/* Menú Central adaptado a tus rutas reales */}
        <nav className="hidden md:flex space-x-8 items-center justify-center flex-1">
          {/* Apuntamos Inicio y Mi Aprendizaje a la misma vista que SÍ tienes */}
          <Link to="/rutaAprendizaje" className={isActive('/rutaAprendizaje')}>Inicio</Link>
          <Link to="/rutaAprendizaje" className="text-slate-500 hover:text-ada-purple font-bold transition-colors">Mi aprendizaje</Link>
          <Link to="/perfil" className={isActive('/perfil')}>Mis logros</Link>
        </nav>

        {/* Perfil de Usuario (Nazarena) */}
        <div className="flex items-center justify-end md:w-1/4 gap-3 cursor-pointer">
          <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-black text-lg">
            N
          </div>
          <span className="font-bold text-slate-800 hidden md:block">Nazarena</span>
        </div>

      </header>

      {/* Aquí se inyectan las demás pantallas */}
      <main className="flex-1 w-full max-w-6xl mx-auto p-4 md:p-8">
        {children}
      </main>
      
    </div>
  );
}