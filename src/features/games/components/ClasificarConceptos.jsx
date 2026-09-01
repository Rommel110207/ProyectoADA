import React, { useState, useEffect } from 'react';

const datosPorDefecto = {
  titulo: '🗂️ Clasifica los Conceptos',
  categorias: ['✅ Es un Derecho', '❌ No es un Derecho'],
  elementos: [
    { texto: 'Ir a la escuela sin importar si eres niña o niño', categoriaCorrecta: '✅ Es un Derecho' },
    { texto: 'Obligar a alguien a hacer algo que no quiere', categoriaCorrecta: '❌ No es un Derecho' },
    { texto: 'Expresar tu opinión libremente', categoriaCorrecta: '✅ Es un Derecho' },
    { texto: 'Burlarse de alguien por su apariencia', categoriaCorrecta: '❌ No es un Derecho' },
    { texto: 'Recibir atención médica cuando estás enferma', categoriaCorrecta: '✅ Es un Derecho' },
    { texto: 'Excluir a una compañera del grupo', categoriaCorrecta: '❌ No es un Derecho' },
    { texto: 'Jugar y divertirte en el recreo', categoriaCorrecta: '✅ Es un Derecho' },
    { texto: 'Tomar las cosas de otros sin permiso', categoriaCorrecta: '❌ No es un Derecho' }
  ]
};

export default function ClasificarConceptos({ datos, onFinalizar }) {
  const datosJuego = datos || datosPorDefecto;
  
  const [elementosPendientes, setElementosPendientes] = useState([]);
  const [elementosClasificados, setElementosClasificados] = useState({});
  const [puntos, setPuntos] = useState(0);
  const [juegoTerminado, setJuegoTerminado] = useState(false);
  const [animacionError, setAnimacionError] = useState(false);

  useEffect(() => {
    // Mezclar los elementos al iniciar
    const mezclados = [...datosJuego.elementos].sort(() => Math.random() - 0.5);
    setElementosPendientes(mezclados);
    
    // Inicializar el estado de clasificados para cada categoría
    const iniciales = {};
    datosJuego.categorias.forEach(cat => {
      iniciales[cat] = [];
    });
    setElementosClasificados(iniciales);
  }, [datosJuego]);

  const clasificarElemento = (categoria) => {
    if (elementosPendientes.length === 0 || animacionError) return;

    const elementoActual = elementosPendientes[0];

    if (elementoActual.categoriaCorrecta === categoria) {
      // Correcto
      setPuntos(prev => prev + 10);
      
      setElementosClasificados(prev => ({
        ...prev,
        [categoria]: [...prev[categoria], elementoActual]
      }));
      
      const nuevosPendientes = elementosPendientes.slice(1);
      setElementosPendientes(nuevosPendientes);
      
      if (nuevosPendientes.length === 0) {
        setTimeout(() => setJuegoTerminado(true), 500);
      }
    } else {
      // Incorrecto
      setAnimacionError(true);
      setTimeout(() => setAnimacionError(false), 500);
    }
  };

  const finalizarJuego = () => {
    if (onFinalizar) {
      const maxPuntos = datosJuego.elementos.length * 10;
      onFinalizar({ 
        puntos, 
        insignia: puntos === maxPuntos ? '🏆 Experta en Derechos' : '⭐ Clasificadora Inteligente' 
      });
    }
  };

  if (juegoTerminado) {
    return (
      <div className="bg-slate-50 min-h-[400px] flex items-center justify-center p-6 rounded-3xl">
        <div className="bg-white p-8 rounded-3xl shadow-xl text-center max-w-md w-full border-4 border-indigo-200">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-3xl font-black text-indigo-700 mb-4">¡Clasificación Completa!</h2>
          <p className="text-xl font-bold text-slate-700 mb-6">Puntaje final: <span className="text-emerald-500">{puntos}</span> puntos</p>
          <button 
            onClick={finalizarJuego}
            className="w-full py-4 px-6 bg-indigo-600 hover:bg-indigo-700 text-white text-xl font-bold rounded-2xl shadow-lg transition-transform transform hover:scale-105 active:scale-95"
          >
            Continuar 🚀
          </button>
        </div>
      </div>
    );
  }

  const progreso = datosJuego.elementos.length - elementosPendientes.length;
  const elementoActual = elementosPendientes[0];

  return (
    <div className="bg-slate-50 min-h-[500px] p-4 md:p-6 rounded-3xl flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h1 className="text-2xl md:text-3xl font-black text-indigo-800 text-center sm:text-left">{datosJuego.titulo}</h1>
        <div className="flex gap-4">
          <div className="bg-indigo-100 px-4 py-2 rounded-2xl text-indigo-800 font-bold shadow-sm">
            Progreso: {progreso}/{datosJuego.elementos.length}
          </div>
          <div className="bg-emerald-100 px-4 py-2 rounded-2xl text-emerald-800 font-bold shadow-sm">
            ⭐ {puntos}
          </div>
        </div>
      </div>

      {/* Categorías (Buzones) */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        {datosJuego.categorias.map(cat => (
          <div key={cat} className="bg-white border-4 border-indigo-100 rounded-3xl p-4 flex flex-col items-center justify-center min-h-[100px]">
            <h3 className="font-black text-lg md:text-xl text-slate-700 text-center mb-2">{cat}</h3>
            <div className="flex flex-wrap justify-center gap-1">
              {elementosClasificados[cat]?.map((_, i) => (
                <div key={i} className="w-3 h-3 md:w-4 md:h-4 rounded-full bg-indigo-400"></div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Área Principal - Tarjeta a clasificar */}
      <div className="flex-grow flex flex-col items-center justify-center bg-white rounded-3xl border-2 border-slate-100 p-6 md:p-10 shadow-sm mb-6 relative overflow-hidden">
        {elementoActual ? (
          <div 
            className={`bg-indigo-50 border-4 border-indigo-200 p-6 md:p-8 rounded-3xl shadow-lg max-w-lg w-full transform transition-all duration-300 ${animacionError ? 'animate-[shake_0.5s_ease-in-out]' : 'scale-100'} ${animacionError ? 'border-rose-400 bg-rose-50' : ''}`}
            style={
              animacionError 
                ? { animation: 'shake 0.5s cubic-bezier(.36,.07,.19,.97) both' } 
                : {}
            }
          >
            <style>{`
              @keyframes shake {
                10%, 90% { transform: translate3d(-1px, 0, 0); }
                20%, 80% { transform: translate3d(2px, 0, 0); }
                30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
                40%, 60% { transform: translate3d(4px, 0, 0); }
              }
            `}</style>
            <p className="text-xl md:text-3xl font-black text-indigo-900 text-center leading-snug">
              "{elementoActual.texto}"
            </p>
          </div>
        ) : (
          <p className="text-2xl font-bold text-slate-400">¡Todo clasificado!</p>
        )}
      </div>

      {/* Botones de Clasificación */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {datosJuego.categorias.map(cat => (
          <button
            key={cat}
            onClick={() => clasificarElemento(cat)}
            disabled={!elementoActual || animacionError}
            className="py-4 md:py-6 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:transform-none text-white font-black text-xl md:text-2xl rounded-2xl shadow-md transition-all active:scale-95"
          >
            {cat}
          </button>
        ))}
      </div>
    </div>
  );
}
