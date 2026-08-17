import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import logoHorizontal from '../../assets/logo-ada-horizontal.svg'; // Ajusta la ruta a tu logo real

export default function Navbar() {
  const location = useLocation();

  return (
    <nav className="bg-white px-8 py-4 flex justify-between items-center shadow-sm">
      {/* Logo */}
      <div className="flex items-center">
        <img src={logoHorizontal} alt="ADA Logo" className="h-8 w-auto object-contain" />
      </div>

      {/* Menú Central */}
      <div className="hidden md:flex gap-8 text-sm font-bold text-slate-500">
        <Link 
          to="/inicio" 
          className={location.pathname === '/inicio' ? 'text-ada-purple' : 'hover:text-ada-purple transition-colors'}
        >
          Inicio
        </Link>
        <Link 
          to="/aprendizaje" 
          className={location.pathname === '/aprendizaje' ? 'text-ada-purple' : 'hover:text-ada-purple transition-colors'}
        >
          Mi aprendizaje
        </Link>
        <Link 
          to="/logros" 
          className={location.pathname === '/logros' ? 'text-ada-purple' : 'hover:text-ada-purple transition-colors'}
        >
          Mis logros
        </Link>
      </div>

      {/* Perfil (Avatar + Nombre) */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-ada-lightPurple text-ada-purple font-black flex items-center justify-center text-sm">
          N
        </div>
        <span className="text-sm font-bold text-slate-800 hidden sm:block">Nazarena</span>
      </div>
    </nav>
  );
}