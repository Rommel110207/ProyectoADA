import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import adiSaludando from '../assets/adi_saludando.svg';
import { supabase } from '../lib/supabaseClient';
import { obtenerPerfilUsuario } from '../features/auth/authService';
import { obtenerUnidadesPorGrado, obtenerMinijuegosPorUnidad } from '../features/catalog/catalogoService';
import { obtenerProgresoEstudiante } from '../features/progress/progressService';
import { normalizarGrado } from '../utils/grados';

export default function RutaAprendizaje() {
  const navigate = useNavigate();
  const location = useLocation();
  const { grado: gradoParam } = useParams();
  const grado = normalizarGrado(gradoParam) || normalizarGrado(localStorage.getItem('ada_grado')) || '4to';

  // Fallback: si no hay estado de navegación, busca en localStorage (recarga directa de la página)
  const nombreGradoBanner = {
    '4to': 'CUARTO GRADO',
    '5to': 'QUINTO GRADO',
    '6to': 'SEXTO GRADO',
  }[grado];

  useEffect(() => {
    if (gradoParam && gradoParam !== grado) {
      navigate(`/ruta-aprendizaje/${grado}`, { replace: true, state: location.state });
    }
  }, [gradoParam, grado, navigate, location.state]);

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
    const cargarUnidadesConProgreso = async () => {
      try {
        const listaUnidades = await obtenerUnidadesPorGrado(grado);

        const [minijuegosPorUnidad, progreso] = await Promise.all([
          Promise.all(listaUnidades.map((u) => obtenerMinijuegosPorUnidad(u.idunidad))),
          obtenerProgresoEstudiante(),
        ]);

        const idsCompletados = new Set(
          progreso.filter((p) => p.fechacompletado).map((p) => p.idminijuego)
        );

        // Primera pasada: cuántos minijuegos tiene cada unidad y cuántos ya se completaron
        const conProgreso = listaUnidades.map((u, i) => {
          const minijuegosDeLaUnidad = minijuegosPorUnidad[i];
          const totalMinijuegos = minijuegosDeLaUnidad.length;
          const completados = minijuegosDeLaUnidad.filter((m) => idsCompletados.has(m.idminijuego)).length;
          return {
            ...u,
            totalMinijuegos,
            completados,
            // Si la unidad todavía no tiene minijuegos publicados, no la contamos como "completa"
            completada: totalMinijuegos > 0 && completados === totalMinijuegos,
          };
        });

        // Segunda pasada: una unidad está bloqueada si la anterior (por orden) no está completa
        const conBloqueo = conProgreso.map((u, i) => ({
          ...u,
          bloqueada: i > 0 && !conProgreso[i - 1].completada,
        }));

        setUnidades(conBloqueo);
      } catch (err) {
        setError(err.message || 'No se pudieron cargar las unidades.');
      } finally {
        setCargando(false);
      }
    };

    cargarUnidadesConProgreso();
  }, [grado]);

  const handleEntrarUnidad = (unidad) => {
    if (unidad.bloqueada) return;
    navigate(`/contenido/${grado}/${unidad.idunidad}`, {
      state: { tituloUnidad: unidad.titulo, grado },
    });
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
              RUTA DE APRENDIZAJE - {nombreGradoBanner}
            </span>
            <h1 className="text-3xl font-display font-black mt-2 mb-2 text-white">
              ¡Hola de nuevo, {usuario}! 👋
            </h1>
            <p className="text-ada-bg-secondary text-sm font-medium">
              Completa todos los minijuegos de una unidad para desbloquear la siguiente.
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
                className={`p-6 rounded-2xl border transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm group ${
                  unidad.bloqueada
                    ? 'bg-ada-bg-secondary border-ada-bg-secondary opacity-60'
                    : unidad.completada
                    ? 'bg-ada-success-bg border-ada-success/30'
                    : 'bg-white border-ada-bg-secondary hover:border-ada-purple hover:shadow-md'
                }`}
              >
                <div>
                  <div className="flex items-center gap-3 mb-1 flex-wrap">
                    <h3 className="font-display font-bold text-ada-text text-lg group-hover:text-ada-purple transition-colors">
                      Unidad {unidad.orden} · {unidad.titulo}
                    </h3>
                    {unidad.completada && (
                      <span className="bg-ada-success-bg text-ada-success-text text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border border-ada-success/20">
                        Completada
                      </span>
                    )}
                    {unidad.bloqueada && (
                      <span className="bg-ada-bg-secondary text-ada-text-secondary text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                        🔒 Bloqueada
                      </span>
                    )}
                    {!unidad.bloqueada && !unidad.completada && unidad.completados > 0 && (
                      <span className="bg-ada-purple-disabled text-ada-purple text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                        En progreso
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-bold text-ada-text-secondary">
                    {unidad.totalMinijuegos > 0
                      ? `${unidad.completados} / ${unidad.totalMinijuegos} minijuegos completados`
                      : 'Sin minijuegos publicados todavía'}
                  </span>
                  {unidad.bloqueada && (
                    <p className="text-xs text-ada-text-secondary mt-1">Completa la unidad anterior para desbloquear esta.</p>
                  )}
                </div>

                <button
                  onClick={() => handleEntrarUnidad(unidad)}
                  disabled={unidad.bloqueada}
                  className={`px-6 py-3 rounded-xl font-display font-bold text-sm transition-all whitespace-nowrap ${
                    unidad.bloqueada
                      ? 'bg-ada-bg-secondary text-ada-text-secondary cursor-not-allowed'
                      : 'bg-ada-purple hover:bg-ada-purple-hover active:bg-ada-purple-pressed focus:ring-2 focus:ring-ada-purple-light text-white shadow-sm'
                  }`}
                >
                  {unidad.bloqueada ? 'Bloqueada' : 'Entrar a la unidad'}
                </button>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
