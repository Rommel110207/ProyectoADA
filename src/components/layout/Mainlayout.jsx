import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import logoHorizontal from '../../assets/logo-ada-horizontal.svg';
import { supabase } from '../../lib/supabaseClient';
import { obtenerPerfilUsuario } from '../../features/auth/authService';

export default function MainLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState({ nombre: '', tipo: '' });

  useEffect(() => {
    async function cargarPerfil() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          // 1. Intentamos traer datos de la tabla 'perfilusuario'
          const { data: perfil } = await obtenerPerfilUsuario(user.id);
          
          // 2. Extraemos el nombre (prioridad: BD -> metadata de Auth -> email)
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
        console.error("Error al cargar el usuario:", error);
      }
    }

    cargarPerfil();
  }, []);

  // Resaltado de pestaña activa
  const isActive = (path) => {
    return location.pathname === path 
      ? 'text-ada-purple font-extrabold border-b-2 border-ada-purple pb-1' 
      : 'text-slate-500 hover:text-ada-purple font-bold transition-colors';
  };

  // Inicial dinámica (e.g. 'R' para Rommel)
  const inicial = usuario.nombre ? usuario.nombre.charAt(0).toUpperCase() : 'U';

  const handleCerrarSesion = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      
      {/* Header / Navbar Principal */}
      <header className="bg-white px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        
        {/* Logo Oficial Horizontal */}
        <div className="flex items-center md:w-1/4">
          <Link to="/rutaAprendizaje">
            <img 
              src={logoHorizontal} 
              alt="Logo ADA" 
              className="h-9 w-auto object-contain hover:opacity-90 transition-opacity" 
            />
          </Link>
        </div>

        {/* Menú Central para Estudiantes */}
        <nav className="hidden md:flex space-x-8 items-center justify-center flex-1">
          <Link to="/rutaAprendizaje" className={isActive('/rutaAprendizaje')}>Inicio</Link>
          <Link to="/contenido-educativo" className={isActive('/contenido-educativo')}>Mi aprendizaje</Link>
          <Link to="/perfil" className={isActive('/perfil')}>Mis logros</Link>
        </nav>

        {/* Perfil Dinámico desde Supabase */}
        <div className="flex items-center justify-end md:w-1/4 gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-black text-lg border border-indigo-200">
            {inicial}
          </div>
          <div className="hidden md:flex flex-col text-left">
            <span className="font-bold text-slate-800 text-sm leading-tight">
              {usuario.nombre || 'Cargando...'}
            </span>
            {usuario.tipo && (
              <span className="text-[10px] text-indigo-600 font-semibold uppercase tracking-wider">
                {usuario.tipo}
              </span>
            )}
          </div>
          <button 
            onClick={handleCerrarSesion}
            className="ml-2 text-xs font-bold text-slate-400 hover:text-rose-600 transition-colors"
            title="Cerrar sesión"
          >
            Salir
          </button>
        </div>

      </header>

      {/* Inyección de Páginas */}
      <main className="flex-1 w-full max-w-6xl mx-auto p-4 md:p-8">
        {children}
      </main>
      
    </div>
  );
}