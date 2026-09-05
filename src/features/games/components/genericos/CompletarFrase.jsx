import React, { useEffect, useState } from 'react';
import { obtenerOpcionesReactivo, registrarResultadoMinijuego, responderReactivo } from '../../gameService';

const obtenerTextoReactivo = (reactivo) => (
  reactivo?.textopregunta ||
  reactivo?.enunciado ||
  reactivo?.pregunta ||
  ''
);

const dividirFrase = (texto) => {
  if (texto.includes('_____')) return texto.split('_____');
  if (texto.includes('____')) return texto.split('____');
  return [`${texto} `, ''];
};

export default function CompletarFrase({ idMinijuego, reactivosBD, onFinalizar }) {
  const [indiceActual, setIndiceActual] = useState(0);
  const [opcionesActuales, setOpcionesActuales] = useState([]);
  const [puntos, setPuntos] = useState(0);
  const [juegoTerminado, setJuegoTerminado] = useState(false);
  const [estadoRespuesta, setEstadoRespuesta] = useState(null);
  const [opcionSeleccionada, setOpcionSeleccionada] = useState(null);
  const [mensajeAdi, setMensajeAdi] = useState('');
  const [explicacion, setExplicacion] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [cargandoOpciones, setCargandoOpciones] = useState(true);
  const [errorOpciones, setErrorOpciones] = useState('');

  const fraseActual = reactivosBD?.[indiceActual];
  const totalFrases = reactivosBD?.length || 0;
  const partesFrase = dividirFrase(obtenerTextoReactivo(fraseActual));

  useEffect(() => {
    const cargarOpciones = async () => {
      if (!fraseActual) return;
      setCargandoOpciones(true);
      setOpcionesActuales([]);
      setErrorOpciones('');

      try {
        const opciones = await obtenerOpcionesReactivo(fraseActual.idreactivo);
        setOpcionesActuales(opciones || []);
      } catch (error) {
        console.error('Error al cargar opciones de completar frase', error);
        setErrorOpciones('No se pudieron cargar las opciones de esta frase.');
      } finally {
        setCargandoOpciones(false);
      }
    };

    cargarOpciones();
  }, [fraseActual]);

  const manejarSeleccion = async (opcion) => {
    if (estadoRespuesta || procesando) return;

    setProcesando(true);
    setOpcionSeleccionada(opcion);
    setMensajeAdi('');
    setExplicacion('');

    try {
      const resultado = await responderReactivo(fraseActual.idreactivo, opcion.idopcion);
      setEstadoRespuesta(resultado.es_correcta ? 'correcta' : 'incorrecta');
      setMensajeAdi(resultado.mensaje || '');
      setExplicacion(resultado.explicacion || '');

      if (resultado.es_correcta) {
        setPuntos((prev) => prev + (Number(resultado.puntaje_obtenido) || 0));
      }
    } catch (error) {
      console.error('Error al validar completar frase', error);
      setMensajeAdi('No se pudo validar tu respuesta. Inténtalo de nuevo.');
      setOpcionSeleccionada(null);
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

  const siguienteFrase = () => {
    if (indiceActual + 1 < totalFrases) {
      setIndiceActual((prev) => prev + 1);
      setEstadoRespuesta(null);
      setOpcionSeleccionada(null);
      setMensajeAdi('');
      setExplicacion('');
    } else {
      finalizarJuego();
    }
  };

  if (!reactivosBD || reactivosBD.length === 0) {
    return <div className="p-4 bg-amber-50 rounded-xl text-amber-800">Cargando frases del servidor...</div>;
  }

  if (juegoTerminado) return null;

  return (
    <div className="bg-slate-50 p-4 md:p-8 rounded-3xl max-w-3xl mx-auto shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-black text-indigo-800">📝 Completa la Frase</h2>
        <div className="bg-indigo-100 px-4 py-2 rounded-xl">
          <span className="font-bold text-indigo-700">⭐ {puntos} pts</span>
        </div>
      </div>

      <div className="mb-6">
        <div className="flex justify-between text-sm font-bold text-slate-500 mb-2">
          <span>Pregunta {indiceActual + 1} de {totalFrases}</span>
          <span>{Math.round(((indiceActual + 1) / totalFrases) * 100)}% Completado</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-3">
          <div
            className="bg-indigo-500 h-3 rounded-full transition-all duration-500"
            style={{ width: `${((indiceActual + 1) / totalFrases) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="bg-white p-6 md:p-10 rounded-3xl shadow-md border border-slate-100 mb-8 min-h-64 flex flex-col justify-center">
        <p className="text-2xl md:text-3xl font-bold text-slate-700 leading-relaxed text-center">
          {partesFrase[0]}
          <span className={`
            inline-block min-w-32 mx-2 px-4 py-1 rounded-xl text-center border-b-4 transition-all duration-300
            ${estadoRespuesta === 'correcta' ? 'bg-emerald-100 border-emerald-500 text-emerald-700 shadow-sm' :
              estadoRespuesta === 'incorrecta' ? 'bg-rose-100 border-rose-500 text-rose-700' :
              'bg-slate-100 border-slate-400 border-dashed text-slate-400'}
          `}>
            {opcionSeleccionada?.texto || '?'}
          </span>
          {partesFrase.slice(1).join('_____')}
        </p>

        {mensajeAdi && (
          <div className={`mt-8 border p-4 rounded-2xl ${
            estadoRespuesta === 'correcta'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}>
            <p className="font-bold">{mensajeAdi}</p>
            {explicacion && <p className="text-sm mt-2 font-medium">{explicacion}</p>}
          </div>
        )}
      </div>

      {errorOpciones && (
        <div className="mb-6 bg-rose-100 border border-rose-300 text-rose-800 p-4 rounded-2xl font-bold">
          {errorOpciones}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cargandoOpciones ? (
          <div className="md:col-span-3 text-center text-slate-400 font-bold py-8">Cargando opciones...</div>
        ) : (
          opcionesActuales.map((opcion) => {
            const isSelected = opcionSeleccionada?.idopcion === opcion.idopcion;
            const isCorrect = isSelected && estadoRespuesta === 'correcta';
            const isWrong = isSelected && estadoRespuesta === 'incorrecta';

            return (
              <button
                key={opcion.idopcion}
                onClick={() => manejarSeleccion(opcion)}
                disabled={!!estadoRespuesta || procesando}
                className={`
                  py-4 px-6 rounded-2xl font-bold text-xl transition-all duration-200 shadow-sm
                  ${isCorrect ? 'bg-emerald-500 text-white shadow-emerald-200 scale-105' :
                    isWrong ? 'bg-rose-500 text-white shadow-rose-200' :
                    'bg-white text-indigo-700 hover:bg-indigo-50 hover:shadow-md border-2 border-indigo-100 hover:border-indigo-300'}
                  ${estadoRespuesta && !isSelected ? 'opacity-50' : ''}
                  disabled:cursor-not-allowed
                `}
              >
                {opcion.texto}
              </button>
            );
          })
        )}
      </div>

      {estadoRespuesta && (
        <button
          onClick={siguienteFrase}
          className="mt-6 w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 px-8 rounded-2xl font-bold text-xl transition-all transform hover:scale-105 shadow-lg"
        >
          {indiceActual + 1 < totalFrases ? 'Siguiente ➡️' : 'Terminar 🏁'}
        </button>
      )}
    </div>
  );
}
