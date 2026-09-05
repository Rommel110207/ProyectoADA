import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import logoHorizontal from '../../assets/logo-ada-horizontal.svg';
import { supabase } from '../../lib/supabaseClient';
import { obtenerPerfilUsuario, obtenerUsuarioActual } from '../../features/auth/authService';

export default function Navbar() {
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

      {/* Menú Central - Aplicando fuente Display */}
      <div className="hidden md:flex gap-8 text-sm font-display font-medium text-gray-500">
        <Link 
          to="/seleccionAcceso" 
          className={location.pathname === '/seleccionAcceso' ? 'text-ada-purple font-bold' : 'hover:text-ada-purple transition-colors'}
        >
          Inicio
        </Link>
        <Link 
          to="/contenido-educativo" 
          className={location.pathname === '/contenido-educativo' ? 'text-ada-purple font-bold' : 'hover:text-ada-purple transition-colors'}
        >
          Mi aprendizaje
        </Link>
        <Link 
          to="/perfil" 
          className={location.pathname === '/perfil' ? 'text-ada-purple font-bold' : 'hover:text-ada-purple transition-colors'}
        >
          Mis logros
        </Link>
      </div>

      {/* Perfil Dinámico - Estilos ADA */}
      <div className="flex items-center gap-3">
        {/* Avatar redondo con morado ADA */}
        <div className="w-8 h-8 rounded-full bg-ada-purple/10 text-ada-purple font-display font-bold flex items-center justify-center text-sm border border-ada-purple/20">
          {inicial}
        </div>
        <div className="hidden sm:flex flex-col text-left">
          <span className="text-sm font-display font-semibold text-ada-text leading-tight">
            {usuario.nombre || 'Cargando...'}
          </span>
          {usuario.tipo && (
            <span className="text-[9px] text-ada-teal font-display font-bold uppercase tracking-wider">
              {usuario.tipo}
            </span>
          )}
        </div>
        <button 
          onClick={handleCerrarSesion}
          className="text-xs text-gray-400 hover:text-ada-error font-display font-medium ml-2 transition-colors"
        >
          Salir
        </button>
      </div>
    </nav>
  );
}
