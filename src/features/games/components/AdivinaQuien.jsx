import React, { useState, useEffect, useCallback } from 'react';

const datosPorDefecto = {
  titulo: '🔎 ¿Adivina Quién?',
  personajes: [
    {
      nombre: 'Ada Lovelace',
      pistas: [
        'Nació en Inglaterra en 1815.',
        'Su madre fue una matemática que la educó en ciencias.',
        'Trabajó con Charles Babbage en una máquina de calcular.',
        'Es reconocida como la primera programadora de la historia.'
      ],
      bio: 'Ada Lovelace fue una matemática y escritora británica. Creó el primer algoritmo destinado a ser procesado por una máquina, convirtiéndola en la primera programadora del mundo. 💜',
      opciones: ['Marie Curie', 'Ada Lovelace', 'Frida Kahlo', 'Malala Yousafzai']
    },
    {
      nombre: 'Malala Yousafzai',
      pistas: [
        'Nació en Pakistán en 1997.',
        'Desde muy joven luchó por el derecho de las niñas a estudiar.',
        'Recibió un Premio Nobel de la Paz siendo adolescente.',
        'Sobrevivió a un ataque y siguió defendiendo la educación.'
      ],
      bio: 'Malala Yousafzai es una activista pakistaní que a los 17 años se convirtió en la persona más joven en recibir el Premio Nobel de la Paz por su lucha a favor de la educación de las niñas. 📚',
      opciones: ['Rigoberta Menchú', 'Malala Yousafzai', 'Rosa Parks', 'Marie Curie']
    },
    {
      nombre: 'Marie Curie',
      pistas: [
        'Nació en Polonia en 1867.',
        'Fue la primera mujer en ganar un Premio Nobel.',
        'Descubrió dos elementos químicos: el polonio y el radio.',
        'Ganó dos Premios Nobel en dos ciencias diferentes (Física y Química).'
      ],
      bio: 'Marie Curie fue una científica pionera que rompió barreras en un mundo dominado por hombres. Sus descubrimientos sobre la radiactividad cambiaron la ciencia y la medicina para siempre. ⚗️',
      opciones: ['Ada Lovelace', 'Frida Kahlo', 'Marie Curie', 'Juana de Arco']
    },
    {
      nombre: 'Frida Kahlo',
      pistas: [
        'Nació en México en 1907.',
        'Superó una enfermedad y un grave accidente que marcaron su vida.',
        'Es famosa por sus autorretratos llenos de color y simbolismo.',
        'Se convirtió en un símbolo de fortaleza y orgullo latinoamericano.'
      ],
      bio: 'Frida Kahlo fue una pintora mexicana que transformó su dolor en arte. Su obra celebra la identidad, la cultura y la fuerza de las mujeres latinoamericanas. 🎨',
      opciones: ['Frida Kahlo', 'Gabriela Mistral', 'Sor Juana Inés', 'Violeta Parra']
    }
  ]
};

