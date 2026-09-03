import React, { useState, useEffect } from 'react';
import { obtenerPasosEmparejamiento, responderReactivoEmparejar, registrarResultadoMinijuego } from '../gameService';

export default function EmparejarConceptos({ idMinijuego, reactivosBD, onFinalizar }) {
  const [indiceActual, setIndiceActual] = useState(0);
  const [conceptos, setConceptos] = useState([]);
  const [definiciones, setDefiniciones] = useState([]);
  const [cargandoPasos, setCargandoPasos] = useState(true);

  const [seleccionConcepto, setSeleccionConcepto] = useState(null); // id_concepto
  const [seleccionDefinicion, setSeleccionDefinicion] = useState(null); // token_definicion
  const [parejas, setParejas] = useState([]); // [{ id_concepto, token_definicion }]

  const [comprobado, setComprobado] = useState(false);
  const [esCorrecto, setEsCorrecto] = useState(false);
  const [mensajeAdi, setMensajeAdi] = useState('');
  const [explicacion, setExplicacion] = useState('');
  const [puntos, setPuntos] = useState(0);
  const [juegoTerminado, setJuegoTerminado] = useState(false);
  const [procesando, setProcesando] = useState(false);

  const reactivoActual = reactivosBD?.[indiceActual];
  const totalReactivos = reactivosBD?.length || 0;

  useEffect(() => {
    const cargar = async () => {
      if (!reactivoActual) return;
      setCargandoPasos(true);
      try {
        const data = await obtenerPasosEmparejamiento(reactivoActual.idreactivo);
        setConceptos(data?.conceptos || []);
        setDefiniciones(data?.definiciones || []);
      } catch (error) {
        console.error('Error al cargar conceptos y definiciones', error);
      } finally {
        setCargandoPasos(false);
      }
    };
    cargar();
  }, [reactivoActual]);

  const manejarSeleccionConcepto = (id) => {
    if (seleccionDefinicion !== null) {
      setParejas(prev => [...prev, { id_concepto: id, token_definicion: seleccionDefinicion }]);
      setSeleccionDefinicion(null);
    } else {
      setSeleccionConcepto(prev => prev === id ? null : id);
    }
  };
  const manejarSeleccionDefinicion = (token) => {
    if (seleccionConcepto !== null) {
      setParejas(prev => [...prev, { id_concepto: seleccionConcepto, token_definicion: token }]);
      setSeleccionConcepto(null);
    } else {
      setSeleccionDefinicion(prev => prev === token ? null : token);
    }
  };


  const quitarPareja = (idConcepto) => {
    if (comprobado) return;
    setParejas((prev) => prev.filter((p) => p.id_concepto !== idConcepto));
  };

  const conceptosEmparejados = new Set(parejas.map((p) => p.id_concepto));
  const definicionesEmparejadas = new Set(parejas.map((p) => p.token_definicion));

  const comprobarParejas = async () => {
    if (procesando || parejas.length !== conceptos.length) return;
    setProcesando(true);
    try {
      const resultado = await responderReactivoEmparejar(reactivoActual.idreactivo, parejas);
      setComprobado(true);
      setEsCorrecto(resultado.es_correcta);
      setMensajeAdi(resultado.mensaje);
      setExplicacion(resultado.explicacion);
      if (resultado.es_correcta) {
        setPuntos((prev) => prev + resultado.puntaje_obtenido);
      }
    } catch (error) {
      console.error('Error al validar las parejas', error);
    } finally {
      setProcesando(false);
    }
  };

  const reintentar = () => {
    setComprobado(false);
    setEsCorrecto(false);
    setMensajeAdi('');
    setExplicacion('');
    setParejas([]);
  };

  const siguienteReactivo = () => {
    if (indiceActual + 1 < totalReactivos) {
      setIndiceActual((prev) => prev + 1);
      setComprobado(false);
      setEsCorrecto(false);
      setMensajeAdi('');
      setExplicacion('');
      setParejas([]);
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
    <div className="bg-slate-50 p-4 md:p-8 rounded-3xl max-w-5xl mx-auto shadow-sm">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h2 className="text-2xl font-black text-indigo-800">🔗 Empareja los Conceptos</h2>
        <div className="flex gap-4">
          <div className="bg-indigo-100 px-4 py-2 rounded-xl">
            <span className="font-bold text-indigo-700">⭐ {puntos} pts</span>
          </div>
          <div className="bg-white px-4 py-2 rounded-xl border border-slate-200">
            <span className="font-bold text-slate-600">Parejas: {parejas.length}/{conceptos.length || 0}</span>
          </div>
        </div>
      </div>

      {reactivoActual?.enunciado && (
        <p className="text-slate-600 mb-6 italic text-center">{reactivoActual.enunciado}</p>
      )}

      {cargandoPasos ? (
        <div className="text-center text-slate-400 font-bold py-10">Cargando...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
            {/* Columna Conceptos */}
            <div className="flex flex-col gap-4">
              <h3 className="text-xl font-bold text-slate-700 mb-2 text-center bg-indigo-50 py-2 rounded-xl border border-indigo-100">
                Concepto
              </h3>
              {conceptos.map((item) => {
                const emparejado = conceptosEmparejados.has(item.id_concepto);
                const seleccionado = seleccionConcepto === item.id_concepto;
                return (
                  <button
                    key={item.id_concepto}
                    onClick={() => !emparejado && !comprobado && manejarSeleccionConcepto(item.id_concepto)}
                    disabled={emparejado || comprobado}
                    className={`p-5 rounded-2xl font-bold text-lg text-left transition-all duration-300 shadow-sm border-2 ${
                      emparejado
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700 opacity-60 cursor-not-allowed'
                        : seleccionado
                        ? 'bg-indigo-100 border-indigo-500 text-indigo-800 shadow-md scale-105 z-10'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300 hover:shadow-md'
                    }`}
                  >
                    {item.texto} {emparejado && '🔗'}
                  </button>
                );
              })}
            </div>

            {/* Columna Definiciones */}
            <div className="flex flex-col gap-4">
              <h3 className="text-xl font-bold text-slate-700 mb-2 text-center bg-amber-50 py-2 rounded-xl border border-amber-100">
                Definición
              </h3>
              {definiciones.map((item) => {
                const emparejado = definicionesEmparejadas.has(item.token_definicion);
                const seleccionado = seleccionDefinicion === item.token_definicion;
                return (
                  <button
                    key={item.token_definicion}
                    onClick={() => !emparejado && !comprobado && manejarSeleccionDefinicion(item.token_definicion)}
                    disabled={emparejado || comprobado}
                    className={`p-5 rounded-2xl font-medium text-lg text-left transition-all duration-300 shadow-sm border-2 ${
                      emparejado
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700 opacity-60 cursor-not-allowed'
                        : seleccionado
                        ? 'bg-amber-100 border-amber-500 text-amber-800 shadow-md scale-105 z-10'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-amber-300 hover:shadow-md'
                    }`}
                  >
                    {item.texto} {emparejado && '🔗'}
                  </button>
                );
              })}
            </div>
          </div>

          {parejas.length > 0 && !comprobado && (
            <div className="mb-6">
              <p className="text-sm font-bold text-slate-500 mb-2">Parejas armadas (toca una para deshacerla):</p>
              <div className="flex flex-wrap gap-2">
                {parejas.map((p) => {
                  const concepto = conceptos.find((c) => c.id_concepto === p.id_concepto);
                  return (
                    <button
                      key={p.id_concepto}
                      onClick={() => quitarPareja(p.id_concepto)}
                      className="bg-indigo-50 border border-indigo-200 text-indigo-700 text-sm font-bold px-3 py-1.5 rounded-full hover:bg-rose-50 hover:border-rose-300 hover:text-rose-600 transition-colors"
                    >
                      {concepto?.texto} ✕
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {!comprobado ? (
            <button
              onClick={comprobarParejas}
              disabled={parejas.length !== conceptos.length || procesando}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xl rounded-2xl shadow-md transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {procesando ? 'Comprobando...' : 'Comprobar Parejas 🔍'}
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
                    onClick={siguienteReactivo}
                    className="flex-1 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xl rounded-2xl shadow-md transition-all active:scale-95"
                  >
                    {indiceActual + 1 < totalReactivos ? 'Siguiente ➡️' : 'Terminar 🏁'}
                  </button>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
