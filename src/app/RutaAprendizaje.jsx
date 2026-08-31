import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import { supabase } from '../lib/supabaseClient';
import { obtenerPerfilUsuario } from '../features/auth/authService';
import { obtenerUnidadesPorGrado } from '../features/catalog/catalogoService';

export default function RutaAprendizaje() {
  const navigate = useNavigate();
  const location = useLocation();

  // Fallback: si no hay estado de navegación, busca en localStorage (recarga directa de la página)
  const idGrado = location.state?.idGrado || localStorage.getItem('ada_idgrado');
  const [grado, setGrado] = useState(() => {
    return location.state?.nombreGrado || localStorage.getItem('ada_grado') || '4.º Grado';
  });

  const [usuario, setUsuario] = useState('Estudiante');
  const [unidades, setUnidades] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function obtenerNombre() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: perfil } = await obtenerPerfilUsuario(user.id);
          const nombreReal = perfil?.nombre || user.user_metadata?.nombre || user.email?.split('@')[0];
          if (nombreReal) setUsuario(nombreReal);
        }
      } catch (e) {
        console.error("Error obteniendo usuario:", e);
      }
    }
    obtenerNombre();
  }, []);

  useEffect(() => {
    if (!idGrado) {
      setError('No se seleccionó ningún grado. Vuelve a elegir uno.');
      setCargando(false);
      return;
    }

    const cargarUnidades = async () => {
      try {
        const data = await obtenerUnidadesPorGrado(idGrado);
        setUnidades(data);
      } catch (err) {
        setError(err.message || 'No se pudieron cargar las unidades.');
      } finally {
        setCargando(false);
      }
    };

    cargarUnidades();
  }, [idGrado]);

  const handleEntrarUnidad = (unidad) => {
    navigate('/miniJuego', { state: { idUnidad: unidad.idunidad, tituloUnidad: unidad.titulo } });
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 flex flex-col items-center font-sans">
      <div className="w-full max-w-5xl bg-white rounded-3xl p-8 shadow-sm border border-slate-100">

        {/* Encabezado Principal con Logo Oficial */}
        <header className="flex justify-between items-center pb-6 border-b border-slate-100 mb-8">
          <img src={logoHorizontal} alt="ADA Logo" className="h-9 w-auto object-contain" />
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/perfil')}
              className="text-slate-600 hover:text-indigo-600 font-bold text-sm transition-colors"
            >
              Mi Perfil ({usuario})
            </button>
            <button
              onClick={() => navigate('/seleccionGrado')}
              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs px-3 py-2 rounded-xl transition-all"
            >
              Cambiar Grado
            </button>
          </div>
        </header>

        {/* Banner de Bienvenida */}
        <div className="bg-indigo-900 text-white rounded-2xl p-8 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
              RUTA DE APRENDIZAJE · {grado.toUpperCase()}
            </span>
            <h1 className="text-3xl font-black mt-1">¡Hola de nuevo, {usuario}! 👋</h1>
            <p className="text-indigo-200 text-sm mt-1">Continúa con tus lecciones para ganar más insignias.</p>
          </div>
        </div>

        {/* Lista de Unidades */}
        <h2 className="text-xl font-bold text-slate-800 mb-4">Unidades de Estudio</h2>

        {cargando && (
          <p className="text-slate-500 font-medium">Cargando unidades...</p>
        )}

        {error && (
          <p className="text-rose-600 font-bold">{error}</p>
        )}

        {!cargando && !error && unidades.length === 0 && (
          <p className="text-slate-500 font-medium">Este grado todavía no tiene unidades publicadas.</p>
        )}

        {!cargando && !error && unidades.length > 0 && (
          <div className="space-y-4">
            {unidades.map((unidad) => (
              <div
                key={unidad.idunidad}
                className="p-6 rounded-2xl border transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-indigo-50/50 border-indigo-200 shadow-sm"
              >
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-extrabold text-slate-800 text-lg">Unidad {unidad.orden} · {unidad.titulo}</h3>
                  </div>
                </div>

                <button
                  onClick={() => handleEntrarUnidad(unidad)}
                  className="px-5 py-2.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
                >
                  Entrar a la unidad
                </button>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