export default function AdivinaQuien({ datos, onFinalizar }) {
  const datosJuego = datos || datosPorDefecto;
  
  const [indicePersonaje, setIndicePersonaje] = useState(0);
  const [pistasMostradas, setPistasMostradas] = useState(1);
  const [puntos, setPuntos] = useState(0);
  const [estadoJuego, setEstadoJuego] = useState('jugando'); // jugando, resuelto, finalizado
  const [opcionSeleccionada, setOpcionSeleccionada] = useState(null);
  const [esCorrecto, setEsCorrecto] = useState(null);

  const personajeActual = datosJuego.personajes[indicePersonaje];
  const maxPistas = personajeActual?.pistas.length || 4;

  const calcularPuntosDisponibles = useCallback(() => {
    switch(pistasMostradas) {
      case 1: return 100;
      case 2: return 75;
      case 3: return 50;
      case 4: return 25;
      default: return 25;
    }
  }, [pistasMostradas]);

  const pedirPista = () => {
    if (pistasMostradas < maxPistas) {
      setPistasMostradas(prev => prev + 1);
    }
  };

  const adivinar = (opcion) => {
    setOpcionSeleccionada(opcion);
    const correcto = opcion === personajeActual.nombre;
    setEsCorrecto(correcto);
    
    if (correcto) {
      setPuntos(prev => prev + calcularPuntosDisponibles());
    }
    
    setEstadoJuego('resuelto');
  };

  const siguientePersonaje = () => {
    if (indicePersonaje < datosJuego.personajes.length - 1) {
      setIndicePersonaje(prev => prev + 1);
      setPistasMostradas(1);
      setOpcionSeleccionada(null);
      setEsCorrecto(null);
      setEstadoJuego('jugando');
    } else {
      setEstadoJuego('finalizado');
    }
  };

  const finalizarJuego = () => {
    const insignia = puntos >= datosJuego.personajes.length * 75 ? 'Detective Brillante 🕵️‍♀️' : 'Investigadora Curiosa 🔍';
    if (onFinalizar) {
      onFinalizar({ puntos, insignia });
    }
  };

  if (estadoJuego === 'finalizado') {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center bg-slate-50 rounded-3xl p-8 text-center max-w-2xl mx-auto shadow-lg border-4 border-indigo-200">
        <h2 className="text-4xl font-black text-indigo-600 mb-6">¡Juego Completado! 🎉</h2>
        <div className="bg-white rounded-2xl p-6 shadow-md mb-8 w-full">
          <p className="text-2xl font-bold text-slate-700 mb-4">Tu puntuación final:</p>
          <div className="text-6xl font-black text-amber-500 mb-4">{puntos} 🌟</div>
          <p className="text-lg text-slate-600 font-medium">
            ¡Excelente trabajo descubriendo a estas mujeres increíbles!
          </p>
        </div>
        <button 
          onClick={finalizarJuego}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-8 rounded-full text-xl shadow-lg transition-transform transform hover:scale-105"
        >
          Finalizar y Guardar Puntos ✅
        </button>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-[500px] rounded-3xl p-6 md:p-8 max-w-3xl mx-auto shadow-xl border-2 border-indigo-100 flex flex-col">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        <h2 className="text-2xl md:text-3xl font-black text-indigo-700 mb-4 md:mb-0">
          {datosJuego.titulo}
        </h2>
        <div className="flex gap-4">
          <div className="bg-indigo-100 text-indigo-800 font-bold py-2 px-4 rounded-xl flex items-center gap-2">
            <span>Mujer {indicePersonaje + 1} de {datosJuego.personajes.length}</span>
          </div>
          <div className="bg-amber-100 text-amber-800 font-bold py-2 px-4 rounded-xl flex items-center gap-2">
            <span>⭐ {puntos} pts</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:flex-row gap-6">
        
        {/* Left Column: Avatar & Puntos */}
        <div className="md:w-1/3 flex flex-col items-center">
          <div className={`w-40 h-40 rounded-full flex items-center justify-center text-7xl mb-4 shadow-inner transition-colors duration-500 ${estadoJuego === 'resuelto' ? 'bg-indigo-100 border-4 border-indigo-300' : 'bg-slate-200 border-4 border-slate-300'}`}>
            {estadoJuego === 'resuelto' ? '🌟' : '❓'}
          </div>
          
          {estadoJuego === 'jugando' && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold py-3 px-6 rounded-2xl text-center w-full">
              <div className="text-sm uppercase tracking-wide opacity-80 mb-1">Valor actual</div>
              <div className="text-3xl font-black">{calcularPuntosDisponibles()} pts</div>
            </div>
          )}
        </div>

        {/* Right Column: Pistas & Acciones */}
        <div className="md:w-2/3 flex flex-col">
          {/* Pistas Area */}
          <div className="flex flex-col gap-3 mb-6 bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex-1 h-64 overflow-y-auto">
            {personajeActual.pistas.slice(0, pistasMostradas).map((pista, index) => (
              <div key={index} className="flex gap-3 items-start animate-fade-in-up">
                <div className="bg-indigo-100 text-indigo-600 rounded-full w-8 h-8 flex items-center justify-center font-bold shrink-0 mt-1">
                  {index + 1}
                </div>
                <div className="bg-indigo-50 text-slate-700 py-3 px-4 rounded-2xl rounded-tl-sm text-lg font-medium">
                  {pista}
                </div>
              </div>
            ))}
          </div>

          {/* Opciones / Resultados */}
          {estadoJuego === 'jugando' ? (
            <div className="flex flex-col gap-4">
              {pistasMostradas < maxPistas && (
                <button 
                  onClick={pedirPista}
                  className="bg-amber-100 hover:bg-amber-200 text-amber-800 font-bold py-3 px-6 rounded-2xl text-lg flex justify-center items-center gap-2 transition-colors border-2 border-amber-300 border-dashed"
                >
                  💡 Dame otra pista (-25 pts)
                </button>
              )}
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                {personajeActual.opciones.map((opcion, index) => (
                  <button
                    key={index}
                    onClick={() => adivinar(opcion)}
                    className="bg-white hover:bg-indigo-50 text-slate-700 font-bold py-4 px-4 rounded-2xl border-2 border-indigo-100 hover:border-indigo-400 transition-all shadow-sm text-lg"
                  >
                    {opcion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className={`p-6 rounded-2xl shadow-md ${esCorrecto ? 'bg-emerald-100 border-2 border-emerald-300' : 'bg-rose-100 border-2 border-rose-300'} animate-fade-in`}>
              <div className="text-center mb-4">
                <h3 className={`text-2xl font-black ${esCorrecto ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {esCorrecto ? '¡Correcto! 🎉' : '¡Incorrecto! ❌'}
                </h3>
                {!esCorrecto && (
                  <p className="text-lg text-rose-600 font-medium mt-1">
                    Era {personajeActual.nombre}
                  </p>
                )}
                {esCorrecto && (
                  <p className="text-lg text-emerald-600 font-bold mt-1">
                    ¡Ganaste {calcularPuntosDisponibles()} puntos!
                  </p>
                )}
              </div>
              
              <div className="bg-white/80 p-4 rounded-xl text-slate-800 font-medium leading-relaxed mb-6">
                {personajeActual.bio}
              </div>
              
              <button
                onClick={siguientePersonaje}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-6 rounded-2xl text-xl shadow-md transition-colors"
              >
                {indicePersonaje < datosJuego.personajes.length - 1 ? 'Siguiente Personaje ➡️' : 'Ver Resultados 🏆'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
