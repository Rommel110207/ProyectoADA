import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import logoHorizontal from '../../assets/logo-ada-horizontal.svg';
import { supabase } from '../../lib/supabaseClient';
import { obtenerPerfilUsuario } from '../../features/auth/authService';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState({ nombre: '', tipo: '' });

  useEffect(() => {
    async function cargarPerfil() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: perfil } = await obtenerPerfilUsuario(user.id);
          const nombreReal = perfil?.nombre 
            || user.user_metadata?.nombre 
            || user.email?.split('@')[0] 
            || 'Usuario';

          const tipoRol = perfil?.tipousuario 
            || user.user_metadata?.tipo_solicitado 
            || 'Estudiante';

          setUsuario({ nombre: nombreReal, tipo: tipoRol });
        }
      } catch (error) {
        console.error("Error al cargar perfil en Navbar:", error);
      }
    }

    cargarPerfil();
  }, []);

  const inicial = usuario.nombre ? usuario.nombre.charAt(0).toUpperCase() : 'U';

  const handleCerrarSesion = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <nav className="bg-white px-8 py-4 flex justify-between items-center shadow-sm sticky top-0 z-50">
      {/* Logo */}
      <div className="flex items-center">
        <Link to="/rutaAprendizaje">
          <img src={logoHorizontal} alt="ADA Logo" className="h-8 w-auto object-contain" />
        </Link>
      </div>

      {/* Menú Central */}
      <div className="hidden md:flex gap-8 text-sm font-bold text-slate-500">
        <Link 
          to="/rutaAprendizaje" 
          className={location.pathname === '/rutaAprendizaje' ? 'text-indigo-600' : 'hover:text-indigo-600 transition-colors'}
        >
          Inicio
        </Link>
        <Link 
          to="/contenido-educativo" 
          className={location.pathname === '/contenido-educativo' ? 'text-indigo-600' : 'hover:text-indigo-600 transition-colors'}
        >
          Mi aprendizaje
        </Link>
        <Link 
          to="/perfil" 
          className={location.pathname === '/perfil' ? 'text-indigo-600' : 'hover:text-indigo-600 transition-colors'}
        >
          Mis logros
        </Link>
      </div>

      {/* Perfil Dinámico */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-black flex items-center justify-center text-sm border border-indigo-200">
          {inicial}
        </div>
        <div className="hidden sm:flex flex-col text-left">
          <span className="text-sm font-bold text-slate-800 leading-tight">
            {usuario.nombre || 'Cargando...'}
          </span>
          {usuario.tipo && (
            <span className="text-[9px] text-indigo-600 font-semibold uppercase">
              {usuario.tipo}
            </span>
          )}
        </div>
        <button 
          onClick={handleCerrarSesion}
          className="text-xs text-slate-400 hover:text-rose-600 font-medium ml-2 transition-colors"
        >
          Salir
        </button>
      </div>
    </nav>
  );
}