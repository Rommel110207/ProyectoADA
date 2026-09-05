import React, { useEffect, useState } from 'react';
import { registrarResultadoMinijuego, responderReactivoPalabraOculta } from '../../gameService';

const ALFABETO = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');
const MAX_INTENTOS_DEFAULT = 6;

const obtenerPista = (reactivo) => (
  reactivo?.textopregunta ||
  reactivo?.enunciado ||
  reactivo?.pregunta ||
  'Adivina la palabra oculta.'
);

const normalizarParcial = (valor) => {
  if (Array.isArray(valor)) return valor.join('');
  return String(valor || '');
};

export default function PalabraOculta({ idMinijuego, reactivosBD, onFinalizar }) {
  const [indiceActual, setIndiceActual] = useState(0);
  const [letrasProbadas, setLetrasProbadas] = useState([]);
  const [palabraParcial, setPalabraParcial] = useState('');
  const [palabraResuelta, setPalabraResuelta] = useState('');
  const [errores, setErrores] = useState(0);
  const [maxIntentos, setMaxIntentos] = useState(MAX_INTENTOS_DEFAULT);
  const [puntos, setPuntos] = useState(0);
  const [juegoTerminado, setJuegoTerminado] = useState(false);
  const [estadoRonda, setEstadoRonda] = useState('cargando');
  const [mensajeAdi, setMensajeAdi] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [errorRonda, setErrorRonda] = useState('');
  const [recargaRonda, setRecargaRonda] = useState(0);

  const reactivoActual = reactivosBD?.[indiceActual];
  const totalRondas = reactivosBD?.length || 0;
  const pistaActual = obtenerPista(reactivoActual);

  useEffect(() => {
    const iniciarRonda = async () => {
      if (!reactivoActual) return;

      setEstadoRonda('cargando');
      setLetrasProbadas([]);
      setPalabraParcial('');
      setPalabraResuelta('');
      setErrores(0);
      setMaxIntentos(MAX_INTENTOS_DEFAULT);
      setMensajeAdi('');
      setErrorRonda('');

      try {
        const resultado = await responderReactivoPalabraOculta(reactivoActual.idreactivo, []);
        setPalabraParcial(normalizarParcial(resultado.palabra_parcial));
        setErrores(Number(resultado.errores) || 0);
        setMaxIntentos(Number(resultado.max_intentos) || MAX_INTENTOS_DEFAULT);
        setMensajeAdi(resultado.mensaje || '');
        setEstadoRonda('jugando');
      } catch (error) {
        console.error('Error al iniciar palabra oculta', error);
        setErrorRonda('No se pudo cargar esta palabra oculta.');
        setEstadoRonda('error');
      }
    };

    iniciarRonda();
  }, [reactivoActual, recargaRonda]);

  const adivinarLetra = async (letra) => {
    if (estadoRonda !== 'jugando' || procesando || letrasProbadas.includes(letra)) return;

    const nuevasLetras = [...letrasProbadas, letra];
    setProcesando(true);
    setErrorRonda('');

    try {
      const resultado = await responderReactivoPalabraOculta(reactivoActual.idreactivo, nuevasLetras);
      setLetrasProbadas(nuevasLetras);
      setPalabraParcial(normalizarParcial(resultado.palabra_parcial));
      setPalabraResuelta(resultado.palabra_resuelta || '');
      setErrores(Number(resultado.errores) || 0);
      setMaxIntentos(Number(resultado.max_intentos) || maxIntentos);
      setMensajeAdi(resultado.mensaje || '');

      if (resultado.completada) {
        setEstadoRonda('exito');
        setPuntos((prev) => prev + (Number(resultado.puntaje_obtenido) || 0));
      } else if (resultado.agotada) {
        setEstadoRonda('fracaso');
      }
    } catch (error) {
      console.error('Error al validar letra', error);
      setErrorRonda('No se pudo validar la letra. Inténtalo de nuevo.');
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

  const siguienteRonda = () => {
    if (indiceActual + 1 < totalRondas) {
      setIndiceActual((prev) => prev + 1);
    } else {
      finalizarJuego();
    }
  };

  const reintentarCarga = () => {
    setRecargaRonda((prev) => prev + 1);
  };

  if (!reactivosBD || reactivosBD.length === 0) {
    return <div className="p-4 bg-amber-50 rounded-xl text-amber-800">Cargando palabras del servidor...</div>;
  }

  if (juegoTerminado) return null;

  const letrasVisibles = normalizarParcial(
    estadoRonda === 'fracaso' && palabraResuelta ? palabraResuelta : palabraParcial
  ).split('');

  return (
    <div className="flex flex-col items-center p-6 bg-slate-50 rounded-3xl max-w-2xl mx-auto w-full">
      <h2 className="text-3xl font-black text-indigo-600 mb-4 text-center">✨ Palabra Oculta</h2>

      <div className="flex justify-between w-full mb-6 px-4">
        <span className="font-bold text-slate-600 text-lg">Ronda {indiceActual + 1} de {totalRondas}</span>
        <span className="font-bold text-amber-500 text-lg">Puntos: {puntos}</span>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm w-full mb-6 border-2 border-indigo-100 flex flex-col items-center">
        <div className="flex gap-2 text-3xl mb-6">
          {Array.from({ length: maxIntentos }).map((_, i) => (
            <span key={i} className="transition-all duration-300">
              {i < (maxIntentos - errores) ? '⭐' : '💫'}
            </span>
          ))}
        </div>

        <p className="text-center text-lg font-bold text-slate-600 mb-8 bg-indigo-50 p-4 rounded-xl w-full">
          💡 Pista: {pistaActual}
        </p>

        {estadoRonda === 'cargando' ? (
          <div className="text-slate-400 font-bold py-8">Cargando palabra...</div>
        ) : (
          <div className="flex flex-wrap justify-center gap-3 mb-8">
            {letrasVisibles.map((letra, i) => (
              <div
                key={`${letra}-${i}`}
                className="w-10 h-12 sm:w-14 sm:h-16 flex items-end justify-center pb-2 border-b-4 border-indigo-300"
              >
                <span className="text-2xl sm:text-4xl font-black text-indigo-900">
                  {letra === '_' ? '' : letra}
                </span>
              </div>
            ))}
          </div>
        )}

        {mensajeAdi && (
          <p className="text-center text-sm font-bold text-slate-500">{mensajeAdi}</p>
        )}

        {errorRonda && estadoRonda !== 'error' && (
          <div className="mt-4 w-full bg-rose-100 border border-rose-300 text-rose-800 p-4 rounded-2xl font-bold text-center">
            {errorRonda}
          </div>
        )}
      </div>

      {estadoRonda === 'jugando' && (
        <div className="bg-white p-4 rounded-3xl shadow-sm w-full border-2 border-slate-100">
          <div className="flex flex-wrap justify-center gap-2">
            {ALFABETO.map((letra) => {
              const usada = letrasProbadas.includes(letra);
              const acierto = usada && palabraParcial.includes(letra);
              return (
                <button
                  key={letra}
                  onClick={() => adivinarLetra(letra)}
                  disabled={usada || procesando}
                  className={`
                    w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-xl text-lg sm:text-xl font-bold transition-all
                    ${!usada ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200 active:scale-95' : ''}
                    ${acierto ? 'bg-emerald-400 text-white' : ''}
                    ${usada && !acierto ? 'bg-slate-200 text-slate-400 opacity-50' : ''}
                    disabled:cursor-not-allowed
                  `}
                >
                  {letra}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {estadoRonda === 'error' && (
        <div className="p-6 rounded-3xl w-full text-center shadow-md bg-rose-100">
          <h3 className="text-2xl font-black mb-4 text-rose-700">No se pudo cargar esta ronda</h3>
          <p className="text-slate-700 font-bold mb-6">{errorRonda}</p>
          <button
            onClick={reintentarCarga}
            className="py-3 px-8 rounded-2xl text-lg font-bold text-white shadow-md transition-transform hover:scale-105 bg-rose-500 hover:bg-rose-600"
          >
            Reintentar
          </button>
        </div>
      )}

      {(estadoRonda === 'exito' || estadoRonda === 'fracaso') && (
        <div className={`p-6 rounded-3xl w-full text-center shadow-md ${estadoRonda === 'exito' ? 'bg-emerald-100' : 'bg-rose-100'}`}>
          <h3 className={`text-2xl font-black mb-4 ${estadoRonda === 'exito' ? 'text-emerald-700' : 'text-rose-700'}`}>
            {estadoRonda === 'exito' ? '¡Excelente! 🌟' : '¡Casi! 💫'}
          </h3>
          {palabraResuelta && (
            <p className="text-lg font-bold text-slate-700 mb-6">
              La palabra era: <span className="font-black text-indigo-600">{palabraResuelta}</span>
            </p>
          )}
          <button
            onClick={siguienteRonda}
            disabled={estadoRonda === 'cargando'}
            className={`py-3 px-8 rounded-2xl text-lg font-bold text-white shadow-md transition-transform hover:scale-105 disabled:opacity-50
              ${estadoRonda === 'exito' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-rose-500 hover:bg-rose-600'}`}
          >
            {indiceActual + 1 < totalRondas ? 'Siguiente Palabra ➡️' : 'Terminar 🏁'}
          </button>
        </div>
      )}
    </div>
  );
}
