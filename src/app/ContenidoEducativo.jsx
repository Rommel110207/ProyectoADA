import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  obtenerCompetenciasPorUnidad,
  obtenerContenidoPorCompetencia,
  obtenerMinijuegosPorCompetencia,
} from '../features/catalog/catalogoService';

export default function ContenidoEducativo() {
  const navigate = useNavigate();
  const location = useLocation();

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

          const [conts, juegos] = await Promise.all([
            obtenerContenidoPorCompetencia(primeraComp.idcompetencia),
            obtenerMinijuegosPorCompetencia(primeraComp.idcompetencia),
          ]);
          setContenidos(conts);
          setMinijuegos(juegos);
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
    navigate('/minijuego', {
      state: {
        idMinijuego: minijuego.idminijuego,
        tituloMinijuego: minijuego.titulo,
        tipomecanica: minijuego.tipomecanica,
      },
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm">
        <h1 className="text-xl font-black text-indigo-700 tracking-tight">ADA</h1>
        <button onClick={() => navigate('/ruta')} className="text-sm font-bold text-slate-600 hover:text-indigo-600">
          ← Volver a la ruta
        </button>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto p-6 flex flex-col justify-between">
        <div>
          {cargando && <p className="text-slate-500 font-medium">Cargando contenido...</p>}
          {error && <p className="text-rose-600 font-bold">{error}</p>}

          {!cargando && !error && competenciaSeleccionada && (
            <>
              <span className="text-xs font-black text-indigo-600 uppercase tracking-wide">
                {tituloUnidad}
              </span>
              <h2 className="text-3xl font-black text-slate-900 mt-1 mb-6">
                {competenciaSeleccionada.descripcion}
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Contenido Principal */}
                <div className="lg:col-span-2 bg-white rounded-3xl p-6 border-2 border-indigo-100 shadow-md">
                  <div className="bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl h-56 flex flex-col items-center justify-center border border-indigo-200 mb-6">
                    <span className="text-6xl">🦔👧🏻</span>
                    <p className="text-xs font-bold text-indigo-700 mt-2">
                      {contenidos.length > 0 ? contenidos[0].titulo : 'Ilustración del tema'}
                    </p>
                  </div>
                  <p className="text-lg font-bold text-slate-800 leading-relaxed whitespace-pre-line">
                    {contenidos.length > 0
                      ? contenidos[0].contenido
                      : 'El contenido para esta competencia aún no está disponible.'}
                  </p>
                </div>

                {/* Adi Te Acompaña */}
                <div className="bg-amber-50 rounded-3xl p-6 border-2 border-amber-200 shadow-md flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-xl bg-amber-400 flex items-center justify-center text-xl shadow">
                        🦔
                      </div>
                      <h3 className="text-lg font-black text-amber-950">Adi te acompaña</h3>
                    </div>
                    <blockquote className="italic text-amber-900 font-medium text-sm mb-4 bg-white/80 p-4 rounded-2xl border border-amber-200">
                      «Lee la situación y piensa: ¿qué harías tú?»
                    </blockquote>
                    <p className="text-xs font-bold text-amber-800">
                      Cuando estés lista, elige una actividad para practicar.
                    </p>
                  </div>

                  <div className="mt-6 space-y-3">
                    {minijuegos.length === 0 && (
                      <p className="text-xs text-amber-700 font-bold text-center">
                        Todavía no hay minijuegos para esta competencia.
                      </p>
                    )}
                    {minijuegos.map((minijuego) => (
                      <button
                        key={minijuego.idminijuego}
                        onClick={() => handleIrAlMinijuego(minijuego)}
                        className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm rounded-2xl shadow-md border-b-4 border-indigo-800 transition-active active:scale-95"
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
            <p className="text-slate-500 font-medium">Esta unidad aún no tiene competencias registradas.</p>
          )}
        </div>

        {!cargando && !error && competenciaSeleccionada && (
          <div className="mt-8 text-xs font-bold text-slate-400">
            Competencia {competenciaSeleccionada.orden}
          </div>
        )}
      </main>
    </div>
  );
}