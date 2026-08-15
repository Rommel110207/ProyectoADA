import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function PerfilProgreso() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm">
        <h1 className="text-xl font-black text-indigo-700 tracking-tight">ADA</h1>
        <button onClick={() => navigate('/ruta')} className="text-sm font-bold text-slate-600 hover:text-indigo-600">
          ← Inicio
        </button>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto p-6 space-y-6">
        {/* Banner Usuario */}
        <div className="bg-white rounded-3xl p-6 border-2 border-indigo-100 shadow-md flex items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-4xl shadow-inner">
            👧🏻
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900">Nazarena Alonso</h2>
            <p className="text-xs font-bold text-slate-500">4.º grado · Jinotega</p>
            <button className="mt-2 text-xs font-extrabold text-indigo-600 underline">Editar perfil</button>
          </div>
        </div>

        {/* Métricas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-3xl border-2 border-amber-200 shadow-sm">
            <span className="text-2xl">⭐</span>
            <h3 className="text-base font-black text-slate-900 mt-2">Mis puntos</h3>
            <p className="text-2xl font-black text-amber-600">240 pts</p>
            <p className="text-xs text-slate-400 font-bold">Nivel 2</p>
          </div>

          <div className="bg-white p-5 rounded-3xl border-2 border-purple-200 shadow-sm">
            <span className="text-2xl">🏅</span>
            <h3 className="text-base font-black text-slate-900 mt-2">Mis insignias</h3>
            <p className="text-2xl font-black text-purple-600">3 obtenidas</p>
            <p className="text-xs text-slate-400 font-bold">1 por desbloquear</p>
          </div>

          <div className="bg-white p-5 rounded-3xl border-2 border-indigo-200 shadow-sm">
            <span className="text-2xl">📚</span>
            <h3 className="text-base font-black text-slate-900 mt-2">Mi avance</h3>
            <p className="text-xs font-bold text-slate-600 mt-1">Unidad 1: Completada</p>
            <p className="text-xs font-bold text-slate-600">Unidad 2: 2 de 5 actividades</p>
          </div>
        </div>

        {/* Progreso por unidad y Meta */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 border-2 border-slate-200 shadow-sm">
            <h3 className="text-lg font-black text-slate-900 mb-4">Mi progreso por unidad</h3>
            <div className="bg-slate-100 rounded-2xl h-40 flex items-center justify-center border border-slate-200">
              <span className="text-xs font-bold text-slate-500">[ Gráfico visual de avance ]</span>
            </div>
          </div>

          <div className="bg-indigo-900 text-white rounded-3xl p-6 shadow-md flex flex-col justify-between">
            <div>
              <span className="text-xs font-black text-indigo-300 uppercase tracking-wide">Siguiente meta</span>
              <h4 className="text-xl font-black mt-2">¡Completa 1 actividad más!</h4>
              <p className="text-xs text-indigo-200 font-medium mt-2">
                Completa la actividad para obtener la insignia «Decido con seguridad».
              </p>
            </div>
            <button onClick={() => navigate('/contenido')} className="mt-6 w-full py-3 bg-amber-400 hover:bg-amber-500 text-amber-950 font-black rounded-2xl shadow border-b-4 border-amber-600 transition-active active:scale-95">
              Continuar unidad
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}