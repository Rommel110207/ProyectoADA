import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import logoHorizontal from '../../assets/logo-ada-horizontal.svg';
import { supabase } from '../../lib/supabaseClient';
import { obtenerPerfilUsuario, obtenerUsuarioActual } from '../../features/auth/authService';

export default function MainLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState({ nombre: '', tipo: '' });

  useEffect(() => {
    async function cargarPerfil() {
      try {
        const { user, error } = await obtenerUsuarioActual();

        if (error) throw error;

        if (!user) {
          setUsuario({ nombre: 'Estudiante', tipo: '' });
          return;
        }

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
        console.error("Error al cargar el usuario:", error);
      }
    }

    cargarPerfil();
  }, []);

  // Resaltado de pestaña activa con la paleta ADA
  const isActive = (path) => {
    return location.pathname === path 
      ? 'text-ada-purple font-display font-bold border-b-2 border-ada-purple pb-1' 
      : 'text-gray-500 font-display font-medium hover:text-ada-purple transition-colors';
  };

  const inicial = usuario.nombre ? usuario.nombre.charAt(0).toUpperCase() : 'U';

  const handleCerrarSesion = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-ada-bg flex flex-col">
      
      {/* Header / Navbar Principal */}
      <header className="bg-white px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm border-b border-gray-100">
        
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

        {/* Menú Central */}
        <nav className="hidden md:flex space-x-8 items-center justify-center flex-1">
          <Link to="/rutaAprendizaje" className={isActive('/rutaAprendizaje')}>Inicio</Link>
          <Link to="/contenido-educativo" className={isActive('/contenido-educativo')}>Mi aprendizaje</Link>
          <Link to="/perfil" className={isActive('/perfil')}>Mis logros</Link>
        </nav>

        {/* Perfil Dinámico */}
        <div className="flex items-center justify-end md:w-1/4 gap-3">
          <div className="w-10 h-10 rounded-full bg-ada-purple/10 text-ada-purple flex items-center justify-center font-display font-bold text-lg border border-ada-purple/20">
            {inicial}
          </div>
          <div className="hidden md:flex flex-col text-left">
            <span className="font-display font-semibold text-ada-text text-sm leading-tight">
              {usuario.nombre || 'Cargando...'}
            </span>
            {usuario.tipo && (
              <span className="text-[10px] text-ada-teal font-display font-bold uppercase tracking-wider">
                {usuario.tipo}
              </span>
            )}
          </div>
          <button 
            onClick={handleCerrarSesion}
            className="ml-2 text-xs font-display font-medium text-gray-400 hover:text-ada-error transition-colors"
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
