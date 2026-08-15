import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function ContenidoEducativo() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm">
        <h1 className="text-xl font-black text-indigo-700 tracking-tight">ADA</h1>
        <button onClick={() => navigate('/ruta')} className="text-sm font-bold text-slate-600 hover:text-indigo-600">
          ← Volver a unidad
        </button>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto p-6 flex flex-col justify-between">
        <div>
          <span className="text-xs font-black text-indigo-600 uppercase tracking-wide">Unidad 2 · Actividad 3</span>
          <h2 className="text-3xl font-black text-slate-900 mt-1 mb-6">Tengo derecho a decidir y pedir ayuda</h2>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Contenido Principal */}
            <div className="lg:col-span-2 bg-white rounded-3xl p-6 border-2 border-indigo-100 shadow-md">
              <div className="bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl h-56 flex flex-col items-center justify-center border border-indigo-200 mb-6">
                <span className="text-6xl">🦔👧🏻</span>
                <p className="text-xs font-bold text-indigo-700 mt-2">Ilustración: Escena de Adi guiando a la estudiante</p>
              </div>
              <p className="text-lg font-bold text-slate-800 leading-relaxed">
                Todas las personas tienen derecho a ser escuchadas, a tomar decisiones seguras y a pedir ayuda cuando la necesitan.
              </p>
            </div>

            {/* Adi Te Acompaña */}
            <div className="bg-amber-50 rounded-3xl p-6 border-2 border-amber-200 shadow-md flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-400 flex items-center justify-center text-xl shadow">🦔</div>
                  <h3 className="text-lg font-black text-amber-950">Adi te acompaña</h3>
                </div>
                <blockquote className="italic text-amber-900 font-medium text-sm mb-4 bg-white/80 p-4 rounded-2xl border border-amber-200">
                  «Lee la situación y piensa: ¿qué harías tú?»
                </blockquote>
                <p className="text-xs font-bold text-amber-800">Cuando estés lista, pasa al minijuego.</p>
              </div>

              <button
                onClick={() => navigate('/minijuego')}
                className="mt-6 w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-base rounded-2xl shadow-md border-b-4 border-indigo-800 transition-active active:scale-95"
              >
                Ir al minijuego 🎮
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 text-xs font-bold text-slate-400">Actividad 3 de 5</div>
      </main>
    </div>
  );
}