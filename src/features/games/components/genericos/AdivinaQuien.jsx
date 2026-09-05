import React, { useEffect, useMemo, useState } from 'react';
import { obtenerOpcionesReactivo, registrarResultadoMinijuego, responderReactivo } from '../../gameService';

const obtenerTextoReactivo = (reactivo) => (
  reactivo?.textopregunta ||
  reactivo?.enunciado ||
  reactivo?.pregunta ||
  ''
);

const separarPistas = (texto) => {
  const pistas = texto
    .split(/\r?\n|\|/)
    .map((pista) => pista.trim())
    .filter(Boolean);
  return pistas.length > 0 ? pistas : ['Lee la pista y elige la respuesta correcta.'];
};

export default function AdivinaQuien({ idMinijuego, reactivosBD, onFinalizar }) {
  const [indicePersonaje, setIndicePersonaje] = useState(0);
  const [pistasMostradas, setPistasMostradas] = useState(1);
  const [opcionesActuales, setOpcionesActuales] = useState([]);
  const [estaRespondido, setEstaRespondido] = useState(false);
  const [esCorrecto, setEsCorrecto] = useState(null);
  const [mensajeAdi, setMensajeAdi] = useState('');
  const [explicacion, setExplicacion] = useState('');
  const [puntos, setPuntos] = useState(0);
  const [juegoTerminado, setJuegoTerminado] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [cargandoOpciones, setCargandoOpciones] = useState(true);
  const [errorOpciones, setErrorOpciones] = useState('');

  const personajeActual = reactivosBD?.[indicePersonaje];
  const totalPersonajes = reactivosBD?.length || 0;
  const pistas = useMemo(
    () => separarPistas(obtenerTextoReactivo(personajeActual)),
    [personajeActual]
  );
  const maxPistas = pistas.length;

  useEffect(() => {
    const cargarOpciones = async () => {
      if (!personajeActual) return;
      setCargandoOpciones(true);
      setOpcionesActuales([]);
      setErrorOpciones('');

      try {
        const opciones = await obtenerOpcionesReactivo(personajeActual.idreactivo);
        setOpcionesActuales(opciones || []);
      } catch (error) {
        console.error('Error al cargar opciones de adivina quien', error);
        setErrorOpciones('No se pudieron cargar las opciones de este personaje.');
      } finally {
        setCargandoOpciones(false);
      }
    };

    cargarOpciones();
  }, [personajeActual]);

  const factorPuntaje = () => Math.max(maxPistas - pistasMostradas + 1, 1) / maxPistas;

  const pedirPista = () => {
    if (pistasMostradas < maxPistas && !estaRespondido) {
      setPistasMostradas((prev) => prev + 1);
    }
  };

  const adivinar = async (opcion) => {
    if (estaRespondido || procesando) return;

    setProcesando(true);
    setMensajeAdi('');
    setExplicacion('');

    try {
      const resultado = await responderReactivo(personajeActual.idreactivo, opcion.idopcion);
      setEstaRespondido(true);
      setEsCorrecto(resultado.es_correcta);
      setMensajeAdi(resultado.mensaje || '');
      setExplicacion(resultado.explicacion || '');

      if (resultado.es_correcta) {
        const puntajeBase = Number(resultado.puntaje_obtenido) || 0;
        setPuntos((prev) => prev + Math.round(puntajeBase * factorPuntaje()));
      }
    } catch (error) {
      console.error('Error al validar adivina quien', error);
      setMensajeAdi('No se pudo validar tu respuesta. Inténtalo de nuevo.');
    } finally {
      setProcesando(false);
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
      console.error('Error guardando el resultado final', error);
      setJuegoTerminado(true);
      if (onFinalizar) onFinalizar({ puntos, completado: false });
    }
  };

  const siguientePersonaje = () => {
    if (indicePersonaje + 1 < totalPersonajes) {
      setIndicePersonaje((prev) => prev + 1);
      setPistasMostradas(1);
      setEstaRespondido(false);
      setEsCorrecto(null);
      setMensajeAdi('');
      setExplicacion('');
    } else {
      finalizarJuego();
    }
  };

  if (!reactivosBD || reactivosBD.length === 0) {
    return <div className="p-4 bg-amber-50 rounded-xl text-amber-800">Cargando personajes del servidor...</div>;
  }

  if (juegoTerminado) return null;

  return (
    <div className="bg-slate-50 min-h-[500px] rounded-3xl p-6 md:p-8 max-w-3xl mx-auto shadow-xl border-2 border-indigo-100 flex flex-col">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        <h2 className="text-2xl md:text-3xl font-black text-indigo-700 mb-4 md:mb-0">
          🔎 ¿Adivina Quién?
        </h2>
        <div className="flex gap-4">
          <div className="bg-indigo-100 text-indigo-800 font-bold py-2 px-4 rounded-xl flex items-center gap-2">
            <span>Personaje {indicePersonaje + 1} de {totalPersonajes}</span>
          </div>
          <div className="bg-amber-100 text-amber-800 font-bold py-2 px-4 rounded-xl flex items-center gap-2">
            <span>⭐ {puntos} pts</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row gap-6">
        <div className="md:w-1/3 flex flex-col items-center">
          <div className={`w-40 h-40 rounded-full flex items-center justify-center text-7xl mb-4 shadow-inner transition-colors duration-500 ${
            estaRespondido ? 'bg-indigo-100 border-4 border-indigo-300' : 'bg-slate-200 border-4 border-slate-300'
          }`}>
            {estaRespondido ? '🌟' : '❓'}
          </div>

          {!estaRespondido && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold py-3 px-6 rounded-2xl text-center w-full">
              <div className="text-sm uppercase tracking-wide opacity-80 mb-1">Valor actual</div>
              <div className="text-3xl font-black">{Math.round(factorPuntaje() * 100)}%</div>
            </div>
          )}
        </div>

        <div className="md:w-2/3 flex flex-col">
          <div className="flex flex-col gap-3 mb-6 bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex-1 h-64 overflow-y-auto">
            {pistas.slice(0, pistasMostradas).map((pista, index) => (
              <div key={`${pista}-${index}`} className="flex gap-3 items-start animate-fade-in-up">
                <div className="bg-indigo-100 text-indigo-600 rounded-full w-8 h-8 flex items-center justify-center font-bold shrink-0 mt-1">
                  {index + 1}
                </div>
                <div className="bg-indigo-50 text-slate-700 py-3 px-4 rounded-2xl rounded-tl-sm text-lg font-medium">
                  {pista}
                </div>
              </div>
            ))}
          </div>

          {errorOpciones && (
            <div className="mb-4 bg-rose-100 border border-rose-300 text-rose-800 p-4 rounded-2xl font-bold">
              {errorOpciones}
            </div>
          )}

          {!estaRespondido ? (
            <div className="flex flex-col gap-4">
              {pistasMostradas < maxPistas && (
                <button
                  onClick={pedirPista}
                  className="bg-amber-100 hover:bg-amber-200 text-amber-800 font-bold py-3 px-6 rounded-2xl text-lg flex justify-center items-center gap-2 transition-colors border-2 border-amber-300 border-dashed"
                >
                  💡 Dame otra pista
                </button>
              )}

              {mensajeAdi && (
                <div className="bg-rose-100 border border-rose-300 text-rose-800 p-4 rounded-2xl font-bold">
                  {mensajeAdi}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                {cargandoOpciones ? (
                  <div className="sm:col-span-2 text-center text-slate-400 font-bold py-8">Cargando opciones...</div>
                ) : (
                  opcionesActuales.map((opcion) => (
                    <button
                      key={opcion.idopcion}
                      onClick={() => adivinar(opcion)}
                      disabled={procesando}
                      className="bg-white hover:bg-indigo-50 text-slate-700 font-bold py-4 px-4 rounded-2xl border-2 border-indigo-100 hover:border-indigo-400 transition-all shadow-sm text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {opcion.texto}
                    </button>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className={`p-6 rounded-2xl shadow-md ${
              esCorrecto ? 'bg-emerald-100 border-2 border-emerald-300' : 'bg-rose-100 border-2 border-rose-300'
            } animate-fade-in`}>
              <div className="text-center mb-4">
                <h3 className={`text-2xl font-black ${esCorrecto ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {esCorrecto ? '¡Correcto! 🎉' : '¡Incorrecto! ❌'}
                </h3>
                {esCorrecto && (
                  <p className="text-lg text-emerald-600 font-bold mt-1">
                    Puntaje aplicado con {Math.round(factorPuntaje() * 100)}% del valor.
                  </p>
                )}
              </div>

              {(mensajeAdi || explicacion) && (
                <div className="bg-white/80 p-4 rounded-xl text-slate-800 font-medium leading-relaxed mb-6">
                  {mensajeAdi && <p className="font-bold mb-2">{mensajeAdi}</p>}
                  {explicacion && <p>{explicacion}</p>}
                </div>
              )}

              <button
                onClick={siguientePersonaje}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-6 rounded-2xl text-xl shadow-md transition-colors"
              >
                {indicePersonaje + 1 < totalPersonajes ? 'Siguiente Personaje ➡️' : 'Terminar 🏁'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
