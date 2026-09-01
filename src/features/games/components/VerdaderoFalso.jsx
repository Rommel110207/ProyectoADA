import React, { useState } from 'react';

const datosPorDefecto = {
  titulo: '¿Verdadero o Falso?',
  afirmaciones: [
    {
      texto: 'Las niñas tienen el mismo derecho a estudiar que los niños.',
      esVerdadero: true,
      explicacion: '¡Verdadero! La educación es un derecho universal para todas y todos.'
    },
    {
      texto: 'Solo los niños pueden ser líderes en la escuela.',
      esVerdadero: false,
      explicacion: '¡Falso! Cualquier persona puede ser líder, sin importar su género.'
    },
    {
      texto: 'Está bien burlarse de alguien por ser diferente.',
      esVerdadero: false,
      explicacion: '¡Falso! Todos merecemos respeto. La diversidad nos hace más fuertes.'
    },
    {
      texto: 'Las mujeres han contribuido enormemente a la ciencia y la tecnología.',
      esVerdadero: true,
      explicacion: '¡Verdadero! Desde Marie Curie hasta mujeres programadoras como Ada Lovelace, las mujeres han transformado el mundo.'
    },
    {
      texto: 'Si ves que molestan a una compañera, lo mejor es no decir nada.',
      esVerdadero: false,
      explicacion: '¡Falso! Si ves una situación de acoso, debes buscar ayuda de un adulto. ¡Ser valiente es actuar!'
    }
  ]
};

export default function VerdaderoFalso({ datos, onFinalizar }) {
  const datosJuego = datos || datosPorDefecto;
  const [indiceActual, setIndiceActual] = useState(0);
  const [estaRespondido, setEstaRespondido] = useState(false);
  const [respuestaUsuario, setRespuestaUsuario] = useState(null);
  const [puntos, setPuntos] = useState(0);
  const [racha, setRacha] = useState(0);
  const [juegoTerminado, setJuegoTerminado] = useState(false);

  const afirmacion = datosJuego.afirmaciones[indiceActual];
  const totalAfirmaciones = datosJuego.afirmaciones.length;

  const responder = (seleccion) => {
    if (estaRespondido) return;

    setRespuestaUsuario(seleccion);
    setEstaRespondido(true);

    const esCorrecta = seleccion === afirmacion.esVerdadero;
    
    if (esCorrecta) {
      setPuntos((prev) => prev + 10 + (racha * 5)); // Bonus por racha
      setRacha((prev) => prev + 1);
    } else {
      setRacha(0);
    }
  };

  const siguienteAfirmacion = () => {
    if (indiceActual < totalAfirmaciones - 1) {
      setIndiceActual(indiceActual + 1);
      setEstaRespondido(false);
      setRespuestaUsuario(null);
    } else {
      setJuegoTerminado(true);
    }
  };

  const finalizarJuego = () => {
    if (onFinalizar) {
      onFinalizar({ puntos, insignia: '💜 Detective de la Verdad' });
    }
  };

  if (juegoTerminado) {
    return (
      <div className="w-full max-w-2xl mx-auto bg-slate-50 p-6 rounded-3xl shadow-lg text-center">
        <h2 className="text-3xl font-black text-indigo-600 mb-6">¡Gran Trabajo! 🎊</h2>
        <div className="text-6xl mb-6">💜🕵️‍♀️💜</div>
        <p className="text-xl font-bold text-slate-700 mb-2">Completaste:</p>
        <p className="text-2xl font-bold text-emerald-600 mb-8">{datosJuego.titulo}</p>
        
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <p className="text-lg text-slate-600 mb-2">Puntaje</p>
            <p className="text-4xl font-black text-indigo-500">{puntos}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <p className="text-lg text-slate-600 mb-2">Mejor Racha</p>
            <p className="text-4xl font-black text-amber-500">🔥 {racha}</p>
          </div>
        </div>

        <button 
          onClick={finalizarJuego}
          className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl text-lg shadow-md transition-transform transform hover:scale-105"
        >
          Finalizar Juego 🎯
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto bg-slate-50 p-6 rounded-3xl shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-black text-indigo-600">{datosJuego.titulo}</h2>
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
            "{afirmacion.texto}"
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <button
          onClick={() => responder(true)}
          disabled={estaRespondido}
          className={`p-6 rounded-3xl border-4 font-black text-2xl transition-all transform flex flex-col items-center justify-center gap-2 ${
            !estaRespondido
              ? 'border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 hover:scale-105'
              : estaRespondido && afirmacion.esVerdadero
              ? 'border-emerald-500 bg-emerald-500 text-white'
              : estaRespondido && respuestaUsuario === true && !afirmacion.esVerdadero
              ? 'border-rose-500 bg-rose-100 text-rose-500 opacity-50'
              : 'border-slate-200 bg-slate-100 text-slate-400 opacity-50'
          }`}
        >
          <span className="text-5xl">✅</span>
          VERDADERO
        </button>

        <button
          onClick={() => responder(false)}
          disabled={estaRespondido}
          className={`p-6 rounded-3xl border-4 font-black text-2xl transition-all transform flex flex-col items-center justify-center gap-2 ${
            !estaRespondido
              ? 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 hover:scale-105'
              : estaRespondido && !afirmacion.esVerdadero
              ? 'border-emerald-500 bg-emerald-500 text-white'
              : estaRespondido && respuestaUsuario === false && afirmacion.esVerdadero
              ? 'border-rose-500 bg-rose-100 text-rose-500 opacity-50'
              : 'border-slate-200 bg-slate-100 text-slate-400 opacity-50'
          }`}
        >
          <span className="text-5xl">❌</span>
          FALSO
        </button>
      </div>

      {estaRespondido && (
        <div className={`p-5 rounded-2xl mb-6 font-bold flex flex-col gap-2 ${
          respuestaUsuario === afirmacion.esVerdadero ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'
        }`}>
          <div className="flex items-center gap-2 text-xl">
            {respuestaUsuario === afirmacion.esVerdadero ? '🌟 ¡Bien hecho!' : '💡 ¡Aprende algo nuevo!'}
          </div>
          <p className="text-lg">{afirmacion.explicacion}</p>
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
