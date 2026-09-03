import React, { useState, useEffect } from 'react';
import { obtenerPasosReactivo, responderReactivoOrden, registrarResultadoMinijuego } from '../gameService';

export default function OrdenarHistoria({ idMinijuego, reactivosBD, onFinalizar }) {
  const [indiceActual, setIndiceActual] = useState(0);
  const [pasos, setPasos] = useState([]);
  const [cargandoPasos, setCargandoPasos] = useState(true);
  const [comprobado, setComprobado] = useState(false);
  const [esCorrecto, setEsCorrecto] = useState(false);
  const [mensajeAdi, setMensajeAdi] = useState('');
  const [explicacion, setExplicacion] = useState('');
  const [puntos, setPuntos] = useState(0);
  const [errorPasos, setErrorPasos] = useState('');
  const [juegoTerminado, setJuegoTerminado] = useState(false);
  const [procesando, setProcesando] = useState(false);

  const historiaActual = reactivosBD?.[indiceActual];
  const totalHistorias = reactivosBD?.length || 0;

  useEffect(() => {
    const cargarPasos = async () => {
      if (!historiaActual) return;
      setCargandoPasos(true);
      setPasos([]);
      try {
        setErrorPasos('');
        const data = await obtenerPasosReactivo(historiaActual.idreactivo);
        setPasos(data || []);
      } catch (error) {
        console.error('Error al cargar los pasos', error);
        setPasos([]);
        setErrorPasos('No se pudieron cargar los pasos de esta historia.');
      } finally {
        setCargandoPasos(false);
      }
    };
    cargarPasos();
  }, [historiaActual]);

  const moverPaso = (index, direccion) => {
    if (comprobado) return;
    const nuevosPasos = [...pasos];
    if (direccion === 'up' && index > 0) {
      [nuevosPasos[index - 1], nuevosPasos[index]] = [nuevosPasos[index], nuevosPasos[index - 1]];
    } else if (direccion === 'down' && index < nuevosPasos.length - 1) {
      [nuevosPasos[index + 1], nuevosPasos[index]] = [nuevosPasos[index], nuevosPasos[index + 1]];
    }
    setPasos(nuevosPasos);
  };

  const comprobarOrden = async () => {
    if (procesando || cargandoPasos || errorPasos || pasos.length === 0) return;
    setProcesando(true);
    try {
      // Mandamos los ids en el orden EXACTO en que quedaron en pantalla
      const ordenIds = pasos.map((p) => p.idopcion);
      const resultado = await responderReactivoOrden(historiaActual.idreactivo, ordenIds);
      setComprobado(true);
      setEsCorrecto(resultado.es_correcta);
      setMensajeAdi(resultado.mensaje);
      setExplicacion(resultado.explicacion);
      if (resultado.es_correcta) {
        setPuntos((prev) => prev + resultado.puntaje_obtenido);
      }
    } catch (error) {
      console.error('Error al validar el orden', error);
    } finally {
      setProcesando(false);
    }
  };

  const reintentar = () => {
    setComprobado(false);
    setEsCorrecto(false);
    setMensajeAdi('');
    setExplicacion('');
  };

  const siguienteHistoria = () => {
    if (indiceActual + 1 < totalHistorias) {
      setIndiceActual((prev) => prev + 1);
      setComprobado(false);
      setEsCorrecto(false);
      setMensajeAdi('');
      setExplicacion('');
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
          insignia: res?.completado ? (res?.nombre_insignia || null) : null,
        });
      }
    } catch (error) {
      console.error('Error guardando el resultado final', error);
      setJuegoTerminado(true);
      if (onFinalizar) onFinalizar({ puntos, completado: false });
    }
  };

  if (!reactivosBD || reactivosBD.length === 0) {
    return <div className="p-4 bg-amber-50 rounded-xl text-amber-800">Cargando reactivos del servidor...</div>;
  }
  if (juegoTerminado) return null;

  return (
    <div className="bg-slate-50 min-h-[500px] p-6 rounded-3xl flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl md:text-3xl font-black text-indigo-800">📋 Ordena la Historia</h1>
        <div className="bg-indigo-100 px-4 py-2 rounded-2xl text-indigo-800 font-bold shadow-sm">
          Puntos: ⭐ {puntos}
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-md border-2 border-slate-100 flex-grow">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-slate-700">{historiaActual.enunciado}</h2>
          <span className="bg-slate-100 text-slate-500 font-bold px-3 py-1 rounded-xl text-sm">
            Historia {indiceActual + 1} de {totalHistorias}
          </span>
        </div>

        <p className="text-slate-600 mb-6 italic">Ordena los pasos cronológicamente usando las flechas.</p>

        {errorPasos && (
          <div className="mb-6 bg-rose-100 border-2 border-rose-300 text-rose-800 p-4 rounded-2xl font-bold">
            {errorPasos}
          </div>
        )}

        {cargandoPasos ? (
          <div className="text-center text-slate-400 font-bold py-10">Cargando pasos...</div>
        ) : (
          <div className="space-y-3 mb-8">
            {pasos.map((paso, index) => (
              <div
                key={paso.idopcion}
                className="flex items-center p-3 rounded-2xl border-2 shadow-sm transition-all duration-300 bg-white border-slate-200"
              >
                <div className="flex flex-col gap-1 mr-4">
                  <button
                    onClick={() => moverPaso(index, 'up')}
                    disabled={index === 0 || comprobado}
                    className={`p-2 rounded-xl transition-colors ${
                      index === 0 || comprobado
                        ? 'text-slate-300 cursor-not-allowed'
                        : 'text-indigo-500 hover:bg-indigo-100 active:bg-indigo-200'
                    }`}
                    aria-label="Subir"
                  >
                    ▲
                  </button>
                  <div className="text-center font-bold text-slate-400 text-sm">{index + 1}</div>
                  <button
                    onClick={() => moverPaso(index, 'down')}
                    disabled={index === pasos.length - 1 || comprobado}
                    className={`p-2 rounded-xl transition-colors ${
                      index === pasos.length - 1 || comprobado
                        ? 'text-slate-300 cursor-not-allowed'
                        : 'text-indigo-500 hover:bg-indigo-100 active:bg-indigo-200'
                    }`}
                    aria-label="Bajar"
                  >
                    ▼
                  </button>
                </div>

                <div className="flex-1">
                  <p className="text-lg font-bold text-slate-700">{paso.texto}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {!comprobado ? (
          <button
            onClick={comprobarOrden}
            disabled={cargandoPasos || procesando || pasos.length === 0 || !!errorPasos}
            className="w-full py-4 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xl rounded-2xl shadow-md transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {procesando ? 'Comprobando...' : 'Comprobar Orden 🔍'}
          </button>
        ) : (
          <div className="space-y-4">
            {esCorrecto ? (
              <div className="bg-emerald-100 border-2 border-emerald-400 p-4 rounded-2xl text-emerald-800">
                <p className="font-bold text-lg mb-2">¡Excelente! 🌟</p>
                <p>{mensajeAdi}</p>
                {explicacion && <p className="text-sm mt-2 opacity-80">{explicacion}</p>}
              </div>
            ) : (
              <div className="bg-rose-100 border-2 border-rose-400 p-4 rounded-2xl text-rose-800">
                <p className="font-bold text-lg">{mensajeAdi}</p>
              </div>
            )}

            <div className="flex gap-4">
              {!esCorrecto && (
                <button
                  onClick={reintentar}
                  className="flex-1 py-4 bg-amber-400 hover:bg-amber-500 text-amber-900 font-bold text-xl rounded-2xl shadow-md transition-all active:scale-95"
                >
                  Reintentar 🔄
                </button>
              )}
              {esCorrecto && (
                <button
                  onClick={siguienteHistoria}
                  className="flex-1 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xl rounded-2xl shadow-md transition-all active:scale-95"
                >
                  {indiceActual + 1 < totalHistorias ? 'Siguiente ➡️' : 'Terminar 🏁'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
