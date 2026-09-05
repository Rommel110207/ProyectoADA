import React, { useState, useEffect } from 'react';
import { obtenerOpcionesReactivo, responderReactivo, registrarResultadoMinijuego } from '../../gameService';

export default function TriviaJuego({ idMinijuego, reactivosBD, onFinalizar }) {
  const [preguntaActual, setPreguntaActual] = useState(0);
  const [opcionSeleccionada, setOpcionSeleccionada] = useState(null);
  const [estaRespondido, setEstaRespondido] = useState(false);
  const [puntos, setPuntos] = useState(0);
  const [juegoTerminado, setJuegoTerminado] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [opcionesActuales, setOpcionesActuales] = useState([]);
  const [esCorrectaDelServer, setEsCorrectaDelServer] = useState(false);
  const [mensajeAdi, setMensajeAdi] = useState('');

  const pregunta = reactivosBD ? reactivosBD[preguntaActual] : null;
  const totalPreguntas = reactivosBD ? reactivosBD.length : 0;

  useEffect(() => {
    const cargarOpciones = async () => {
      try {
        const opciones = await obtenerOpcionesReactivo(pregunta.idreactivo);
        setOpcionesActuales(opciones);
      } catch (error) {
        console.error("Error al cargar opciones", error);
      }
    };
    if (pregunta) {
      cargarOpciones();
    }
  }, [pregunta]);

  if (!reactivosBD || reactivosBD.length === 0) {
    return <div className="p-4 bg-amber-50 rounded-xl text-amber-800">Cargando reactivos del servidor...</div>;
  }

  const manejarSeleccion = (opcion) => {
    if (!estaRespondido && !procesando) {
      setOpcionSeleccionada(opcion);
    }
  };

  const comprobarRespuesta = async () => {
    if (!opcionSeleccionada || procesando) return;
    
    setProcesando(true);
    
    try {
      const resultado = await responderReactivo(pregunta.idreactivo, opcionSeleccionada.idopcion);
      setEstaRespondido(true);
      setEsCorrectaDelServer(resultado.es_correcta);
      setMensajeAdi(resultado.mensaje);
      
      if (resultado.es_correcta) {
        setPuntos((prev) => prev + resultado.puntaje_obtenido);
      }
    } catch (error) {
      console.error("Error validando la respuesta", error);
    } finally {
      setProcesando(false);
    }
  };

  const siguientePregunta = () => {
    if (preguntaActual < totalPreguntas - 1) {
      setPreguntaActual(preguntaActual + 1);
      setOpcionSeleccionada(null);
      setEstaRespondido(false);
      setEsCorrectaDelServer(false);
      setMensajeAdi('');
      setOpcionesActuales([]); // Limpiar para que no titilen las de la anterior
    } else {
      finalizarJuego();
    }
  };

  const finalizarJuego = async () => {
    try {
      const res = await registrarResultadoMinijuego(idMinijuego, puntos);
      setJuegoTerminado(true);
      if (onFinalizar) {
        onFinalizar({
          puntos,
          completado: res?.completado,
          insignia: res?.insignia_otorgada ? (res?.nombre_insignia || null) : null,
          primeraVez: res?.primera_vez ?? true,
          yaRegistrado: true,
        });
      }
    } catch (error) {
      console.error("Error guardando final", error);
      setJuegoTerminado(true);
      if (onFinalizar) onFinalizar({ puntos, completado: false });
    }
  };

  if (!reactivosBD || reactivosBD.length === 0) {
    return <div className="p-4 bg-amber-50 rounded-xl text-amber-800">Cargando reactivos del servidor...</div>;
  }

  if (juegoTerminado) return null; // El padre mostrará el resumen

  return (
    <div className="w-full max-w-2xl mx-auto bg-slate-50 p-6 rounded-3xl shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-black text-indigo-600">Trivia</h2>
        <div className="bg-white px-4 py-2 rounded-2xl font-bold text-indigo-600 shadow-sm">
          ⭐ {puntos} pts
        </div>
      </div>

      <div className="mb-6">
        <div className="flex justify-between text-sm font-bold text-slate-500 mb-2">
          <span>Pregunta {preguntaActual + 1} de {totalPreguntas}</span>
          <span>{Math.round(((preguntaActual + 1) / totalPreguntas) * 100)}%</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-3">
          <div 
            className="bg-indigo-500 h-3 rounded-full transition-all duration-500" 
            style={{ width: `${((preguntaActual + 1) / totalPreguntas) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm mb-6">
        <h3 className="text-xl font-bold text-slate-800 mb-6">
          {pregunta.textopregunta || pregunta.enunciado || pregunta.pregunta}
        </h3>
        
        <div className="space-y-4">
          {opcionesActuales.map((opcion) => {
            let botonClases = "w-full text-left p-4 rounded-2xl border-2 font-bold transition-all ";
            const esLaSeleccionada = opcionSeleccionada?.idopcion === opcion.idopcion;
            
            if (!estaRespondido) {
              if (esLaSeleccionada) {
                botonClases += "border-indigo-500 bg-indigo-50 text-indigo-700";
              } else {
                botonClases += "border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/50 text-slate-700";
              }
            } else {
              if (esLaSeleccionada && esCorrectaDelServer) {
                botonClases += "border-emerald-500 bg-emerald-50 text-emerald-800";
              } else if (esLaSeleccionada && !esCorrectaDelServer) {
                botonClases += "border-rose-500 bg-rose-50 text-rose-800";
              } else {
                botonClases += "border-slate-200 bg-slate-50 text-slate-400 opacity-75";
              }
            }

            return (
              <button
                key={opcion.idopcion}
                onClick={() => manejarSeleccion(opcion)}
                disabled={estaRespondido || procesando}
                className={botonClases}
              >
                <div className="flex justify-between items-center">
                  <span>{opcion.texto}</span>
                  {estaRespondido && esLaSeleccionada && esCorrectaDelServer && <span className="text-xl">✅</span>}
                  {estaRespondido && esLaSeleccionada && !esCorrectaDelServer && <span className="text-xl">❌</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {estaRespondido && (
        <div className={`p-4 rounded-2xl mb-6 font-bold flex items-start gap-3 ${esCorrectaDelServer ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
          <span className="text-2xl mt-1">
            {esCorrectaDelServer ? '🌟' : '💡'}
          </span>
          <p>🦔 {mensajeAdi}</p>
        </div>
      )}

      <div className="flex justify-end">
        {!estaRespondido ? (
          <button
            onClick={comprobarRespuesta}
            disabled={!opcionSeleccionada || procesando}
            className={`px-8 py-4 rounded-2xl font-bold text-lg transition-transform ${opcionSeleccionada && !procesando ? 'bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105 shadow-md' : 'bg-slate-300 text-slate-500 cursor-not-allowed'}`}
          >
            {procesando ? 'Comprobando...' : 'Comprobar 🔍'}
          </button>
        ) : (
          <button
            onClick={siguientePregunta}
            className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl text-lg shadow-md transition-transform transform hover:scale-105"
          >
            {preguntaActual < totalPreguntas - 1 ? 'Siguiente ➡️' : 'Terminar 🏁'}
          </button>
        )}
      </div>
    </div>
  );
}
