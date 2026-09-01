import React, { useState, useEffect, useCallback } from 'react';

const datosPorDefecto = {
  titulo: '📋 Ordena la Historia',
  historias: [
    {
      titulo: '¿Qué hacer si alguien te molesta?',
      pasos: [
        { id: 1, texto: 'Identificar que algo te hace sentir incómoda.', orden: 1 },
        { id: 2, texto: 'Decir con firmeza: "Eso no me gusta, por favor para."', orden: 2 },
        { id: 3, texto: 'Buscar a un adulto de confianza y contarle lo que pasó.', orden: 3 },
        { id: 4, texto: 'Juntos, encontrar una solución para que no vuelva a pasar.', orden: 4 }
      ],
      explicacion: '¡Muy bien! Estos son los pasos correctos para actuar ante una situación incómoda: identificar, expresar, buscar ayuda y resolver.'
    },
    {
      titulo: 'Pasos para resolver un conflicto con respeto',
      pasos: [
        { id: 1, texto: 'Escuchar con atención lo que dice la otra persona.', orden: 1 },
        { id: 2, texto: 'Expresar cómo te sientes sin gritar ni ofender.', orden: 2 },
        { id: 3, texto: 'Buscar juntos una solución que sea justa para todos.', orden: 3 },
        { id: 4, texto: 'Comprometerse a cumplir los acuerdos.', orden: 4 }
      ],
      explicacion: '¡Excelente! Resolver conflictos con respeto requiere escuchar, expresarse, negociar y comprometerse.'
    }
  ]
};

