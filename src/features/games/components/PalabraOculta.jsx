import React, { useState, useEffect } from 'react';

const datosPorDefecto = {
  titulo: '✨ Palabra Oculta',
  palabras: [
    { palabra: 'IGUALDAD', pista: 'Todas las personas merecen los mismos derechos' },
    { palabra: 'RESPETO', pista: 'Tratar a los demás como quieres que te traten' },
    { palabra: 'DIGNIDAD', pista: 'El valor que tiene toda persona por el simple hecho de existir' },
    { palabra: 'EMPATIA', pista: 'Ponerse en los zapatos del otro' },
    { palabra: 'VALENTIA', pista: 'La fuerza para hacer lo correcto aunque sea difícil' }
  ],
  maxIntentos: 6
};

const ALFABETO = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');

export default function PalabraOculta({ datos, onFinalizar }) {
  const datosJuego = datos || datosPorDefecto;
  const [ronda, setRonda] = useState(0);
  const [letrasAdivinadas, setLetrasAdivinadas] = useState([]);
  const [errores, setErrores] = useState(0);
  const [puntos, setPuntos] = useState(0);
  const [juegoTerminado, setJuegoTerminado] = useState(false);
  const [estadoRonda, setEstadoRonda] = useState('jugando'); // jugando, exito, fracaso

  const palabraActual = datosJuego.palabras[ronda]?.palabra || '';
  const pistaActual = datosJuego.palabras[ronda]?.pista || '';

  useEffect(() => {
    if (ronda >= datosJuego.palabras.length && !juegoTerminado) {
      setJuegoTerminado(true);
    }
  }, [ronda, datosJuego.palabras.length, juegoTerminado]);

  const adivinarLetra = (letra) => {
    if (estadoRonda !== 'jugando') return;
    if (letrasAdivinadas.includes(letra)) return;

    const nuevasLetras = [...letrasAdivinadas, letra];
    setLetrasAdivinadas(nuevasLetras);

    if (!palabraActual.includes(letra)) {
      const nuevosErrores = errores + 1;
      setErrores(nuevosErrores);
      if (nuevosErrores >= datosJuego.maxIntentos) {
        setEstadoRonda('fracaso');
      }
    } else {
      const completada = palabraActual.split('').every(l => nuevasLetras.includes(l));
      if (completada) {
        setEstadoRonda('exito');
        setPuntos(prev => prev + (datosJuego.maxIntentos - errores) * 10);
      }
    }
  };

  const siguienteRonda = () => {
    setLetrasAdivinadas([]);
    setErrores(0);
    setEstadoRonda('jugando');
    setRonda(prev => prev + 1);
  };

  const finalizarJuego = () => {
    if (onFinalizar) {
      onFinalizar({ puntos, insignia: '✨ Maestro de Palabras' });
    }
  };

  if (juegoTerminado) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-slate-50 rounded-3xl min-h-[400px]">
        <h2 className="text-4xl font-black text-indigo-600 mb-6 text-center">¡Juego Completado! 🎉</h2>
        <div className="text-6xl mb-8">🌟🏅🌟</div>
        <div className="text-2xl font-bold text-emerald-600 mb-8">Puntos Totales: {puntos}</div>
        <button 
          onClick={finalizarJuego}
          className="py-4 px-8 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xl font-bold shadow-lg transition-colors"
        >
          Finalizar Juego ✅
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center p-6 bg-slate-50 rounded-3xl max-w-2xl mx-auto w-full">
      <h2 className="text-3xl font-black text-indigo-600 mb-4 text-center">{datosJuego.titulo}</h2>
      
      <div className="flex justify-between w-full mb-6 px-4">
        <span className="font-bold text-slate-600 text-lg">Ronda {ronda + 1} de {datosJuego.palabras.length}</span>
        <span className="font-bold text-amber-500 text-lg">Puntos: {puntos}</span>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm w-full mb-6 border-2 border-indigo-100 flex flex-col items-center">
        <div className="flex gap-2 text-3xl mb-6">
          {Array.from({ length: datosJuego.maxIntentos }).map((_, i) => (
            <span key={i} className="transition-all duration-300">
              {i < (datosJuego.maxIntentos - errores) ? '⭐' : '💫'}
            </span>
          ))}
        </div>
        
        <p className="text-center text-lg font-bold text-slate-600 mb-8 bg-indigo-50 p-4 rounded-xl w-full">
          💡 Pista: {pistaActual}
        </p>

        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {palabraActual.split('').map((letra, i) => (
            <div key={i} className="w-10 h-12 sm:w-14 sm:h-16 flex items-end justify-center pb-2 border-b-4 border-indigo-300">
              <span className="text-2xl sm:text-4xl font-black text-indigo-900">
                {(letrasAdivinadas.includes(letra) || estadoRonda !== 'jugando') ? letra : ''}
              </span>
            </div>
          ))}
        </div>
      </div>

      {estadoRonda === 'jugando' ? (
        <div className="bg-white p-4 rounded-3xl shadow-sm w-full border-2 border-slate-100">
          <div className="flex flex-wrap justify-center gap-2">
            {ALFABETO.map(letra => {
              const usada = letrasAdivinadas.includes(letra);
              const acierto = usada && palabraActual.includes(letra);
              return (
                <button
                  key={letra}
                  onClick={() => adivinarLetra(letra)}
                  disabled={usada}
                  className={`
                    w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-xl text-lg sm:text-xl font-bold transition-all
                    ${!usada ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200 active:scale-95' : ''}
                    ${acierto ? 'bg-emerald-400 text-white' : ''}
                    ${usada && !acierto ? 'bg-slate-200 text-slate-400 opacity-50' : ''}
                  `}
                >
                  {letra}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className={`p-6 rounded-3xl w-full text-center shadow-md ${estadoRonda === 'exito' ? 'bg-emerald-100' : 'bg-rose-100'}`}>
          <h3 className={`text-2xl font-black mb-4 ${estadoRonda === 'exito' ? 'text-emerald-700' : 'text-rose-700'}`}>
            {estadoRonda === 'exito' ? '¡Excelente! 🌟' : '¡Casi! 💫'}
          </h3>
          <p className="text-lg font-bold text-slate-700 mb-6">
            La palabra era: <span className="font-black text-indigo-600">{palabraActual}</span>
          </p>
          <button
            onClick={siguienteRonda}
            className={`py-3 px-8 rounded-2xl text-lg font-bold text-white shadow-md transition-transform hover:scale-105
              ${estadoRonda === 'exito' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-rose-500 hover:bg-rose-600'}`}
          >
            Siguiente Palabra ➡️
          </button>
        </div>
      )}
    </div>
  );
}
