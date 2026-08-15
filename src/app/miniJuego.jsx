import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Minijuego() {
  const navigate = useNavigate();
  const [opcionSeleccionada, setOpcionSeleccionada] = useState(null);

  const opciones = [
    { id: 'A', texto: 'A. Guardarlo y no decir nada', correcta: false },
    { id: 'B', texto: 'B. Hablar con un adulto de confianza', correcta: true },
    { id: 'C', texto: 'C. Ignorar lo que siento', correcta: false },
  ];

  const handleResponder = () => {
    if (opcionSeleccionada) {
      navigate('/resultado');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm">
        <h1 className="text-xl font-black text-indigo-700 tracking-tight">ADA</h1>
        <button onClick={() => navigate('/contenido')} className="text-xs font-bold text-slate-500 hover:text-red-600">
          Salir de actividad ✖
        </button>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto p-6 flex flex-col justify-between">
        <div>
          <span className="text-xs font-black text-purple-600 uppercase tracking-wide">Minijuego · Decisiones seguras</span>
          <h2 className="text-2xl font-black text-slate-900 mt-1 mb-6">Escoge la respuesta que mejor cuida tus derechos.</h2>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Situación / Pregunta */}
            <div className="lg:col-span-2 bg-white rounded-3xl p-6 border-2 border-indigo-100 shadow-md">
              <div className="bg-purple-50 rounded-2xl h-48 flex items-center justify-center border border-purple-200 mb-6 text-center p-4">
                <span className="text-5xl">👭🏽❓</span>
              </div>
              <p className="text-xl font-bold text-slate-800">
                Una compañera te pide que guardes un secreto que te hace sentir incómoda. ¿Qué puedes hacer?
              </p>
            </div>

            {/* Opciones */}
            <div className="bg-white rounded-3xl p-6 border-2 border-indigo-100 shadow-md flex flex-col justify-between">
              <div>
                <h3 className="text-base font-black text-slate-900 mb-4">Elige una opción</h3>
                <div className="space-y-3">
                  {opciones.map((op) => (
                    <button
                      key={op.id}
                      onClick={() => setOpcionSeleccionada(op.id)}
                      className={`w-full text-left p-4 rounded-2xl border-2 font-bold text-sm transition-all ${
                        opcionSeleccionada === op.id
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-900 shadow-sm'
                          : 'border-slate-200 hover:border-indigo-300 text-slate-700'
                      }`}
                    >
                      {op.texto}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleResponder}
                disabled={!opcionSeleccionada}
                className={`mt-6 w-full py-3.5 rounded-2xl font-black text-base shadow-md border-b-4 transition-all active:scale-95 ${
                  opcionSeleccionada
                    ? 'bg-emerald-500 hover:bg-emerald-600 border-emerald-700 text-white'
                    : 'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed'
                }`}
              >
                Responder
              </button>
            </div>
          </div>
        </div>

        {/* Banner Feedback Informativo */}
        <div className="bg-indigo-50 rounded-2xl p-4 border border-indigo-200 text-xs font-medium text-indigo-900 mt-6">
          <strong>Pista de Adi:</strong> Después de responder, ADA explica por qué la opción protege tus derechos.
        </div>
      </main>
    </div>
  );
}