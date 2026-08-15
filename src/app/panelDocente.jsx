import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function PanelDocente() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm">
        <h1 className="text-xl font-black text-indigo-700 tracking-tight">ADA · Panel Docente</h1>
        <div className="flex gap-3">
          <button onClick={() => navigate('/perfil')} className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs">
            Mi perfil
          </button>
          <button onClick={() => navigate('/')} className="px-4 py-2 bg-red-100 text-red-700 font-bold rounded-xl text-xs">
            Salir
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto p-6 grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Menú Lateral */}
        <aside className="bg-white rounded-3xl p-4 border-2 border-slate-200 shadow-sm space-y-2 h-fit">
          <p className="text-xs font-black text-slate-400 px-3 uppercase">Menú</p>
          <button className="w-full text-left p-3 rounded-2xl bg-indigo-600 text-white font-black text-sm">Panel</button>
          <button className="w-full text-left p-3 rounded-2xl hover:bg-slate-100 text-slate-700 font-bold text-sm">Recursos</button>
          <button className="w-full text-left p-3 rounded-2xl hover:bg-slate-100 text-slate-700 font-bold text-sm">Grupos</button>
          <button className="w-full text-left p-3 rounded-2xl hover:bg-slate-100 text-slate-700 font-bold text-sm">Progreso</button>
        </aside>

        {/* Dashboard Principal */}
        <section className="md:col-span-3 space-y-6">
          <div>
            <h2 className="text-2xl font-black text-slate-900">Panel docente</h2>
            <p className="text-xs text-slate-500 font-medium">Resumen de tu grupo de 4.º grado</p>
          </div>

          {/* Tarjetas de Estadísticas */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-3xl border-2 border-indigo-100 shadow-sm">
              <h3 className="text-xs font-black text-slate-500 uppercase">Estudiantes activos</h3>
              <p className="text-2xl font-black text-indigo-600 mt-1">28</p>
              <p className="text-[10px] text-slate-400 font-bold">esta semana</p>
            </div>

            <div className="bg-white p-5 rounded-3xl border-2 border-emerald-100 shadow-sm">
              <h3 className="text-xs font-black text-slate-500 uppercase">Actividades</h3>
              <p className="text-2xl font-black text-emerald-600 mt-1">3 completadas</p>
              <p className="text-[10px] text-slate-400 font-bold">por el grupo</p>
            </div>

            <div className="bg-white p-5 rounded-3xl border-2 border-amber-100 shadow-sm">
              <h3 className="text-xs font-black text-slate-500 uppercase">Necesitan apoyo</h3>
              <p className="text-2xl font-black text-amber-600 mt-1">5 estudiantes</p>
              <p className="text-[10px] text-slate-400 font-bold">con actividad pendiente</p>
            </div>
          </div>

          {/* Progreso del Grupo & Recursos */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-3xl p-6 border-2 border-slate-200 shadow-sm">
              <h3 className="text-base font-black text-slate-900 mb-4">Progreso del grupo</h3>
              <div className="bg-slate-100 rounded-2xl h-44 flex items-center justify-center border border-slate-200">
                <span className="text-xs font-bold text-slate-500">[ Gráfico por unidad ]</span>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border-2 border-indigo-100 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-base font-black text-slate-900 mb-2">Recursos para la clase</h3>
                <div className="bg-indigo-50 p-3 rounded-2xl border border-indigo-100 space-y-1">
                  <p className="text-xs font-black text-indigo-900">Unidad 2</p>
                  <p className="text-[11px] text-slate-600 font-medium">• Guía de actividad</p>
                  <p className="text-[11px] text-slate-600 font-medium">• Minijuego</p>
                  <p className="text-[11px] text-slate-600 font-medium">• Material de apoyo</p>
                </div>
              </div>
              <button className="mt-4 w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl shadow">
                Abrir recursos
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}