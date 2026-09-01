import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import {
  obtenerReactivosPorMinijuego,
  obtenerOpcionesReactivo,
  responderReactivo,
  registrarResultadoMinijuego,
} from '../features/games/gameService';

export default function MiniJuego() {
  const navigate = useNavigate();
  const location = useLocation();

  const idMinijuego = location.state?.idMinijuego;
  const gradoActual = localStorage.getItem('ada_grado') || 'Grado';

  const [reactivos, setReactivos] = useState([]);
  const [indicePregunta, setIndicePregunta] = useState(0);
  const [opcionesActuales, setOpcionesActuales] = useState([]);
  const [opcionSeleccionada, setOpcionSeleccionada] = useState(null);

  // Estados de retroalimentación de la BD
  const [validado, setValidado] = useState(false);
  const [esCorrecta, setEsCorrecta] = useState(false);
  const [retroalimentacion, setRetroalimentacion] = useState('');
  
  const [puntos, setPuntos] = useState(0);
  const [insigniaObtenida, setInsigniaObtenida] = useState(null);
  const [completado, setCompletado] = useState(false);
  
  const [cargando, setCargando] = useState(true);
  const [procesandoRespuesta, setProcesandoRespuesta] = useState(false);
  const [error, setError] = useState('');

  // 1. Cargar las preguntas (reactivos) del minijuego
  useEffect(() => {
    if (!idMinijuego) {
      setError('No se identificó el minijuego. Vuelve a la Ruta de Aprendizaje.');
      setCargando(false);
      return;
    }

    const cargarReactivos = async () => {
      try {
        const data = await obtenerReactivosPorMinijuego(idMinijuego);
        setReactivos(data);
      } catch (err) {
        setError(err.message || 'Error al cargar el minijuego.');
      } finally {
        setCargando(false);
      }
    };
    cargarReactivos();
  }, [idMinijuego]);

  // 2. Cargar las opciones cuando cambia la pregunta actual
  useEffect(() => {
    const cargarOpciones = async () => {
      if (reactivos.length === 0 || indicePregunta >= reactivos.length) return;
      
      const reactivoActual = reactivos[indicePregunta];
      try {
        const opciones = await obtenerOpcionesReactivo(reactivoActual.idreactivo);
        setOpcionesActuales(opciones);
      } catch (err) {
        setError(err.message || 'Error al cargar las opciones.');
      }
    };
    cargarOpciones();
  }, [indicePregunta, reactivos]);

  const preguntaActual = reactivos[indicePregunta];

  const handleSeleccionar = (opcion) => {
    if (validado || procesandoRespuesta) return;
    setOpcionSeleccionada(opcion);
  };

  const handleValidarRespuesta = async () => {
    if (!opcionSeleccionada) return;
    setProcesandoRespuesta(true);

    try {
      const resultado = await responderReactivo(preguntaActual.idreactivo, opcionSeleccionada.idopcion);
      
      setValidado(true);
      setEsCorrecta(resultado.es_correcta);
      setRetroalimentacion(resultado.mensaje);
      
      if (resultado.es_correcta) {
        setPuntos((prev) => prev + resultado.puntaje_obtenido);
      }
    } catch (err) {
      setError(err.message || 'Error al validar la respuesta.');
    } finally {
      setProcesandoRespuesta(false);
    }
  };

  const handleSiguiente = async () => {
    if (indicePregunta + 1 < reactivos.length) {
      setIndicePregunta((prev) => prev + 1);
      setOpcionSeleccionada(null);
      setValidado(false);
      setEsCorrecta(false);
      setRetroalimentacion('');
    } else {
      // Finalizó el minijuego, registramos el progreso real
      setCargando(true);
      try {
        const resultadoFinal = await registrarResultadoMinijuego(idMinijuego, puntos, true);
        if (resultadoFinal && resultadoFinal.insignia_otorgada) {
          setInsigniaObtenida(resultadoFinal.nombre_insignia);
        }
        setCompletado(true);
      } catch (err) {
        setError(err.message || 'Error al guardar el progreso final.');
      } finally {
        setCargando(false);
      }
    }
  };

  if (cargando && reactivos.length === 0 && !completado) {
    return <div className="min-h-screen bg-slate-50 p-6 flex justify-center items-center font-sans">Cargando minijuego...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 flex flex-col items-center font-sans">
      <div className="w-full max-w-4xl bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
        
        {/* Encabezado */}
        <header className="flex justify-between items-center pb-6 border-b border-slate-100 mb-8">
          <img src={logoHorizontal} alt="ADA Logo" className="h-9 w-auto object-contain" />
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold bg-amber-100 text-amber-800 px-3 py-1 rounded-full">
              Puntos: {puntos} pts
            </span>
            <span className="text-xs font-bold bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full uppercase">
              {gradoActual}
            </span>
          </div>
        </header>

        {error && <div className="bg-rose-100 text-rose-900 p-4 rounded-xl font-bold mb-6">{error}</div>}

        {!completado ? (
          preguntaActual && (
            <div>
              <div className="mb-6">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Pregunta {indicePregunta + 1} de {reactivos.length}
                </span>
                <h2 className="text-2xl font-black text-slate-800 mt-2">
                  {preguntaActual.pregunta || preguntaActual.texto || preguntaActual.enunciado || preguntaActual.textopregunta || 'Texto de la pregunta'}
                </h2>
              </div>

              {/* Opciones de respuesta */}
              <div className="space-y-4 mb-8">
                {opcionesActuales.map((opcion) => {
                  let estiloBoton = "bg-slate-50 border-slate-200 text-slate-700 hover:border-indigo-400";
                  
                  const isSelected = opcionSeleccionada?.idopcion === opcion.idopcion;

                  if (isSelected) {
                    estiloBoton = "bg-indigo-50 border-indigo-500 text-indigo-900 font-bold";
                  }

                  if (validado) {
                    // Solo pintamos de colores la seleccionada, pues el servidor NO nos dice cuál era la correcta si fallamos
                    if (isSelected && esCorrecta) {
                      estiloBoton = "bg-emerald-100 border-emerald-500 text-emerald-900 font-bold";
                    } else if (isSelected && !esCorrecta) {
                      estiloBoton = "bg-rose-100 border-rose-500 text-rose-900 font-bold";
                    }
                  }

                  return (
                    <button
                      key={opcion.idopcion}
                      onClick={() => handleSeleccionar(opcion)}
                      className={`w-full text-left p-5 rounded-2xl border-2 transition-all flex justify-between items-center ${estiloBoton}`}
                    >
                      <span>{opcion.texto}</span>
                      {validado && isSelected && esCorrecta && <span>✅</span>}
                      {validado && isSelected && !esCorrecta && <span>❌</span>}
                    </button>
                  );
                })}
              </div>

              {/* Mensaje de retroalimentación de "Adi" */}
              {validado && (
                <div className={`p-4 rounded-xl border mb-6 text-sm font-medium ${esCorrecta ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'}`}>
                  <span className="mr-2">🦔</span> {retroalimentacion}
                </div>
              )}

              {/* Botones de acción */}
              <div className="flex justify-end gap-4">
                {!validado ? (
                  <button
                    onClick={handleValidarRespuesta}
                    disabled={!opcionSeleccionada || procesandoRespuesta}
                    className={`px-6 py-3 rounded-xl font-black text-sm transition-all ${
                      opcionSeleccionada && !procesandoRespuesta
                        ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {procesandoRespuesta ? 'Validando...' : 'Comprobar respuesta'}
                  </button>
                ) : (
                  <button
                    onClick={handleSiguiente}
                    className="bg-amber-400 hover:bg-amber-300 text-indigo-950 font-black px-6 py-3 rounded-xl transition-all shadow-md"
                  >
                    {indicePregunta + 1 < reactivos.length
                      ? 'Siguiente pregunta →'
                      : 'Finalizar actividad →'}
                  </button>
                )}
              </div>
            </div>
          )
        ) : (
          /* Pantalla de Actividad Completada */
          <div className="text-center py-10">
            <span className="text-6xl mb-4 block">🎉</span>
            <h2 className="text-3xl font-black text-slate-800 mb-2">¡Excelente Trabajo!</h2>
            <p className="text-slate-500 mb-6">El resultado ha sido guardado en tu perfil.</p>
            
            <div className="inline-flex gap-6 bg-slate-50 p-6 rounded-2xl border border-slate-200/60 mb-8">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase">Puntos obtenidos</span>
                <p className="text-2xl font-black text-amber-600">+{puntos} pts</p>
              </div>
              
              {insigniaObtenida && (
                <>
                  <div className="border-r border-slate-200"></div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase">Insignia ganada</span>
                    <p className="text-2xl font-black text-purple-600">🥇 {insigniaObtenida}</p>
                  </div>
                </>
              )}
            </div>

            <div>
              <button
                onClick={() => navigate('/perfil')}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-8 py-3 rounded-xl transition-all shadow-md"
              >
                Ver mis estadísticas en mi Perfil →
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}