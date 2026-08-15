import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function RutaAprendizaje() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm">
        <h1 className="text-xl font-black text-indigo-700 tracking-tight">ADA</h1>
        <div className="flex gap-4 text-sm font-bold">
          <button onClick={() => navigate('/seleccion-grado')} className="text-slate-600 hover:text-indigo-600">Inicio</button>
          <button onClick={() => navigate('/perfil')} className="text-slate-600 hover:text-indigo-600">Perfil</button>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto p-6">
        <div className="mb-6">
          <h2 className="text-3xl font-black text-slate-900">Mi ruta de aprendizaje</h2>
          <p className="text-slate-500 text-sm font-medium mt-1">4.º grado · Derechos y Dignidad de la Mujer</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Lista de Unidades */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-lg font-black text-slate-800">Selecciona una unidad</h3>

            {/* Unidad 1 */}
            <div className="bg-white p-5 rounded-3xl border-2 border-emerald-200 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-black text-emerald-600 uppercase">Completada</span>
                <h4 className="text-lg font-black text-slate-900">Unidad 1 · Mi dignidad y mis derechos</h4>
                <p className="text-xs text-slate-500 font-medium">3 actividades</p>
              </div>
              <button onClick={() => navigate('/contenido')} className="px-5 py-2.5 bg-emerald-100 text-emerald-800 font-black rounded-xl hover:bg-emerald-200 transition-colors">
                Ver unidad
              </button>
            </div>

            {/* Unidad 2 */}
            <div className="bg-white p-5 rounded-3xl border-2 border-indigo-300 shadow-md flex items-center justify-between ring-2 ring-indigo-100">
              <div>
                <span className="text-xs font-black text-indigo-600 uppercase">En progreso</span>
                <h4 className="text-lg font-black text-slate-900">Unidad 2 · Decido y me cuido</h4>
                <p className="text-xs text-slate-500 font-medium">5 actividades</p>
              </div>
              <button onClick={() => navigate('/contenido')} className="px-6 py-2.5 bg-indigo-600 text-white font-black rounded-xl shadow border-b-4 border-indigo-800 hover:bg-indigo-700 transition-all active:scale-95">
                Continuar
              </button>
            </div>

            {/* Unidad 3 */}
            <div className="bg-slate-100 p-5 rounded-3xl border-2 border-slate-200 opacity-70 flex items-center justify-between">
              <div>
                <span className="text-xs font-black text-slate-500 uppercase">Bloqueada</span>
                <h4 className="text-lg font-black text-slate-700">Unidad 3 · Convivimos con respeto</h4>
                <p className="text-xs text-slate-500 font-medium">4 actividades</p>
              </div>
              <button disabled className="px-5 py-2.5 bg-slate-200 text-slate-500 font-bold rounded-xl cursor-not-allowed">
                Ver después
              </button>
            </div>
          </div>

          {/* Tarjeta Tu Avance */}
          <div className="bg-white p-6 rounded-3xl border-2 border-indigo-100 shadow-lg flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-black text-slate-900 mb-4">Tu avance</h3>
              <div className="bg-indigo-50 rounded-2xl p-6 text-center border border-indigo-100 mb-4">
                <span className="text-4xl">📊</span>
                <p className="text-xs font-bold text-indigo-700 mt-2">Unidad actual: Decido y me cuido</p>
              </div>
              
              {/* Barra de Progreso */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-slate-600">
                  <span>Progreso</span>
                  <span>40%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3">
                  <div className="bg-indigo-600 h-3 rounded-full w-2/5"></div>
                </div>
                <p className="text-xs text-slate-400 font-medium mt-1">2 de 5 actividades completadas</p>
              </div>
            </div>

            <button onClick={() => navigate('/perfil')} className="mt-6 w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black rounded-xl text-sm transition-colors">
              Ver perfil completo
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}