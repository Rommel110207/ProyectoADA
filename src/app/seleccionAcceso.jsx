import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function SeleccionAcceso() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col">
      {/* Barra Superior */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm">
        <div>
          <h1 className="text-xl font-black text-indigo-700 tracking-tight">ADA</h1>
          <p className="text-xs text-slate-500 font-medium">Aplicación Didáctica de Aprendizaje</p>
        </div>
      </header>

      {/* Contenido Principal */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-6 flex flex-col justify-center items-center">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-black text-slate-900">¿Cómo deseas ingresar?</h2>
          <p className="text-slate-500 text-sm mt-1 font-medium">Elige tu tipo de acceso para continuar</p>
        </div>

        {/* Tarjetas de Selección */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
          
          {/* Opción Estudiante */}
          <div className="bg-white rounded-3xl p-6 border-2 border-indigo-100 shadow-md hover:shadow-xl transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-xl font-black text-indigo-900">Estudiante</h3>
                <span className="bg-indigo-100 text-indigo-700 text-xs font-extrabold px-3 py-1 rounded-full">Aprende</span>
              </div>
              <p className="text-sm text-slate-600 mb-6 font-medium">
                Aprende con contenidos, minijuegos interactivos y gana logros.
              </p>
            </div>
            
            <div className="flex items-center gap-4 bg-indigo-50/60 p-4 rounded-2xl mb-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-3xl shadow-inner">
                👧🏻
              </div>
              <button
                onClick={() => navigate('/login')}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3 px-4 rounded-xl shadow-md border-b-4 border-indigo-800 transition-active active:scale-95"
              >
                Soy estudiante
              </button>
            </div>
          </div>

          {/* Opción Docente */}
          <div className="bg-white rounded-3xl p-6 border-2 border-slate-200 shadow-md hover:shadow-xl transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-xl font-black text-slate-800">Docente</h3>
                <span className="bg-emerald-100 text-emerald-800 text-xs font-extrabold px-3 py-1 rounded-full">Gestión</span>
              </div>
              <p className="text-sm text-slate-600 mb-6 font-medium">
                Prepara clases, consulta recursos y acompaña el progreso del grupo.
              </p>
            </div>

            <div className="flex items-center gap-4 bg-slate-100 p-4 rounded-2xl mb-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-3xl shadow-inner">
                👩‍🏫
              </div>
              <button
                onClick={() => navigate('/login')}
                className="flex-1 bg-slate-800 hover:bg-slate-900 text-white font-black py-3 px-4 rounded-xl shadow-md border-b-4 border-slate-950 transition-active active:scale-95"
              >
                Soy docente
              </button>
            </div>
          </div>

        </div>

        {/* Acceso institucional */}
        <p className="text-xs text-slate-400 mt-10 text-center font-medium">
          ¿Eres administrador o auditor? <button className="underline hover:text-indigo-600 font-bold">Acceso institucional</button>
        </p>
      </main>
    </div>
  );
}