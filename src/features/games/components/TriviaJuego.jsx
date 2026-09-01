import React, { useState } from 'react';

const datosPorDefecto = {
  titulo: 'Trivia: Mis Derechos',
  preguntas: [
    {
      pregunta: '¿Cuál es un derecho fundamental de todas las niñas?',
      opciones: [
        { texto: 'Ir a la escuela y aprender', correcta: true },
        { texto: 'Quedarse en casa sin estudiar', correcta: false },
        { texto: 'Solo jugar todo el día', correcta: false }
      ],
      explicacion: '¡Correcto! La educación es un derecho fundamental de todas las niñas y niños.'
    },
    {
      pregunta: '¿Qué significa la igualdad de género?',
      opciones: [
        { texto: 'Que los niños mandan', correcta: false },
        { texto: 'Que niñas y niños tienen los mismos derechos', correcta: true },
        { texto: 'Que solo las niñas tienen derechos', correcta: false }
      ],
      explicacion: 'La igualdad de género significa que todas las personas merecen las mismas oportunidades sin importar si son niña o niño.'
    },
    {
      pregunta: 'Si alguien te hace sentir incómoda, ¿qué debes hacer?',
      opciones: [
        { texto: 'Quedarte callada', correcta: false },
        { texto: 'Contarle a un adulto de confianza', correcta: true },
        { texto: 'Ignorar la situación', correcta: false }
      ],
      explicacion: 'Siempre debes hablar con un adulto de confianza cuando algo te incomoda. ¡Tu voz importa!'
    },
    {
      pregunta: '¿Quién fue Ada Lovelace?',
      opciones: [
        { texto: 'Una cantante famosa', correcta: false },
        { texto: 'La primera programadora de la historia', correcta: true },
        { texto: 'Una reina de Inglaterra', correcta: false }
      ],
      explicacion: 'Ada Lovelace fue una matemática brillante reconocida como la primera programadora. ¡Las mujeres siempre han sido parte de la ciencia!'
    },
    {
      pregunta: '¿Cuál de estas acciones promueve el respeto?',
      opciones: [
        { texto: 'Burlarse de una compañera', correcta: false },
        { texto: 'Escuchar a los demás con atención', correcta: true },
        { texto: 'Excluir a alguien del grupo', correcta: false }
      ],
      explicacion: 'Escuchar con atención demuestra respeto y empatía. ¡Todos merecemos ser escuchados!'
    }
  ]
};

export default function TriviaJuego({ datos, onFinalizar }) {
  const datosJuego = datos || datosPorDefecto;
  const [preguntaActual, setPreguntaActual] = useState(0);
  const [opcionSeleccionada, setOpcionSeleccionada] = useState(null);
  const [estaRespondido, setEstaRespondido] = useState(false);
  const [puntos, setPuntos] = useState(0);
  const [juegoTerminado, setJuegoTerminado] = useState(false);

  const pregunta = datosJuego.preguntas[preguntaActual];
  const totalPreguntas = datosJuego.preguntas.length;

  const manejarSeleccion = (index) => {
    if (!estaRespondido) {
      setOpcionSeleccionada(index);
    }
  };

  const comprobarRespuesta = () => {
    if (opcionSeleccionada === null) return;
    
    setEstaRespondido(true);
    if (pregunta.opciones[opcionSeleccionada].correcta) {
      setPuntos(puntos + 10);
    }
  };

  const siguientePregunta = () => {
    if (preguntaActual < totalPreguntas - 1) {
      setPreguntaActual(preguntaActual + 1);
      setOpcionSeleccionada(null);
      setEstaRespondido(false);
    } else {
      setJuegoTerminado(true);
    }
  };

  const finalizarJuego = () => {
    if (onFinalizar) {
      onFinalizar({ puntos, insignia: '⭐ Experta en Derechos' });
    }
  };

  if (juegoTerminado) {
    return (
      <div className="w-full max-w-2xl mx-auto bg-slate-50 p-6 rounded-3xl shadow-lg text-center">
        <h2 className="text-3xl font-black text-indigo-600 mb-6">¡Felicidades! 🎉</h2>
        <div className="text-6xl mb-6">🌟🏆🌟</div>
        <p className="text-xl font-bold text-slate-700 mb-2">Completaste la Trivia:</p>
        <p className="text-2xl font-bold text-emerald-600 mb-8">{datosJuego.titulo}</p>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm mb-8">
          <p className="text-lg text-slate-600 mb-2">Tu puntaje final es:</p>
          <p className="text-5xl font-black text-indigo-500">{puntos} puntos</p>
        </div>

        <button 
          onClick={finalizarJuego}
          className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl text-lg shadow-md transition-transform transform hover:scale-105"
        >
          Finalizar y Volver 🏠
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto bg-slate-50 p-6 rounded-3xl shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-black text-indigo-600">{datosJuego.titulo}</h2>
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
        <h3 className="text-xl font-bold text-slate-800 mb-6">{pregunta.pregunta}</h3>
        
        <div className="space-y-4">
          {pregunta.opciones.map((opcion, index) => {
            let botonClases = "w-full text-left p-4 rounded-2xl border-2 font-bold transition-all ";
            
            if (!estaRespondido) {
              if (opcionSeleccionada === index) {
                botonClases += "border-indigo-500 bg-indigo-50 text-indigo-700";
              } else {
                botonClases += "border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/50 text-slate-700";
              }
            } else {
              if (opcion.correcta) {
                botonClases += "border-emerald-500 bg-emerald-50 text-emerald-800";
              } else if (opcionSeleccionada === index && !opcion.correcta) {
                botonClases += "border-rose-500 bg-rose-50 text-rose-800";
              } else {
                botonClases += "border-slate-200 bg-slate-50 text-slate-400 opacity-75";
              }
            }

            return (
              <button
                key={index}
                onClick={() => manejarSeleccion(index)}
                disabled={estaRespondido}
                className={botonClases}
              >
                <div className="flex justify-between items-center">
                  <span>{opcion.texto}</span>
                  {estaRespondido && opcion.correcta && <span className="text-xl">✅</span>}
                  {estaRespondido && opcionSeleccionada === index && !opcion.correcta && <span className="text-xl">❌</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {estaRespondido && (
        <div className={`p-4 rounded-2xl mb-6 font-bold flex items-start gap-3 ${pregunta.opciones[opcionSeleccionada].correcta ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
          <span className="text-2xl mt-1">
            {pregunta.opciones[opcionSeleccionada].correcta ? '🌟' : '💡'}
          </span>
          <p>{pregunta.explicacion}</p>
        </div>
      )}

      <div className="flex justify-end">
        {!estaRespondido ? (
          <button
            onClick={comprobarRespuesta}
            disabled={opcionSeleccionada === null}
            className={`px-8 py-4 rounded-2xl font-bold text-lg transition-transform ${opcionSeleccionada !== null ? 'bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105 shadow-md' : 'bg-slate-300 text-slate-500 cursor-not-allowed'}`}
          >
            Comprobar 🔍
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
