import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';
// Importamos a ADA en SVG para que acompañe la lectura
import adiGuia from '../assets/adi_saludando.svg';
import {
  obtenerCompetenciasPorUnidad,
  obtenerContenidoPorCompetencia,
  obtenerMinijuegosPorCompetencia,
} from '../features/catalog/catalogoService';
import { normalizarIdJuego } from '../features/games/registroJuegos';
import { normalizarGrado } from '../utils/grados';

export default function ContenidoEducativo() {
  const navigate = useNavigate();
  const location = useLocation();
  const { grado: gradoParam } = useParams();
  const grado = normalizarGrado(gradoParam || location.state?.grado || localStorage.getItem('ada_grado')) || '4to';

  useEffect(() => {
    if (gradoParam !== grado) {
      navigate(`/contenido/${grado}`, { replace: true, state: location.state });
    }
  }, [gradoParam, grado, navigate, location.state]);

  const idUnidad = location.state?.idUnidad;
  const tituloUnidad = location.state?.tituloUnidad || 'Unidad Seleccionada';

  const [competencias, setCompetencias] = useState([]);
  const [competenciaSeleccionada, setCompetenciaSeleccionada] = useState(null);
  const [contenidos, setContenidos] = useState([]);
  const [minijuegos, setMinijuegos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!idUnidad) {
      setError('No se seleccionó ninguna unidad. Vuelve a la Ruta de Aprendizaje.');
      setCargando(false);
      return;
    }

    const cargarDatos = async () => {
      try {
        const comps = await obtenerCompetenciasPorUnidad(idUnidad);
        setCompetencias(comps);

        if (comps.length > 0) {
          // Asumimos por ahora un flujo lineal cargando la primera competencia
          const primeraComp = comps[0];
          setCompetenciaSeleccionada(primeraComp);

          const datosPorCompetencia = await Promise.all(comps.map(async (competencia) => Promise.all([
            obtenerContenidoPorCompetencia(competencia.idcompetencia),
            obtenerMinijuegosPorCompetencia(competencia.idcompetencia),
          ])));
          setContenidos(datosPorCompetencia.flatMap(([conts]) => conts));
          setMinijuegos(datosPorCompetencia.flatMap(([, juegos]) => juegos));
        }
      } catch (err) {
        setError(err.message || 'Error al cargar el contenido educativo.');
      } finally {
        setCargando(false);
      }
    };
    cargarDatos();
  }, [idUnidad]);

  const handleIrAlMinijuego = (minijuego) => {
    const juegoId = normalizarIdJuego(minijuego.rutajuego || minijuego.titulo);
    navigate(`/juegos/${grado}/${juegoId}`, {
      state: {
        idMinijuego: minijuego.idminijuego,
        tituloMinijuego: minijuego.titulo,
        tipomecanica: minijuego.tipomecanica,
        rutajuego: minijuego.rutajuego,
        idGrado: localStorage.getItem('ada_idgrado'),
      },
    });
  };

  return (
    <div className="min-h-screen bg-ada-bg font-body text-ada-text flex flex-col">
      <header className="bg-white border-b border-ada-bg-secondary px-6 py-4 flex justify-between items-center shadow-sm sticky top-0 z-50">
        <img src={logoHorizontal} alt="ADA Logo" className="h-8 w-auto object-contain" />
        <button
          onClick={() => navigate(-1)} // También puede ser navigate('/rutaAprendizaje')
          className="text-sm font-display font-bold text-ada-text-secondary hover:text-ada-purple transition-colors"
        >
          ← Volver a la ruta
        </button>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto p-6 flex flex-col justify-between">
        <div>
          {cargando && (
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 border-4 border-ada-purple border-t-transparent rounded-full animate-spin"></div>
              <p className="text-ada-text-secondary font-display font-medium">Cargando contenido...</p>
            </div>
          )}

          {error && (
            <div className="bg-ada-error-bg text-ada-error-text px-6 py-4 rounded-xl font-bold border border-ada-error/20 inline-block mb-4">
              {error}
            </div>
          )}

          {!cargando && !error && competenciaSeleccionada && (
            <>
              <div className="mb-8">
                <span className="text-xs font-display font-bold text-ada-purple uppercase tracking-widest bg-ada-purple-disabled px-3 py-1 rounded-full">
                  {tituloUnidad}
                </span>
                <h2 className="text-3xl font-display font-bold text-ada-text mt-4 leading-tight">
                  {competenciaSeleccionada.descripcion}
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Contenido Principal (Lectura) */}
                <div className="lg:col-span-2 bg-white rounded-3xl p-8 border border-ada-bg-secondary shadow-sm">

                  {/* Espacio para la ilustración del tema con Adi como comodín */}
                  <div className="bg-[#F3F0FF] rounded-2xl h-64 flex flex-col items-center justify-center border-2 border-dashed border-[#5B46E0]/30 mb-8 overflow-hidden relative p-4">
                    <img 
                      src={adiGuia} 
                      alt="Ilustración de la lección" 
                      className="h-48 w-auto object-contain drop-shadow-md hover:scale-105 transition-transform duration-300" 
                    />
                  </div>

                  <h3 className="text-xl font-display font-bold text-ada-text mb-4">
                    {contenidos.length > 0 ? contenidos[0].titulo : 'Introducción'}
                  </h3>
                  <p className="text-base text-ada-text leading-relaxed whitespace-pre-line">
                    {contenidos.length > 0
                      ? contenidos[0].contenido
                      : 'El contenido para esta competencia aún no está disponible.'}
                  </p>
                </div>

                {/* Adi Te Acompaña (Sidebar de ayuda) */}
                <div className="bg-ada-info-bg rounded-3xl p-6 border border-ada-info/20 shadow-sm flex flex-col justify-between relative overflow-hidden h-fit">

                  {/* Decoración de fondo */}
                  <div className="absolute -top-10 -right-10 w-32 h-32 bg-ada-info opacity-10 rounded-full blur-2xl"></div>

                  <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-sm border border-ada-info/10 p-1">
                        <img src={adiGuia} alt="Adi" className="w-full h-full object-contain" />
                      </div>
                      <h3 className="text-lg font-display font-bold text-ada-info-text leading-tight">
                        Adi te acompaña
                      </h3>
                    </div>

                    <blockquote className="text-ada-info-text font-medium text-sm mb-6 bg-white/60 p-5 rounded-2xl border border-white">
                      «Lee la situación y piensa: ¿qué harías tú?»
                    </blockquote>

                    <p className="text-xs font-bold text-ada-info-text/80 mb-6 uppercase tracking-wider">
                      Cuando estés lista, elige una actividad para practicar.
                    </p>
                  </div>

                  <div className="relative z-10 space-y-3">
                    {minijuegos.length === 0 && (
                      <p className="text-xs text-ada-info-text/70 font-bold text-center">
                        Todavía no hay minijuegos para esta competencia.
                      </p>
                    )}
                    {minijuegos.map((minijuego) => (
                      <button
                        key={minijuego.idminijuego}
                        onClick={() => handleIrAlMinijuego(minijuego)}
                        className="w-full py-3.5 bg-ada-purple hover:bg-ada-purple-hover active:bg-ada-purple-pressed text-white font-display font-bold text-sm rounded-xl shadow-md focus:ring-2 focus:ring-ada-purple-light transition-all"
                      >
                        🎮 {minijuego.titulo}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {!cargando && !error && competencias.length === 0 && (
            <div className="bg-ada-bg-secondary p-6 rounded-2xl text-center">
              <p className="text-ada-text-secondary font-display font-medium">Esta unidad aún no tiene competencias registradas.</p>
            </div>
          )}
        </div>

        {!cargando && !error && competenciaSeleccionada && (
          <div className="mt-12 pt-6 border-t border-ada-bg-secondary flex justify-center">
            <div className="text-xs font-display font-bold text-ada-text-secondary tracking-widest uppercase">
              Competencia {competenciaSeleccionada.orden}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}