export default function OrdenarHistoria({ datos, onFinalizar }) {
  const datosJuego = datos || datosPorDefecto;
  const [historiaActual, setHistoriaActual] = useState(0);
  const [pasos, setPasos] = useState([]);
  const [comprobado, setComprobado] = useState(false);
  const [esCorrecto, setEsCorrecto] = useState(false);
  const [puntos, setPuntos] = useState(0);
  const [juegoTerminado, setJuegoTerminado] = useState(false);

  const inicializarHistoria = useCallback(() => {
    if (datosJuego.historias[historiaActual]) {
      const pasosOriginales = datosJuego.historias[historiaActual].pasos;
      // Shuffle but ensure it's not already in correct order
      let mezclados;
      let intentos = 0;
      do {
        mezclados = [...pasosOriginales].sort(() => Math.random() - 0.5);
        intentos++;
      } while (
        mezclados.every((p, i) => p.orden === i + 1) && 
        intentos < 10
      );
      
      setPasos(mezclados);
      setComprobado(false);
      setEsCorrecto(false);
    }
  }, [historiaActual, datosJuego.historias]);

  useEffect(() => {
    inicializarHistoria();
  }, [inicializarHistoria]);

  const moverPaso = (index, direccion) => {
    if (comprobado) return;
    const nuevosPasos = [...pasos];
    if (direccion === 'up' && index > 0) {
      [nuevosPasos[index - 1], nuevosPasos[index]] = [nuevosPasos[index], nuevosPasos[index - 1]];
    } else if (direccion === 'down' && index < nuevosPasos.length - 1) {
      [nuevosPasos[index + 1], nuevosPasos[index]] = [nuevosPasos[index], nuevosPasos[index + 1]];
    }
    setPasos(nuevosPasos);
  };

  const comprobarOrden = () => {
    setComprobado(true);
    let correctos = 0;
    pasos.forEach((p, i) => {
      if (p.orden === i + 1) correctos++;
    });
    
    if (correctos === pasos.length) {
      setEsCorrecto(true);
      setPuntos(prev => prev + 50); // 50 points per story
    } else {
      setEsCorrecto(false);
    }
  };

  const reintentar = () => {
    setComprobado(false);
    setEsCorrecto(false);
  };

  const siguienteHistoria = () => {
    if (historiaActual < datosJuego.historias.length - 1) {
      setHistoriaActual(prev => prev + 1);
    } else {
      setJuegoTerminado(true);
    }
  };

  const finalizarJuego = () => {
    if (onFinalizar) {
      onFinalizar({ puntos, insignia: puntos >= 100 ? '🏅 Maestra del Orden' : '🌟 Aprendiz de Orden' });
    }
  };

  if (juegoTerminado) {
    return (
      <div className="bg-slate-50 min-h-[400px] flex items-center justify-center p-6 rounded-3xl">
        <div className="bg-white p-8 rounded-3xl shadow-xl text-center max-w-md w-full border-4 border-indigo-200">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-3xl font-black text-indigo-700 mb-4">¡Juego Completado!</h2>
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

  const historia = datosJuego.historias[historiaActual];

  return (
    <div className="bg-slate-50 min-h-[500px] p-6 rounded-3xl flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl md:text-3xl font-black text-indigo-800">{datosJuego.titulo}</h1>
        <div className="bg-indigo-100 px-4 py-2 rounded-2xl text-indigo-800 font-bold shadow-sm">
          Puntos: ⭐ {puntos}
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-md border-2 border-slate-100 flex-grow">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-slate-700">{historia.titulo}</h2>
          <span className="bg-slate-100 text-slate-500 font-bold px-3 py-1 rounded-xl text-sm">
            Historia {historiaActual + 1} de {datosJuego.historias.length}
          </span>
        </div>

        <p className="text-slate-600 mb-6 italic">Ordena los pasos cronológicamente usando las flechas.</p>

        <div className="space-y-3 mb-8">
          {pasos.map((paso, index) => {
            let bgColor = "bg-white border-slate-200";
            if (comprobado) {
              bgColor = paso.orden === index + 1 
                ? "bg-emerald-50 border-emerald-400" 
                : "bg-rose-50 border-rose-400";
            }

            return (
              <div 
                key={paso.id}
                className={`flex items-center p-3 rounded-2xl border-2 shadow-sm transition-all duration-300 ${bgColor}`}
              >
                <div className="flex flex-col gap-1 mr-4">
                  <button 
                    onClick={() => moverPaso(index, 'up')}
                    disabled={index === 0 || comprobado}
                    className={`p-2 rounded-xl transition-colors ${index === 0 || comprobado ? 'text-slate-300 cursor-not-allowed' : 'text-indigo-500 hover:bg-indigo-100 active:bg-indigo-200'}`}
                    aria-label="Subir"
                  >
                    ▲
                  </button>
                  <div className="text-center font-bold text-slate-400 text-sm">
                    {index + 1}
                  </div>
                  <button 
                    onClick={() => moverPaso(index, 'down')}
                    disabled={index === pasos.length - 1 || comprobado}
                    className={`p-2 rounded-xl transition-colors ${index === pasos.length - 1 || comprobado ? 'text-slate-300 cursor-not-allowed' : 'text-indigo-500 hover:bg-indigo-100 active:bg-indigo-200'}`}
                    aria-label="Bajar"
                  >
                    ▼
                  </button>
                </div>
                
                <div className="flex-1">
                  <p className="text-lg font-bold text-slate-700">{paso.texto}</p>
                </div>

                {comprobado && (
                  <div className="ml-4 text-2xl">
                    {paso.orden === index + 1 ? '✅' : '❌'}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {!comprobado ? (
          <button 
            onClick={comprobarOrden}
            className="w-full py-4 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xl rounded-2xl shadow-md transition-all active:scale-95"
          >
            Comprobar Orden 🔍
          </button>
        ) : (
          <div className="space-y-4 animate-fade-in-up">
            {esCorrecto ? (
              <div className="bg-emerald-100 border-2 border-emerald-400 p-4 rounded-2xl text-emerald-800">
                <p className="font-bold text-lg mb-2">¡Excelente! 🌟</p>
                <p>{historia.explicacion}</p>
              </div>
            ) : (
              <div className="bg-rose-100 border-2 border-rose-400 p-4 rounded-2xl text-rose-800">
                <p className="font-bold text-lg">Algunos pasos no están en el orden correcto. ¡Inténtalo de nuevo! 💪</p>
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
                  onClick={siguienteHistoria}
                  className="flex-1 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xl rounded-2xl shadow-md transition-all active:scale-95"
                >
                  Siguiente ➡️
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
