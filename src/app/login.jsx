import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const navigate = useNavigate();
  const [tipoAcceso, setTipoAcceso] = useState(null); // null, 'estudiante', 'otro'
  const [codigoEstudiante, setCodigoEstudiante] = useState('');

  const handleLoginEstudiante = (e) => {
    e.preventDefault();
    if (codigoEstudiante.trim() !== '') {
      // Redirige a "Inicio · Mi ruta"
      navigate('/dashboard');
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 p-4 font-sans text-slate-800">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl border-4 border-indigo-200">
        
        {/* LOGO DE ADA */}
        <div className="text-center mb-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 text-3xl font-black text-white shadow-lg">
            ADA
          </div>
          <h1 className="mt-3 text-2xl font-black text-indigo-900">Plataforma ADA</h1>
          <p className="text-xs font-bold text-purple-600 uppercase tracking-wide">
            Derechos y Dignidad de la Mujer
          </p>
        </div>

        {/* DECISIÓN DEL FLUJOGRAMA: ¿Acceder como estudiante? */}
        {tipoAcceso === null && (
          <div className="space-y-4">
            <h2 className="text-center text-lg font-bold text-slate-700">
              ¿Cómo deseas ingresar hoy?
            </h2>

            {/* OPCIÓN SÍ: Estudiante */}
            <button
              onClick={() => setTipoAcceso('estudiante')}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-indigo-500 hover:bg-indigo-600 text-white font-extrabold text-lg shadow-md border-b-4 border-indigo-700 transition-transform active:scale-95"
            >
              <span className="flex items-center gap-3">
                <span className="text-3xl">👧</span>
                <span>Soy Estudiante</span>
              </span>
              <span>→</span>
            </button>

            {/* OPCIÓN NO: Elegir otro acceso */}
            <button
              onClick={() => setTipoAcceso('otro')}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-extrabold text-base border-2 border-slate-300 transition-transform active:scale-95"
            >
              <span className="flex items-center gap-3">
                <span className="text-2xl">👩‍🏫</span>
                <span>Elegir otro acceso</span>
              </span>
              <span>→</span>
            </button>
          </div>
        )}

        {/* FORMULARIO 1: Iniciar Sesión como Estudiante */}
        {tipoAcceso === 'estudiante' && (
          <form onSubmit={handleLoginEstudiante} className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-indigo-900">Iniciar Sesión</h2>
              <button
                type="button"
                onClick={() => setTipoAcceso(null)}
                className="text-xs font-bold text-indigo-600 underline"
              >
                Volver
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Ingresa tu Nombre o Código:
              </label>
              <input
                type="text"
                required
                placeholder="Ej. Nazarena 4to Grado"
                value={codigoEstudiante}
                onChange={(e) => setCodigoEstudiante(e.target.value)}
                className="w-full rounded-2xl border-2 border-slate-300 p-3 text-center font-bold text-lg focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-lg shadow-lg border-b-4 border-emerald-700 transition-transform active:scale-95"
            >
              ¡ENTRAR A APRENDER! 🚀
            </button>
          </form>
        )}

        {/* FORMULARIO 2: Elegir otro acceso (Docente / Tutor) */}
        {tipoAcceso === 'otro' && (
          <div className="space-y-4 text-center">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-slate-800">Portal Docente / Tutor</h2>
              <button
                type="button"
                onClick={() => setTipoAcceso(null)}
                className="text-xs font-bold text-indigo-600 underline"
              >
                Volver
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-sm font-medium">
              🔑 Acceso administrativo para seguimiento académico y gestión de contenidos.
            </div>

            <button
              onClick={() => navigate('/dashboard')}
              className="w-full py-3 rounded-2xl bg-slate-800 text-white font-extrabold text-sm hover:bg-slate-900"
            >
              Ingresar como Docente
            </button>
          </div>
        )}

      </div>
    </div>
  );
}