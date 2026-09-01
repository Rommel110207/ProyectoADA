import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';

const IconoEstudiante = () => (
  <div className="w-12 h-12 rounded-2xl bg-ada-purple-disabled text-ada-purple flex items-center justify-center shadow-sm shrink-0">
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 14l9-5-9-5-9 5 9 5z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0112 20.055a11.952 11.952 0 01-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
    </svg>
  </div>
);

const IconoDocente = () => (
  <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-sm shrink-0">
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
    </svg>
  </div>
);

export default function SeleccionAcceso() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-ada-bg flex flex-col font-body">
      
      <header className="bg-white py-4 px-8 border-b border-ada-bg-secondary flex items-center shadow-sm">
        <img src={logoHorizontal} alt="ADA Logo" className="h-8 w-auto object-contain" />
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-3xl md:text-4xl font-display font-black text-ada-text mb-2">
          ¿Cómo deseas ingresar?
        </h1>
        <p className="text-ada-text-secondary font-medium mb-12 text-sm">
          Elige tu tipo de acceso para iniciar sesión
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-3xl">
          
          {/* Estudiante -> Login */}
          <div className="bg-white rounded-3xl p-8 border border-ada-bg-secondary shadow-sm flex flex-col justify-between text-left hover:border-ada-purple/40 hover:shadow-md transition-all group">
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-display font-black text-ada-text group-hover:text-ada-purple transition-colors">Estudiante</h2>
                <span className="bg-ada-purple-disabled text-ada-purple text-xs font-display font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  Aprende
                </span>
              </div>
              <p className="text-sm text-ada-text-secondary font-medium leading-relaxed mb-8">
                Ingresa con tu cuenta para continuar tu ruta de aprendizaje.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <IconoEstudiante />
              <button
                onClick={() => navigate('/login', { state: { rol: 'estudiante' } })}
                className="flex-1 bg-ada-purple hover:bg-ada-purple-hover active:bg-ada-purple-pressed text-white font-display font-bold py-3.5 rounded-xl transition-all text-sm shadow-sm text-center"
              >
                Soy estudiante
              </button>
            </div>
          </div>

          {/* Docente -> Login */}
          <div className="bg-white rounded-3xl p-8 border border-ada-bg-secondary shadow-sm flex flex-col justify-between text-left hover:border-emerald-300 hover:shadow-md transition-all group">
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-display font-black text-ada-text group-hover:text-emerald-600 transition-colors">Docente</h2>
                <span className="bg-emerald-50 text-emerald-600 text-xs font-display font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  Gestión
                </span>
              </div>
              <p className="text-sm text-ada-text-secondary font-medium leading-relaxed mb-8">
                Prepara clases, consulta recursos y acompaña el progreso del grupo.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <IconoDocente />
              <button
                onClick={() => navigate('/login', { state: { rol: 'docente' } })}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-display font-bold py-3.5 rounded-xl transition-all text-sm shadow-sm text-center"
              >
                Soy docente
              </button>
            </div>
          </div>

        </div>

        {/* Enlaces de registro y acceso institucional */}
        <div className="mt-14 space-y-4">
          <p className="text-sm text-ada-text-secondary font-medium">
            ¿No tienes cuenta?{' '}
            <Link to="/registro" className="text-ada-purple font-display font-bold hover:text-ada-purple-hover transition-colors ml-1">
              Regístrate / Crear cuenta aquí
            </Link>
          </p>

          <p className="text-xs text-ada-text-secondary/70 font-medium">
            ¿Eres administrador o auditor?{' '}
            <button 
              onClick={() => navigate('/login', { state: { rol: 'auditor' } })}
              className="text-ada-text-secondary font-display font-bold hover:text-ada-text transition-colors ml-1"
            >
              Acceso institucional
            </button>
          </p>
        </div>
      </main>

    </div>
  );
}