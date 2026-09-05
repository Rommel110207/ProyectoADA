import React, { useState, useEffect } from 'react';
import { obtenerOpcionesReactivo, responderReactivo, registrarResultadoMinijuego } from '../../gameService';

export default function ClasificarConceptos({ idMinijuego, reactivosBD, onFinalizar }) {
  const [indiceActual, setIndiceActual] = useState(0);
  const [opcionesActuales, setOpcionesActuales] = useState([]);
  const [estaRespondido, setEstaRespondido] = useState(false);
  const [respuestaUsuario, setRespuestaUsuario] = useState(null);
  const [esCorrectaDelServer, setEsCorrectaDelServer] = useState(false);
  const [mensajeAdi, setMensajeAdi] = useState('');
  const [puntos, setPuntos] = useState(0);
  const [juegoTerminado, setJuegoTerminado] = useState(false);
  const [procesando, setProcesando] = useState(false);

  const elementoActual = reactivosBD?.[indiceActual];
  const totalElementos = reactivosBD?.length || 0;

  useEffect(() => {
    const cargarOpciones = async () => {
      if (!elementoActual) return;
      try {
        const opciones = await obtenerOpcionesReactivo(elementoActual.idreactivo);
        setOpcionesActuales(opciones);
      } catch (error) {
        console.error("Error al cargar opciones", error);
      }
    };
    cargarOpciones();
  }, [elementoActual]);

  const clasificar = async (opcionElegida) => {
    if (estaRespondido || procesando) return;
    setProcesando(true);
    setRespuestaUsuario(opcionElegida.idopcion);

    try {
      const resultado = await responderReactivo(elementoActual.idreactivo, opcionElegida.idopcion);
      setEstaRespondido(true);
      setEsCorrectaDelServer(resultado.es_correcta);
      setMensajeAdi(resultado.mensaje);
      if (resultado.es_correcta) {
        setPuntos((prev) => prev + resultado.puntaje_obtenido);
      }
    } catch (error) {
      console.error("Error al validar", error);
    } finally {
      setProcesando(false);
    }
  };

  const siguienteElemento = () => {
    if (indiceActual + 1 < totalElementos) {
      setIndiceActual((prev) => prev + 1);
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

  return (
    <div className="bg-slate-50 min-h-[500px] p-4 md:p-6 rounded-3xl flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h1 className="text-2xl md:text-3xl font-black text-indigo-800 text-center sm:text-left">
          🗂️ Clasifica los Conceptos
        </h1>
        <div className="flex gap-4">
          <div className="bg-indigo-100 px-4 py-2 rounded-2xl text-indigo-800 font-bold shadow-sm">
            Elemento: {indiceActual + 1}/{totalElementos}
          </div>
          <div className="bg-emerald-100 px-4 py-2 rounded-2xl text-emerald-800 font-bold shadow-sm">
            ⭐ {puntos}
          </div>
        </div>
      </div>

      {/* Tarjeta con el elemento a clasificar */}
      <div className="flex-grow flex flex-col items-center justify-center bg-white rounded-3xl border-2 border-slate-100 p-6 md:p-10 shadow-sm mb-6">
        <div className="bg-indigo-50 border-4 border-indigo-200 p-6 md:p-8 rounded-3xl shadow-lg max-w-lg w-full">
          <p className="text-xl md:text-3xl font-black text-indigo-900 text-center leading-snug">
            "{elementoActual.enunciado}"
          </p>
        </div>
      </div>

      {/* Botones de categoría, con el texto real que viene de la base de datos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {opcionesActuales.map((opcion) => {
          const esLaElegida = respuestaUsuario === opcion.idopcion;
          let css = "py-6 px-4 rounded-2xl font-black text-xl transition-all border-4 ";

          if (!estaRespondido) {
            css += "bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-800 active:scale-95";
          } else if (esLaElegida) {
            css += esCorrectaDelServer
              ? "bg-emerald-500 border-emerald-700 text-white"
              : "bg-rose-100 border-rose-500 text-rose-600 opacity-70";
          } else {
            css += "bg-slate-100 border-slate-200 text-slate-400 opacity-60";
          }

          return (
            <button
              key={opcion.idopcion}
              onClick={() => clasificar(opcion)}
              disabled={estaRespondido || procesando}
              className={css}
            >
              {opcion.texto}
            </button>
          );
        })}
      </div>

      {/* Retroalimentación de Adi */}
      {estaRespondido && (
        <div className={`p-5 rounded-2xl mb-6 font-bold flex items-start gap-3 ${
          esCorrectaDelServer ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'
        }`}>
          <span className="text-2xl mt-1">{esCorrectaDelServer ? '🌟' : '💡'}</span>
          <p>🦔 {mensajeAdi}</p>
        </div>
      )}

      {estaRespondido && (
        <button
          onClick={siguienteElemento}
          className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xl rounded-2xl shadow-md transition-transform transform hover:scale-105"
        >
          {indiceActual + 1 < totalElementos ? 'Siguiente ➡️' : 'Terminar 🏁'}
        </button>
      )}
    </div>
  );
}
