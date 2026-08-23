import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';

const IconoEstudiante = () => (
  <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0">
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0112 20.055a11.952 11.952 0 01-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
    </svg>
  </div>
);

const IconoDocente = () => (
  <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-sm shrink-0">
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
    </svg>
  </div>
);

export default function SeleccionAcceso() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      
      <header className="bg-white py-4 px-8 border-b border-slate-100 flex items-center">
        <img src={logoHorizontal} alt="ADA Logo" className="h-8 w-auto object-contain" />
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-3xl md:text-4xl font-black text-slate-800 mb-2">
          ¿Cómo deseas ingresar?
        </h1>
        <p className="text-slate-500 font-semibold mb-10 text-sm">
          Elige tu tipo de acceso para iniciar sesión
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-3xl">
          
          {/* Estudiante -> Login */}
          <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm flex flex-col justify-between text-left hover:border-indigo-300 transition-all">
            <div>
              <div className="flex justify-between items-center mb-3">
                <h2 className="text-2xl font-black text-slate-800">Estudiante</h2>
                <span className="bg-indigo-50 text-indigo-600 text-xs font-black px-3 py-1 rounded-full">
                  Aprende
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium leading-relaxed mb-8">
                Ingresa con tu cuenta para continuar tu ruta de aprendizaje.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <IconoEstudiante />
              <button
                onClick={() => navigate('/login', { state: { rol: 'estudiante' } })}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3 rounded-2xl transition-all text-sm shadow-md text-center"
              >
                Soy estudiante
              </button>
            </div>
          </div>

          {/* Docente -> Login */}
          <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm flex flex-col justify-between text-left hover:border-emerald-300 transition-all">
            <div>
              <div className="flex justify-between items-center mb-3">
                <h2 className="text-2xl font-black text-slate-800">Docente</h2>
                <span className="bg-emerald-50 text-emerald-600 text-xs font-black px-3 py-1 rounded-full">
                  Gestión
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium leading-relaxed mb-8">
                Prepara clases, consulta recursos y acompaña el progreso del grupo.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <IconoDocente />
              <button
                onClick={() => navigate('/login', { state: { rol: 'docente' } })}
                className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-black py-3 rounded-2xl transition-all text-sm shadow-md text-center"
              >
                Soy docente
              </button>
            </div>
          </div>

        </div>

        {/* Enlaces de registro y acceso institucional */}
        <div className="mt-12 space-y-3">
          <p className="text-sm text-slate-600 font-semibold">
            ¿No tienes cuenta?{' '}
            <Link to="/registro" className="text-indigo-600 font-black hover:underline ml-1">
              Regístrate / Crear cuenta aquí
            </Link>
          </p>

          <p className="text-xs text-slate-400 font-semibold">
            ¿Eres administrador o auditor?{' '}
            <button 
              onClick={() => navigate('/login', { state: { rol: 'auditor' } })}
              className="text-slate-600 font-black hover:underline ml-1"
            >
              Acceso institucional (Login Auditor/Admin)
            </button>
          </p>
        </div>
      </main>

    </div>
  );
}