import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import { supabase } from '../lib/supabaseClient';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const rolSeleccionado = location.state?.rol || 'estudiante';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  // Configuración de interfaz según el tipo de usuario
  const configRol = {
    estudiante: {
      titulo: 'Acceso Estudiante',
      badge: 'Aprende',
      colorBadge: 'bg-indigo-50 text-indigo-600',
      colorBoton: 'bg-indigo-600 hover:bg-indigo-700',
      destino: '/seleccionGrado'
    },
    docente: {
      titulo: 'Acceso Docente',
      badge: 'Gestión',
      colorBadge: 'bg-emerald-50 text-emerald-600',
      colorBoton: 'bg-slate-900 hover:bg-slate-800',
      destino: '/panelDocente' // 🟢 CORREGIDO: coincide con router.jsx
    },
    auditor: {
      titulo: 'Acceso Auditor / Administrador',
      badge: 'Institucional',
      colorBadge: 'bg-slate-100 text-slate-700',
      colorBoton: 'bg-slate-800 hover:bg-slate-900',
      destino: '/auditoria'
    }
  }[rolSeleccionado] || {
    titulo: 'Iniciar Sesión',
    badge: 'ADA',
    colorBadge: 'bg-indigo-50 text-indigo-600',
    colorBoton: 'bg-indigo-600 hover:bg-indigo-700',
    destino: '/seleccionGrado'
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;

      // Redirección directa al destino correspondiente
      navigate(configRol.destino);
    } catch (err) {
      setError(err.message || 'Error al iniciar sesión. Revisa tus credenciales.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      
      {/* Navbar Superior */}
      <header className="bg-white py-4 px-8 border-b border-slate-100 flex items-center justify-between">
        <img src={logoHorizontal} alt="ADA Logo" className="h-8 w-auto object-contain" />
        <button 
          onClick={() => navigate('/seleccionAcceso')} 
          className="text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
        >
          ← Cambiar tipo de acceso
        </button>
      </header>

      {/* Formulario Login */}
      <main className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm w-full max-w-md">
          
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-xl font-black text-slate-800">{configRol.titulo}</h1>
            <span className={`text-xs font-black px-3 py-1 rounded-full ${configRol.colorBadge}`}>
              {configRol.badge}
            </span>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 text-xs font-bold p-3 rounded-xl mb-4 border border-red-100">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-extrabold text-slate-600 mb-1 uppercase tracking-wider">
                Correo Electrónico
              </label>
              <input 
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500 font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-600 mb-1 uppercase tracking-wider">
                Contraseña
              </label>
              <input 
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500 font-medium"
              />
            </div>

            <button
              type="submit"
              disabled={cargando}
              className={`w-full text-white font-black py-3.5 rounded-xl transition-all text-sm shadow-md mt-2 ${configRol.colorBoton} disabled:opacity-50`}
            >
              {cargando ? 'Iniciando sesión...' : 'Ingresar'}
            </button>
          </form>

          {/* Opción para crear cuenta */}
          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500 font-semibold">
              ¿Aún no tienes una cuenta?{' '}
              <Link to="/registro" className="text-indigo-600 font-black hover:underline block mt-1 text-sm">
                Crear cuenta nueva →
              </Link>
            </p>
          </div>

        </div>
      </main>

    </div>
  );
}