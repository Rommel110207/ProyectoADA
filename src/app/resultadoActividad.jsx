import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { persistirResultadoLocal } from '../utils/progresoLocal';

export default function ResultadoActividad() {
  const location = useLocation();
  const navigate = useNavigate();

  // Lee dinámicamente al usuario logueado en lugar de usar 'Nazarena'
  const nombreUsuario =
    localStorage.getItem('ada_nombre') ||
    localStorage.getItem('nombre') ||
    location.state?.nombre ||
    'Estudiante';

  const tituloActividad =
    location.state?.resultado?.titulo ||
    location.state?.tituloMinijuego ||
    'Decisiones seguras';

  useEffect(() => {
    // 1. Guardar con el helper existente
    if (location.state?.resultado) {
      persistirResultadoLocal(location.state.resultado);
    }

    // 2. Sumar puntos
    const puntosGanados = location.state?.resultado?.puntos || 50;
    const puntosActuales = parseInt(localStorage.getItem('ada_puntos') || '0', 10);
    localStorage.setItem('ada_puntos', (puntosActuales + puntosGanados).toString());

    // 3. Sumar actividad completada
    const completadas = parseInt(localStorage.getItem('ada_completadas') || '0', 10);
    localStorage.setItem('ada_completadas', (completadas + 1).toString());

    // 4. Manejo seguro de insignias para evitar "insignias.includes is not a function"
    let insignias = [];
    try {
      const guardadas = JSON.parse(localStorage.getItem('ada_insignias') || '[]');
      if (Array.isArray(guardadas)) {
        insignias = guardadas;
      }
    } catch (e) {
      insignias = [];
    }

    if (!insignias.includes('Decido con seguridad')) {
      insignias.push('Decido con seguridad');
      localStorage.setItem('ada_insignias', JSON.stringify(insignias));
    }
  }, [location.state]);
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm">
        <h1 className="text-xl font-black text-indigo-700 tracking-tight">ADA</h1>
        <button onClick={() => navigate(-1)} className="text-sm font-bold text-slate-600 hover:text-indigo-600">
          ← Volver a unidad
        </button>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto p-6 flex flex-col justify-center items-center">
        <div className="text-center mb-6">
          <span className="text-5xl animate-bounce inline-block">🎉</span>
          <h2 className="text-3xl font-black text-slate-900 mt-2">¡Muy bien, {nombreUsuario}!</h2>
          <p className="text-slate-500 text-sm font-medium mt-1">Completaste la actividad «{tituloActividad}».</p>
        </div>

        {/* Tarjeta de Retroalimentación y Logro */}
        <div className="w-full bg-white rounded-3xl p-8 border-2 border-emerald-200 shadow-xl mb-6">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="w-28 h-28 rounded-2xl bg-amber-100 border-2 border-amber-300 flex items-center justify-center text-5xl shadow-inner shrink-0">
              🏅
            </div>
            <div className="space-y-2 text-center sm:text-left">
              <h3 className="text-xl font-black text-slate-900">Tu respuesta protegía tus derechos</h3>
              <p className="text-sm text-slate-600 font-medium">
                Hablar con un adulto de confianza puede ayudarte cuando algo te incomoda o te preocupa.
              </p>
              <div className="pt-2">
                <span className="inline-block bg-emerald-100 text-emerald-800 text-xs font-black px-3 py-1 rounded-full border border-emerald-300">
                  + 50 puntos · Insignia: Decido con seguridad
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Acciones */}
        <div className="w-full bg-slate-100 p-6 rounded-3xl border-2 border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h4 className="font-black text-slate-800 text-base">¿Quieres practicar más?</h4>
            <p className="text-xs text-slate-500 font-medium">Puedes repetir la actividad cuando quieras.</p>
          </div>
          <div className="flex gap-3 w-full sm:w-auto">
            <button onClick={() => navigate(-1)} className="flex-1 sm:flex-none px-5 py-3 bg-white hover:bg-slate-50 text-slate-800 font-black rounded-2xl border-2 border-slate-300 text-sm">
              Otra actividad
            </button>
            <button onClick={() => navigate('/perfil')} className="flex-1 sm:flex-none px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl border-b-4 border-indigo-800 text-sm active:scale-95">
              Ver mi progreso
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}