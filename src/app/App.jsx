import React from 'react';
import { useNavigate } from 'react-router-dom';

const CLASES_TEMA = {
  purple: {
    bg: 'bg-purple-500',
    hover: 'hover:bg-purple-600',
  },
  indigo: {
    bg: 'bg-indigo-500',
    hover: 'hover:bg-indigo-600',
  },
  pink: {
    bg: 'bg-pink-500',
    hover: 'hover:bg-pink-600',
  },
};

export default function RutaAprendizaje() {
  const navigate = useNavigate();

  // 1. Aquí reseteamos los puntos y el nivel a 0 y 1
  const usuario = {
    nombre: 'Nazarena',
    grado: '4.º Grado',
    puntos: 0,
    nivel: 1
  };

  // 2. Aquí reseteamos el progreso de TODAS las unidades a 0%
  const unidades = [
    {
      id: 1,
      titulo: 'Unidad 1: Equidad e Igualdad de Derechos',
      descripcion: 'Aprende sobre la dignidad, el respeto y la igualdad para todos.',
      progreso: 0, // ¡Reseteado!
      minijuegos: ['Trivia de Valores', 'Emparejar Conceptos'],
      colorTema: 'purple'
    },
    {
      id: 2,
      titulo: 'Unidad 2: Mujeres en la Historia y el Arte',
      descripcion: 'Descubre grandes referentes como Ada Lovelace y heroínas nacionales.',
      progreso: 0, // ¡Reseteado!
      minijuegos: ['Línea del Tiempo', 'Arrastrar y Soltar'],
      colorTema: 'indigo'
    },
    {
      id: 3,
      titulo: 'Unidad 3: Prevención y Convivencia Armónica',
      descripcion: 'Herramientas para identificar y prevenir situaciones de violencia.',
      progreso: 0, // Ya estaba en 0
      minijuegos: ['Cuestionario Didáctico'],
      colorTema: 'pink'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      {/* Navbar con valores en 0 */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-black text-indigo-700">ADA Plataforma ADA 🚀</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="bg-amber-100 text-amber-600 font-black px-4 py-1.5 rounded-full border border-amber-300 text-sm">
            ⭐ {usuario.puntos} pts
          </span>
          <span className="bg-emerald-100 text-emerald-700 font-black px-4 py-1.5 rounded-full border border-emerald-300 text-sm">
            🏆 Nivel {usuario.nivel}
          </span>
          <div className="bg-slate-100 px-4 py-1.5 rounded-full border border-slate-200 flex items-center gap-2 text-sm font-bold">
            {usuario.nombre} ({usuario.grado}) 👧🏻
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 mt-4">
        <div className="flex justify-between items-end mb-6">
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            🎯 Módulos de {usuario.grado}
          </h2>
          <span className="text-indigo-600 font-bold text-sm">3 Unidades disponibles</span>
        </div>

        {/* Tarjetas de Unidades */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {unidades.map((unidad) => (
            <div key={unidad.id} className="bg-white rounded-3xl p-6 border-2 border-slate-200 shadow-sm flex flex-col justify-between">
              
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl ${CLASES_TEMA[unidad.colorTema]?.bg || 'bg-ada-purple'} shadow-inner`}>
                    {unidad.id === 1 ? '💜' : unidad.id === 2 ? '⭐' : '🛡️'}
                  </div>
                  <span className="bg-slate-100 text-slate-500 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
                    Unidad {unidad.id}
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-900 mb-2 leading-tight">{unidad.titulo}</h3>
                <p className="text-sm text-slate-600 font-medium mb-6">{unidad.descripcion}</p>
              </div>

              {/* Barra de Progreso en 0% */}
              <div className="mb-6">
                <div className="flex justify-between text-xs font-bold text-slate-500 mb-2">
                  <span>Progreso completado</span>
                  <span>{unidad.progreso}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3">
                  <div 
                    className={`${CLASES_TEMA[unidad.colorTema]?.bg || 'bg-ada-purple'} h-3 rounded-full`}
                    style={{ width: `${unidad.progreso}%` }}
                  ></div>
                </div>
              </div>

              {/* Botones reseteados */}
              <div className="border-t border-slate-100 pt-4">
                <p className="text-[10px] font-black text-slate-400 uppercase text-center mb-3">Minijuegos incluidos:</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {unidad.minijuegos.map((juego, i) => (
                    <span key={i} className="bg-slate-100 text-slate-600 text-[11px] font-bold px-2.5 py-1 rounded-md flex items-center gap-1">
                      🎮 {juego}
                    </span>
                  ))}
                </div>
                
                {/* 3. El texto del botón cambia automáticamente a "EMPEZAR AHORA" si el progreso es 0 */}
                <button 
                  onClick={() => navigate('/contenido')}
                  className={`w-full py-3.5 text-white font-black rounded-xl transition-transform active:scale-95 ${CLASES_TEMA[unidad.colorTema]?.bg || 'bg-ada-purple'} ${CLASES_TEMA[unidad.colorTema]?.hover || 'hover:bg-ada-purple-hover'}`}
                >
                  {unidad.progreso === 0 ? '¡EMPEZAR AHORA!' : '¡CONTINUAR RETO!'}
                </button>
              </div>

            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
