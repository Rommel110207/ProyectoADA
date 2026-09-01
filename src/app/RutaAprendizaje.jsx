import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import adiSaludando from '../assets/adi_saludando.svg'; 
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
    navigate('/contenido', { state: { idUnidad: unidad.idunidad, tituloUnidad: unidad.titulo } });
  };

  return (
    <div className="min-h-screen bg-ada-bg p-6 flex flex-col items-center font-body">
      <div className="w-full max-w-5xl bg-white rounded-3xl p-8 shadow-sm border border-ada-bg-secondary">

        {/* Encabezado Principal con Logo Oficial */}
        <header className="flex flex-col sm:flex-row justify-between items-center pb-6 border-b border-ada-bg-secondary mb-8 gap-4">
          <img src={logoHorizontal} alt="ADA Logo" className="h-9 w-auto object-contain" />
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/perfil')}
              className="text-ada-text-secondary hover:text-ada-purple font-display font-bold text-sm transition-colors"
            >
              Mi Perfil ({usuario})
            </button>
            <button
              onClick={() => navigate('/seleccionGrado')}
              className="bg-ada-purple-disabled hover:bg-ada-purple/20 text-ada-purple font-display font-bold text-xs px-4 py-2 rounded-xl transition-all"
            >
              Cambiar Grado
            </button>
          </div>
        </header>

        {/* Banner de Bienvenida */}
        <div className="bg-ada-night text-white rounded-3xl p-8 mb-8 flex flex-col-reverse md:flex-row justify-between items-center gap-6 relative overflow-hidden">
          
          {/* Brillo de fondo para darle profundidad */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-ada-purple rounded-full blur-[80px] opacity-40 -z-0"></div>

          <div className="z-10 text-center md:text-left">
            <span className="text-xs font-display font-bold uppercase tracking-widest text-ada-yellow">
              RUTA DE APRENDIZAJE · {grado.toUpperCase()}
            </span>
            <h1 className="text-3xl font-display font-black mt-2 mb-2 text-white">
              ¡Hola de nuevo, {usuario}! 👋
            </h1>
            <p className="text-ada-bg-secondary text-sm font-medium">
              Continúa con tus lecciones para ganar más insignias.
            </p>
          </div>

          <div className="z-10">
            <img 
              src={adiSaludando} 
              alt="Mascota ADA" 
              className="w-24 md:w-32 h-auto object-contain drop-shadow-lg"
            />
          </div>
        </div>

        {/* Lista de Unidades */}
        <h2 className="text-2xl font-display font-bold text-ada-text mb-6">Unidades de Estudio</h2>

        {cargando && (
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 border-4 border-ada-purple border-t-transparent rounded-full animate-spin"></div>
            <p className="text-ada-text-secondary font-display font-medium">Cargando unidades...</p>
          </div>
        )}

        {error && (
          <div className="bg-ada-error-bg text-ada-error-text px-6 py-4 rounded-xl font-bold border border-ada-error/20 inline-block mb-4">
            {error}
          </div>
        )}

        {!cargando && !error && unidades.length === 0 && (
          <div className="bg-ada-bg-secondary p-6 rounded-2xl text-center">
            <p className="text-ada-text-secondary font-display font-medium">Este grado todavía no tiene unidades publicadas.</p>
          </div>
        )}

        {!cargando && !error && unidades.length > 0 && (
          <div className="space-y-4">
            {unidades.map((unidad) => (
              <div
                key={unidad.idunidad}
                className="p-6 rounded-2xl border border-ada-bg-secondary bg-white hover:border-ada-purple transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm group hover:shadow-md"
              >
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-display font-bold text-ada-text text-lg group-hover:text-ada-purple transition-colors">
                      Unidad {unidad.orden} · {unidad.titulo}
                    </h3>
                  </div>
                </div>

                <button
                  onClick={() => handleEntrarUnidad(unidad)}
                  className="px-6 py-3 rounded-xl font-display font-bold text-sm transition-all whitespace-nowrap bg-ada-purple hover:bg-ada-purple-hover active:bg-ada-purple-pressed focus:ring-2 focus:ring-ada-purple-light text-white shadow-sm"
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