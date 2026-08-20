import React from 'react';
import { useNavigate } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';

export default function SeleccionAcceso() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col justify-between">
      {/* Navbar Superior */}
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-xs">
        <div className="flex items-center gap-3">
          <img src={logoHorizontal} alt="ADA Logotipo" className="h-10 w-auto object-contain" />
        </div>
      </header>

      {/* Hero Central */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-12 flex flex-col justify-center items-center">
        <div className="text-center mb-10 max-w-xl">
          <h2 className="text-4xl font-black text-slate-900 tracking-tight">¿Cómo deseas ingresar?</h2>
          <p className="text-slate-500 text-base font-medium mt-2">
            Elige tu tipo de acceso para continuar
          </p>
        </div>

        {/* Tarjetas de Acceso */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-2xl">
          {/* Opción Estudiante */}
          <div className="bg-white rounded-3xl p-7 border-2 border-indigo-100 shadow-xl shadow-indigo-100/40 hover:border-indigo-400 hover:shadow-2xl transition-all duration-300 flex flex-col justify-between group">
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-2xl font-black text-slate-900">Estudiante</h3>
                <span className="bg-indigo-100 text-indigo-700 text-xs font-black px-3 py-1 rounded-full tracking-wider">
                  Aprende
                </span>
              </div>
              <p className="text-sm text-slate-600 font-medium leading-relaxed mb-6">
                Aprende con contenidos, minijuegos interactivos y gana logros.
              </p>
            </div>
            
            {/* Contenedor del Botón e Ícono */}
            <div className="bg-slate-50 p-2 rounded-2xl flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-500 rounded-xl flex items-center justify-center text-2xl shadow-inner shrink-0">
                👧🏻
              </div>
              <button
                onClick={() => navigate('/login', { state: { rolEsperado: 'ESTUDIANTE' } })}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3 px-4 rounded-xl shadow-md border-b-4 border-indigo-800 active:scale-95 transition-all"
              >
                Soy estudiante
              </button>
            </div>
          </div>

          {/* Opción Docente */}
          <div className="bg-white rounded-3xl p-7 border-2 border-slate-200 shadow-xl shadow-slate-200/50 hover:border-slate-400 hover:shadow-2xl transition-all duration-300 flex flex-col justify-between group">
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-2xl font-black text-slate-900">Docente</h3>
                <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-3 py-1 rounded-full tracking-wider">
                  Gestión
                </span>
              </div>
              <p className="text-sm text-slate-600 font-medium leading-relaxed mb-6">
                Prepara clases, consulta recursos y acompaña el progreso del grupo.
              </p>
            </div>

            {/* Contenedor del Botón e Ícono */}
            <div className="bg-slate-50 p-2 rounded-2xl flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center text-2xl shadow-inner shrink-0">
                👩‍🏫
              </div>
              <button
                onClick={() => navigate('/login', { state: { rolEsperado: 'DOCENTE' } })}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black py-3 px-4 rounded-xl shadow-md border-b-4 border-slate-950 active:scale-95 transition-all"
              >
                Soy docente
              </button>
            </div>
          </div>
        </div>

        {/* Enlace a registro */}
        <div className="mt-8 text-center">
          <p className="text-sm text-slate-500 font-medium">
            ¿No tienes cuenta?{' '}
            <button
              onClick={() => navigate('/registro')}
              className="text-indigo-600 font-bold underline hover:text-indigo-700 transition-colors"
            >
              Regístrate aquí
            </button>
          </p>
        </div>
        
      </main>

      {}
      <footer className="py-8 text-center text-sm text-slate-500 font-medium">
        ¿Eres administrador o auditor?{' '}
        <button

          onClick={() => navigate('/login', { state: { rolEsperado: ['ADMINISTRADOR', 'AUDITOR'] } })}
          
          className="text-slate-500 font-bold underline hover:text-indigo-600 transition-colors"
        >

          Acceso institucional
          
        </button>
      </footer>
    </div>
  );
}