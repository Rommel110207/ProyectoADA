import React from 'react';
import { useNavigate } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';

export default function SeleccionGrado() {
  const navigate = useNavigate();

  const grados = [
    {
      id: '4',
      nombre: '4.º Grado',
      subtitulo: 'Educación Primaria',
      descripcion: 'Derechos, dignidad humana y autoprotección.',
      progreso: 0,
      estrellas: 0,
      color: 'border-indigo-200 hover:border-indigo-500',
      badgeColor: 'bg-indigo-100 text-indigo-700'
    },
    {
      id: '5',
      nombre: '5.º Grado',
      subtitulo: 'Educación Primaria',
      descripcion: 'Igualdad, respeto e identificación de situaciones de riesgo.',
      progreso: 0,
      estrellas: 0,
      color: 'border-purple-200 hover:border-purple-500',
      badgeColor: 'bg-purple-100 text-purple-700'
    },
    {
      id: '6',
      nombre: '6.º Grado',
      subtitulo: 'Educación Primaria',
      descripcion: 'Liderazgo, proyecto de vida y autonomía personal.',
      progreso: 0,
      estrellas: 0,
      color: 'border-emerald-200 hover:border-emerald-500',
      badgeColor: 'bg-emerald-100 text-emerald-800'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col justify-between">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-xs">
        <img src={logoHorizontal} alt="ADA Logo" className="h-9 w-auto object-contain" />
        <button 
          onClick={() => navigate('/')} 
          className="text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors"
        >
          ← Cambiar Perfil
        </button>
      </header>

      {/* Contenido principal */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-10 flex flex-col justify-center">
        <div className="text-center mb-10">
          <span className="bg-amber-100 text-amber-900 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider">
            Nivel Primaria Superior
          </span>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight mt-3">
            Selecciona tu grado escolar
          </h2>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Elige tu nivel para comenzar tu ruta de aprendizaje desde cero
          </p>
        </div>

        {/* Tarjetas de 4.º, 5.º y 6.º Grado */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {grados.map((g) => (
            <div
              key={g.id}
              onClick={() => navigate('/ruta')}
              className={`bg-white rounded-3xl p-6 border-2 ${g.color} shadow-lg shadow-slate-200/50 hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer group active:scale-95`}
            >
              <div>
                <div className="flex justify-between items-center mb-3">
                  <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider ${g.badgeColor}`}>
                    {g.subtitulo}
                  </span>
                  <span className="text-xs font-black text-amber-500 flex items-center gap-1">
                    ⭐ {g.estrellas}
                  </span>
                </div>

                <h3 className="text-2xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                  {g.nombre}
                </h3>
                <p className="text-xs text-slate-500 font-medium leading-relaxed mt-2 mb-6">
                  {g.descripcion}
                </p>
              </div>

              {/* Estado de Nueva Partida (0%) */}
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <div className="flex justify-between text-xs font-bold text-slate-500">
                  <span>Progreso del nivel</span>
                  <span className="text-indigo-600">{g.progreso}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div 
                    className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500" 
                    style={{ width: `${g.progreso}%` }}
                  ></div>
                </div>
                <p className="text-[10px] text-slate-400 font-bold text-right mt-1">
                  Nueva partida
                </p>
              </div>
            </div>
          ))}
        </div>
      </main>

      <footer className="py-4 text-center text-xs text-slate-400 font-medium bg-white border-t border-slate-200">
        ADA · Cobertura Curricular de 4.º a 6.º Grado
      </footer>
    </div>
  );
}