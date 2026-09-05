import React, { useState, useEffect } from 'react';
import { obtenerOpcionesReactivo, responderReactivo, registrarResultadoMinijuego } from '../../gameService';

export default function VerdaderoFalso({ idMinijuego, reactivosBD, onFinalizar }) {
  const [indiceActual, setIndiceActual] = useState(0);
  const [estaRespondido, setEstaRespondido] = useState(false);
  const [respuestaUsuario, setRespuestaUsuario] = useState(null);
  
  const [esCorrectaDelServer, setEsCorrectaDelServer] = useState(false);
  const [mensajeAdi, setMensajeAdi] = useState('');
  
  const [puntos, setPuntos] = useState(0);
  const [racha, setRacha] = useState(0);
  const [juegoTerminado, setJuegoTerminado] = useState(false);
  const [procesando, setProcesando] = useState(false);

  const [opcionesActuales, setOpcionesActuales] = useState([]);

  const afirmacion = reactivosBD ? reactivosBD[indiceActual] : null;
  const totalAfirmaciones = reactivosBD ? reactivosBD.length : 0;

  useEffect(() => {
    const cargarOpciones = async () => {
      try {
        const opciones = await obtenerOpcionesReactivo(afirmacion.idreactivo);
        setOpcionesActuales(opciones);
      } catch (error) {
        console.error("Error al cargar opciones", error);
      }
    };
    if (afirmacion) {
      cargarOpciones();
    }
  }, [afirmacion]);

  if (!reactivosBD || reactivosBD.length === 0) {
    return <div className="p-4 bg-amber-50 rounded-xl text-amber-800">Cargando reactivos del servidor...</div>;
  }

  const responder = async (opcion) => {
    if (estaRespondido || procesando) return;
    
    setProcesando(true);
    setRespuestaUsuario(opcion.idopcion);

    try {
      const resultado = await responderReactivo(afirmacion.idreactivo, opcion.idopcion);
      
      setEstaRespondido(true);
      setEsCorrectaDelServer(resultado.es_correcta);
      setMensajeAdi(resultado.mensaje);
      
      if (resultado.es_correcta) {
        setPuntos((prev) => prev + resultado.puntaje_obtenido + (racha * 5));
        setRacha((prev) => prev + 1);
      } else {
        setRacha(0);
      }
    } catch (error) {
      console.error("Error al validar", error);
    } finally {
      setProcesando(false);
    }
  };

  const siguienteAfirmacion = () => {
    if (indiceActual < totalAfirmaciones - 1) {
      setIndiceActual(indiceActual + 1);
      setEstaRespondido(false);
      setRespuestaUsuario(null);
      setEsCorrectaDelServer(false);
      setMensajeAdi('');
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

  if (juegoTerminado) return null;

  const opcionVerdadera = opcionesActuales.find(o => o.texto.toLowerCase().includes('verdadero') || o.texto.toLowerCase().includes('sí') || o.texto.toLowerCase() === 'si') || opcionesActuales[0];
  const opcionFalsa = opcionesActuales.find(o => o.texto.toLowerCase().includes('falso') || o.texto.toLowerCase().includes('no')) || opcionesActuales[1];

  return (
    <div className="w-full max-w-2xl mx-auto bg-slate-50 p-6 rounded-3xl shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-black text-indigo-600">Verdadero o Falso</h2>
        <div className="flex gap-2">
          {racha > 1 && (
            <div className="bg-amber-100 px-3 py-2 rounded-2xl font-bold text-amber-600 shadow-sm flex items-center gap-1">
              🔥 Racha x{racha}
            </div>
          )}
          <div className="bg-white px-4 py-2 rounded-2xl font-bold text-indigo-600 shadow-sm flex items-center gap-1">
            ⭐ {puntos}
          </div>
        </div>
      </div>

      <div className="mb-8">
        <div className="text-center font-bold text-slate-400 mb-4">
          Afirmación {indiceActual + 1} de {totalAfirmaciones}
        </div>
        <div className="bg-white p-8 rounded-3xl shadow-sm min-h-[160px] flex items-center justify-center text-center">
          <p className="text-2xl font-bold text-slate-800 leading-snug">
            "{afirmacion.textopregunta || afirmacion.enunciado || afirmacion.pregunta}"
          </p>
        </div>
      </div>

      {opcionesActuales.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          {[opcionVerdadera, opcionFalsa].map((opcion, idx) => {
            if (!opcion) return null;
            const esBotonVerdadero = idx === 0;
            const icono = esBotonVerdadero ? '✅' : '❌';
            const baseClases = 'p-6 rounded-3xl border-4 font-black text-2xl transition-all flex flex-col items-center justify-center gap-2 hover:scale-105 transform';
            
            let css = esBotonVerdadero
              ? `${baseClases} border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100`
              : `${baseClases} border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100`;
            
            if (estaRespondido) {
               if (respuestaUsuario === opcion.idopcion) {
                  css = esCorrectaDelServer 
                    ? `p-6 rounded-3xl border-4 font-black text-2xl transition-all border-emerald-500 bg-emerald-500 text-white flex flex-col items-center justify-center gap-2`
                    : `p-6 rounded-3xl border-4 font-black text-2xl transition-all border-rose-500 bg-rose-100 text-rose-500 opacity-50 flex flex-col items-center justify-center gap-2`;
               } else {
                  css = `p-6 rounded-3xl border-4 font-black text-2xl transition-all border-slate-200 bg-slate-100 text-slate-400 opacity-50 flex flex-col items-center justify-center gap-2`;
               }
            }

            return (
              <button
                key={opcion.idopcion}
                onClick={() => responder(opcion)}
                disabled={estaRespondido || procesando}
                className={css}
              >
                <span className="text-5xl">{icono}</span>
                {opcion.texto.toUpperCase()}
              </button>
            );
          })}
        </div>
      )}

      {estaRespondido && (
        <div className={`p-5 rounded-2xl mb-6 font-bold flex flex-col gap-2 ${
          esCorrectaDelServer ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'
        }`}>
          <div className="flex items-center gap-2 text-xl">
            {esCorrectaDelServer ? '🌟 ¡Bien hecho!' : '💡 ¡Aprende algo nuevo!'}
          </div>
          <p className="text-lg">🦔 {mensajeAdi}</p>
        </div>
      )}

      {estaRespondido && (
        <div className="flex justify-end">
          <button
            onClick={siguienteAfirmacion}
            className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl text-xl shadow-md transition-transform transform hover:scale-105"
          >
            {indiceActual < totalAfirmaciones - 1 ? 'Siguiente ➡️' : 'Ver Resultados 🏆'}
          </button>
        </div>
      )}
    </div>
  );
}
