import React, { useState, useEffect, useCallback } from 'react';

const datosPorDefecto = {
  titulo: '🔗 Empareja los Conceptos',
  parejas: [
    {
      concepto: 'Derecho a la educación',
      definicion: 'Todas las niñas pueden ir a la escuela'
    },
    {
      concepto: 'Igualdad de género',
      definicion: 'Niñas y niños tienen las mismas oportunidades'
    },
    {
      concepto: 'Respeto',
      definicion: 'Tratar a los demás con consideración'
    },
    {
      concepto: 'Empatía',
      definicion: 'Entender cómo se sienten los demás'
    },
    {
      concepto: 'Valentía',
      definicion: 'Defender lo correcto aunque sea difícil'
    }
  ]
};

// Función para mezclar arreglos
const shuffleArray = (array) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export default function EmparejarConceptos({ datos, onFinalizar }) {
  const datosJuego = datos || datosPorDefecto;
  
  const [conceptos, setConceptos] = useState([]);
  const [definiciones, setDefiniciones] = useState([]);
  
  const [seleccionConcepto, setSeleccionConcepto] = useState(null);
  const [seleccionDefinicion, setSeleccionDefinicion] = useState(null);
  
  const [parejasEncontradas, setParejasEncontradas] = useState([]);
  const [intentos, setIntentos] = useState(0);
  const [errorFlash, setErrorFlash] = useState(false);
  const [puntos, setPuntos] = useState(0);

  // Inicializar juego
  useEffect(() => {
    const conceptosMapeados = datosJuego.parejas.map((p, i) => ({ id: i, texto: p.concepto }));
    const definicionesMapeadas = datosJuego.parejas.map((p, i) => ({ id: i, texto: p.definicion }));
    
    setConceptos(conceptosMapeados);
    setDefiniciones(shuffleArray(definicionesMapeadas));
  }, [datosJuego]);

  const verificarPareja = useCallback(() => {
    if (seleccionConcepto !== null && seleccionDefinicion !== null) {
      setIntentos(prev => prev + 1);
      
      if (seleccionConcepto === seleccionDefinicion) {
        // Correcto
        setParejasEncontradas(prev => [...prev, seleccionConcepto]);
        setPuntos(prev => prev + 20);
        setSeleccionConcepto(null);
        setSeleccionDefinicion(null);
      } else {
        // Incorrecto
        setErrorFlash(true);
        setTimeout(() => {
          setErrorFlash(false);
          setSeleccionConcepto(null);
          setSeleccionDefinicion(null);
        }, 800);
      }
    }
  }, [seleccionConcepto, seleccionDefinicion]);

  // Efecto para verificar cuando ambas selecciones están hechas
  useEffect(() => {
    verificarPareja();
  }, [seleccionConcepto, seleccionDefinicion, verificarPareja]);

  const manejarFinalizar = () => {
    if (onFinalizar) {
      onFinalizar({ puntos, insignia: '🔗 Experto en Conexiones' });
    }
  };

  const juegoTerminado = parejasEncontradas.length === datosJuego.parejas.length && parejasEncontradas.length > 0;

  if (juegoTerminado) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-white rounded-3xl shadow-xl max-w-2xl mx-auto border-4 border-indigo-100">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-3xl font-black text-indigo-700 mb-6 text-center">¡Todas las parejas encontradas!</h2>
        <div className="bg-slate-50 p-6 rounded-2xl w-full text-center mb-8 flex flex-col md:flex-row gap-4 justify-around">
          <div>
            <p className="text-lg font-bold text-slate-500 mb-1">Puntos</p>
            <p className="text-4xl font-black text-amber-500">{puntos}</p>
          </div>
          <div>
            <p className="text-lg font-bold text-slate-500 mb-1">Intentos</p>
            <p className="text-4xl font-black text-indigo-500">{intentos}</p>
          </div>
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

  return (
    <div className="bg-slate-50 p-4 md:p-8 rounded-3xl max-w-5xl mx-auto shadow-sm">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <h2 className="text-2xl font-black text-indigo-800">{datosJuego.titulo}</h2>
        <div className="flex gap-4">
          <div className="bg-indigo-100 px-4 py-2 rounded-xl">
            <span className="font-bold text-indigo-700">⭐ {puntos} pts</span>
          </div>
          <div className="bg-white px-4 py-2 rounded-xl border border-slate-200">
            <span className="font-bold text-slate-600">Parejas: {parejasEncontradas.length}/{datosJuego.parejas.length}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Columna Conceptos (Izquierda) */}
        <div className="flex flex-col gap-4">
          <h3 className="text-xl font-bold text-slate-700 mb-2 text-center bg-indigo-50 py-2 rounded-xl border border-indigo-100">Concepto</h3>
          {conceptos.map((item) => {
            const isMatched = parejasEncontradas.includes(item.id);
            const isSelected = seleccionConcepto === item.id;
            const isError = isSelected && errorFlash;
            
            return (
              <button
                key={`c-${item.id}`}
                onClick={() => !isMatched && setSeleccionConcepto(item.id)}
                disabled={isMatched || (errorFlash && !isSelected)}
                className={`
                  p-5 rounded-2xl font-bold text-lg text-left transition-all duration-300 shadow-sm border-2
                  ${isMatched ? 'bg-emerald-50 border-emerald-200 text-emerald-700 opacity-60 cursor-not-allowed' : 
                    isError ? 'bg-rose-100 border-rose-500 text-rose-700 animate-pulse' :
                    isSelected ? 'bg-indigo-100 border-indigo-500 text-indigo-800 shadow-md scale-105 z-10' : 
                    'bg-white border-slate-200 text-slate-700 hover:border-indigo-300 hover:shadow-md'}
                `}
              >
                <div className="flex items-center justify-between">
                  <span>{item.texto}</span>
                  {isMatched && <span className="text-emerald-500">✅</span>}
                </div>
              </button>
            );
          })}
        </div>

        {/* Columna Definiciones (Derecha) */}
        <div className="flex flex-col gap-4">
          <h3 className="text-xl font-bold text-slate-700 mb-2 text-center bg-amber-50 py-2 rounded-xl border border-amber-100">Definición</h3>
          {definiciones.map((item) => {
            const isMatched = parejasEncontradas.includes(item.id);
            const isSelected = seleccionDefinicion === item.id;
            const isError = isSelected && errorFlash;
            
            return (
              <button
                key={`d-${item.id}`}
                onClick={() => !isMatched && setSeleccionDefinicion(item.id)}
                disabled={isMatched || (errorFlash && !isSelected)}
                className={`
                  p-5 rounded-2xl font-medium text-lg text-left transition-all duration-300 shadow-sm border-2
                  ${isMatched ? 'bg-emerald-50 border-emerald-200 text-emerald-700 opacity-60 cursor-not-allowed' : 
                    isError ? 'bg-rose-100 border-rose-500 text-rose-700 animate-pulse' :
                    isSelected ? 'bg-amber-100 border-amber-500 text-amber-800 shadow-md scale-105 z-10' : 
                    'bg-white border-slate-200 text-slate-700 hover:border-amber-300 hover:shadow-md'}
                `}
              >
                <div className="flex items-center justify-between">
                  <span>{item.texto}</span>
                  {isMatched && <span className="text-emerald-500">✅</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
