import React, { useState, useEffect } from 'react';

const datosPorDefecto = {
  titulo: '📝 Completa la Frase',
  frases: [
    {
      texto: 'Todas las niñas tienen derecho a recibir _____ de calidad.',
      palabraCorrecta: 'educación',
      opciones: ['educación', 'castigo', 'silencio'],
      explicacion: 'La educación es un derecho fundamental que permite a las niñas desarrollar todo su potencial.'
    },
    {
      texto: 'La _____ significa que niñas y niños tienen las mismas oportunidades.',
      palabraCorrecta: 'igualdad',
      opciones: ['igualdad', 'diferencia', 'competencia'],
      explicacion: 'La igualdad de género asegura que todas las personas puedan alcanzar sus sueños.'
    },
    {
      texto: 'Cuando alguien me molesta, debo buscar _____ de un adulto.',
      palabraCorrecta: 'ayuda',
      opciones: ['venganza', 'ayuda', 'olvido'],
      explicacion: 'Pedir ayuda es un acto de valentía. Los adultos de confianza están para protegerte.'
    },
    {
      texto: 'El _____ es tratar a todas las personas con consideración.',
      palabraCorrecta: 'respeto',
      opciones: ['miedo', 'respeto', 'poder'],
      explicacion: 'El respeto es la base de una convivencia sana y armoniosa.'
    },
    {
      texto: 'Todas las personas nacemos libres y con la misma _____.',
      palabraCorrecta: 'dignidad',
      opciones: ['suerte', 'ropa', 'dignidad'],
      explicacion: 'La dignidad es un valor inherente a todo ser humano, sin distinción alguna.'
    }
  ]
};

export default function CompletarFrase({ datos, onFinalizar }) {
  const datosJuego = datos || datosPorDefecto;
  const [indiceActual, setIndiceActual] = useState(0);
  const [puntos, setPuntos] = useState(0);
  const [juegoTerminado, setJuegoTerminado] = useState(false);
  const [estadoRespuesta, setEstadoRespuesta] = useState(null); // 'correcta', 'incorrecta', null
  const [palabraSeleccionada, setPalabraSeleccionada] = useState(null);
  
  const fraseActual = datosJuego.frases[indiceActual];
  
  const manejarSeleccion = (palabra) => {
    if (estadoRespuesta === 'correcta') return; // Bloquear mientras muestra correcta
    
    setPalabraSeleccionada(palabra);
    
    if (palabra === fraseActual.palabraCorrecta) {
      setEstadoRespuesta('correcta');
      setPuntos(prev => prev + 10);
      
      setTimeout(() => {
        if (indiceActual < datosJuego.frases.length - 1) {
          setIndiceActual(prev => prev + 1);
          setEstadoRespuesta(null);
          setPalabraSeleccionada(null);
        } else {
          setJuegoTerminado(true);
        }
      }, 2500);
    } else {
      setEstadoRespuesta('incorrecta');
      setTimeout(() => {
        setEstadoRespuesta(null);
        setPalabraSeleccionada(null);
      }, 800);
    }
  };

  const manejarFinalizar = () => {
    if (onFinalizar) {
      onFinalizar({ puntos, insignia: '🌟 Completador de Frases' });
    }
  };

  if (juegoTerminado) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-white rounded-3xl shadow-xl max-w-2xl mx-auto border-4 border-indigo-100">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-3xl font-black text-indigo-700 mb-6 text-center">¡Juego Terminado!</h2>
        <div className="bg-slate-50 p-6 rounded-2xl w-full text-center mb-8">
          <p className="text-xl font-bold text-slate-700 mb-2">Puntuación Final</p>
          <p className="text-5xl font-black text-amber-500">{puntos}</p>
          <p className="text-slate-500 mt-2 font-medium">¡Excelente trabajo aprendiendo sobre tus derechos!</p>
        </div>
        <button 
          onClick={manejarFinalizar}
          className="bg-indigo-600 hover:bg-indigo-700 text-white py-4 px-8 rounded-2xl font-bold text-xl transition-all transform hover:scale-105 shadow-lg"
        >
          Continuar 🚀
        </button>
      </div>
    );
  }

  // Dividir la frase en antes y después del espacio
  const partesFrase = fraseActual.texto.split('_____');

  return (
    <div className="bg-slate-50 p-4 md:p-8 rounded-3xl max-w-3xl mx-auto shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-black text-indigo-800">{datosJuego.titulo}</h2>
        <div className="bg-indigo-100 px-4 py-2 rounded-xl">
          <span className="font-bold text-indigo-700">⭐ {puntos} pts</span>
        </div>
      </div>

      <div className="mb-6">
        <div className="flex justify-between text-sm font-bold text-slate-500 mb-2">
          <span>Pregunta {indiceActual + 1} de {datosJuego.frases.length}</span>
          <span>{Math.round(((indiceActual) / datosJuego.frases.length) * 100)}% Completado</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-3">
          <div 
            className="bg-indigo-500 h-3 rounded-full transition-all duration-500"
            style={{ width: `${((indiceActual) / datosJuego.frases.length) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="bg-white p-6 md:p-10 rounded-3xl shadow-md border border-slate-100 mb-8 min-h-64 flex flex-col justify-center">
        <p className="text-2xl md:text-3xl font-bold text-slate-700 leading-relaxed text-center">
          {partesFrase[0]}
          <span className={`
            inline-block min-w-32 mx-2 px-4 py-1 rounded-xl text-center border-b-4 transition-all duration-300
            ${estadoRespuesta === 'correcta' ? 'bg-emerald-100 border-emerald-500 text-emerald-700 shadow-sm' : 
              estadoRespuesta === 'incorrecta' ? 'bg-rose-100 border-rose-500 text-rose-700 animate-pulse' : 
              'bg-slate-100 border-slate-400 border-dashed text-slate-400'}
          `}>
            {estadoRespuesta === 'correcta' ? fraseActual.palabraCorrecta : 
             (palabraSeleccionada && estadoRespuesta === 'incorrecta') ? palabraSeleccionada : '?'}
          </span>
          {partesFrase[1]}
        </p>

        {estadoRespuesta === 'correcta' && (
          <div className="mt-8 bg-emerald-50 border border-emerald-200 p-4 rounded-2xl animate-fade-in">
            <p className="text-emerald-800 font-medium flex items-start">
              <span className="text-xl mr-2">💡</span>
              {fraseActual.explicacion}
            </p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {fraseActual.opciones.map((opcion, index) => {
          const isSelected = palabraSeleccionada === opcion;
          const isCorrect = isSelected && estadoRespuesta === 'correcta';
          const isWrong = isSelected && estadoRespuesta === 'incorrecta';
          
          return (
            <button
              key={index}
              onClick={() => manejarSeleccion(opcion)}
              disabled={estadoRespuesta === 'correcta'}
              className={`
                py-4 px-6 rounded-2xl font-bold text-xl transition-all duration-200 shadow-sm
                ${isCorrect ? 'bg-emerald-500 text-white shadow-emerald-200 scale-105' : 
                  isWrong ? 'bg-rose-500 text-white shadow-rose-200 translate-x-1' : 
                  'bg-white text-indigo-700 hover:bg-indigo-50 hover:shadow-md border-2 border-indigo-100 hover:border-indigo-300'}
                ${estadoRespuesta === 'correcta' && !isCorrect ? 'opacity-50' : ''}
              `}
            >
              {opcion}
              {isCorrect && ' ✅'}
              {isWrong && ' ❌'}
            </button>
          );
        })}
      </div>
    </div>
  );
}
