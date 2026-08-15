import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SeleccionGrado() {
  const navigate = useNavigate();
  const [gradoSeleccionado, setGradoSeleccionado] = useState('4.° grado');

  const grados = [
    { id: '4.° grado', nivel: 'Primaria', estado: 'Ruta disponible', disponible: true },
    { id: '5.° grado', nivel: 'Primaria', estado: 'Próximamente', disponible: false },
    { id: '6.° grado', nivel: 'Primaria', estado: 'Próximamente', disponible: false },
    { id: '7.° grado', nivel: 'Secundaria', estado: 'Próximamente', disponible: false },
    { id: '8.° a 11.°', nivel: 'Secundaria', estado: 'Próximamente', disponible: false },
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm">
        <h1 className="text-xl font-black text-indigo-700 tracking-tight">ADA</h1>
        <button 
          onClick={() => navigate('/login')} 
          className="text-sm font-bold text-slate-600 hover:text-indigo-600"
        >
          ← Volver
        </button>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto p-6 flex flex-col justify-between">
        <div>
          <div className="mb-6">
            <h2 className="text-3xl font-black text-slate-900">¿En qué grado estás?</h2>
            <p className="text-slate-500 text-sm mt-1 font-medium">Esto nos ayudará a mostrarte tu ruta de aprendizaje.</p>
          </div>

          {/* Grid de Grados */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {grados.map((g) => {
              const active = gradoSeleccionado === g.id;
              return (
                <button
                  key={g.id}
                  onClick={() => g.disponible && setGradoSeleccionado(g.id)}
                  disabled={!g.disponible}
                  className={`text-left p-5 rounded-3xl border-2 transition-all duration-200 flex flex-col justify-between h-36 ${
                    active
                      ? 'border-indigo-600 bg-indigo-50/80 shadow-md scale-105'
                      : g.disponible
                      ? 'border-slate-200 bg-white hover:border-indigo-300'
                      : 'border-slate-100 bg-slate-100 opacity-60 cursor-not-allowed'
                  }`}
                >
                  <h3 className="text-lg font-black text-slate-900">{g.id}</h3>
                  <div>
                    <p className="text-xs font-bold text-slate-500">{g.nivel}</p>
                    <span className={`inline-block text-[10px] font-black uppercase mt-1 px-2 py-0.5 rounded-full ${
                      g.disponible ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                    }`}>
                      {g.estado}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Barra de Confirmación Inferior */}
        <div className="bg-white rounded-3xl p-6 border-2 border-indigo-100 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 mt-8">
          <div>
            <h4 className="text-lg font-black text-indigo-950">
              Grado seleccionado: <span className="text-indigo-600">{gradoSeleccionado}</span>
            </h4>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Verás unidades, contenidos y minijuegos adecuados para tu grado.
            </p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full sm:w-auto px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl shadow-md border-b-4 border-indigo-800 transition-active active:scale-95"
          >
            Continuar a unidades
          </button>
        </div>
      </main>
    </div>
  );
}