import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import adiSaludando from '../assets/adi_saludando.svg'; // O la pose de ADA que uses
import { iniciarSesion, obtenerPerfilUsuario } from '../features/auth/authService';
import { supabase } from '../lib/supabaseClient';

const ROLES_PERMITIDOS = {
  estudiante: ['ESTUDIANTE'],
  docente: ['DOCENTE'],
  auditor: ['ADMINISTRADOR', 'AUDITOR'],
};

const DESTINO_POR_ROL = {
  ESTUDIANTE: '/seleccionGrado',
  DOCENTE: '/panelDocente',
  ADMINISTRADOR: '/panelAdmin',
  AUDITOR: '/auditoria',
};

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const rolSeleccionado = location.state?.rol || 'estudiante';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  // Paleta dinámica basada en la guía oficial de ADA
  const configRol = {
    estudiante: {
      titulo: 'Acceso Estudiante',
      badge: 'Aprende',
      colorBadge: 'bg-ada-purple-disabled text-ada-purple',
      colorBoton: 'bg-ada-purple hover:bg-ada-purple-hover active:bg-ada-purple-pressed focus:ring-ada-purple-light',
    },
   docente: {
      titulo: 'Acceso Docente',
      badge: 'Gestión',
      colorBadge: 'bg-ada-info-bg text-ada-info-text',
      colorBoton: 'bg-ada-purple hover:bg-ada-purple-hover active:bg-ada-purple-pressed focus:ring-ada-purple-light',
    },
    auditor: {
      titulo: 'Acceso Institucional',
      badge: 'Auditoría',
      colorBadge: 'bg-ada-bg-secondary text-ada-text-secondary',
      colorBoton: 'bg-ada-night hover:opacity-90',
    },
  }[rolSeleccionado] || {
    titulo: 'Iniciar Sesión',
    badge: 'ADA',
    colorBadge: 'bg-ada-purple-disabled text-ada-purple',
    colorBoton: 'bg-ada-purple hover:bg-ada-purple-hover',
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      const { data, error: authError } = await iniciarSesion({ email, password });
      if (authError) throw authError;

      const { data: perfil, error: perfilError } = await obtenerPerfilUsuario(data.user.id);
      if (perfilError || !perfil) throw new Error('No se pudo obtener el perfil del usuario.');

      if (perfil.activo === false) {
        await supabase.auth.signOut();
        setError('Tu cuenta está siendo revisada. Espera a que un administrador la active.');
        return;
      }

      const rolesPermitidos = ROLES_PERMITIDOS[rolSeleccionado] || [];
      if (!rolesPermitidos.includes(perfil.tipousuario)) {
        await supabase.auth.signOut();
        setError('Tus credenciales son correctas, pero esta no es tu puerta de acceso.');
        return;
      }

      const destino = DESTINO_POR_ROL[perfil.tipousuario];
      if (!destino) throw new Error('Rol de usuario desconocido.');
      navigate(destino);
    } catch (err) {
      setError(err.message || 'Error al iniciar sesión. Revisa tus credenciales.');
      await supabase.auth.signOut();
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-ada-bg flex flex-col font-body">

      {/* Header */}
      <header className="bg-white py-4 px-8 border-b border-ada-bg-secondary flex items-center justify-between">
        <img src={logoHorizontal} alt="ADA Logo" className="h-9 w-auto object-contain" />
        <button
          onClick={() => navigate('/seleccionAcceso')}
          className="text-xs font-display font-bold text-ada-text-secondary hover:text-ada-purple transition-colors"
        >
          ← Cambiar tipo de acceso
        </button>
      </header>

      {/* Contenido Principal */}
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl border border-ada-bg-secondary shadow-sm w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 overflow-hidden">
          
          {/* Columna Izquierda: Mascota ADA */}
          <div className="bg-gradient-to-br from-ada-purple-disabled to-ada-bg p-8 flex flex-col items-center justify-center text-center border-b md:border-b-0 md:border-r border-ada-bg-secondary">
            <img 
              src={adiSaludando} 
              alt="ADA Mascota" 
              className="w-48 md:w-60 h-auto object-contain mb-4 drop-shadow-md"
            />
            <h2 className="text-xl font-display font-bold text-ada-text mb-1">
              ¡Hola de nuevo!
            </h2>
            <p className="text-xs text-ada-text-secondary font-medium max-w-xs">
              Ingresa a tu cuenta para continuar con tu ruta interactiva de aprendizaje.
            </p>
          </div>

          {/* Columna Derecha: Formulario */}
          <div className="p-8 flex flex-col justify-center">
            
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-xl font-display font-bold text-ada-text">{configRol.titulo}</h1>
              <span className={`text-xs font-display font-bold px-3 py-1 rounded-full ${configRol.colorBadge}`}>
                {configRol.badge}
              </span>
            </div>

            {error && (
              <div className="bg-ada-error-bg text-ada-error-text text-xs font-bold p-3 rounded-xl mb-4 border border-ada-error/20">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-display font-bold text-ada-text-secondary mb-1 uppercase tracking-wider">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="w-full px-4 py-3 rounded-xl border border-ada-bg-secondary text-sm text-ada-text focus:outline-none focus:border-ada-purple focus:ring-1 focus:ring-ada-purple font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-display font-bold text-ada-text-secondary mb-1 uppercase tracking-wider">
                  Contraseña
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl border border-ada-bg-secondary text-sm text-ada-text focus:outline-none focus:border-ada-purple focus:ring-1 focus:ring-ada-purple font-medium"
                />
              </div>

              <button
                type="submit"
                disabled={cargando}
                className={`w-full text-white font-display font-bold py-3.5 rounded-xl transition-all text-sm shadow-md mt-2 focus:ring-2 ${configRol.colorBoton} disabled:bg-ada-purple-disabled disabled:text-ada-text-secondary`}
              >
                {cargando ? 'Iniciando sesión...' : 'Ingresar'}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-ada-bg-secondary text-center">
              <p className="text-xs text-ada-text-secondary font-medium">
                ¿Aún no tienes una cuenta?{' '}
                <Link to="/registro" className="text-ada-purple font-display font-bold hover:underline block mt-1 text-sm">
                  Crear cuenta nueva →
                </Link>
              </p>
            </div>

          </div>

        </div>
      </main>

    </div>
  );
}