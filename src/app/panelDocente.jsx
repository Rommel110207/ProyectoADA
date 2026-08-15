import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';

export default function PanelDocente() {
  const navigate = useNavigate();
  
  // Estado inicial vacío (Preparado para Supabase)
  const [estudiantes] = useState([]);
  const [filtroGrado, setFiltroGrado] = useState('Todos');

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col">
      {/* Header del Docente */}
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-xs">
        <div className="flex items-center gap-4">
          <img src={logoHorizontal} alt="ADA Logo" className="h-9 w-auto object-contain" />
          <div className="border-l border-slate-300 pl-4">
            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider">
              Portal Docente
            </span>
            <h1 className="text-sm font-black text-slate-700 mt-0.5">Gestión de Aula</h1>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-slate-900">Profe. María González</p>
            <p className="text-xs text-slate-500 font-medium">Escuela San José</p>
          </div>
          <button 
            onClick={() => navigate('/')} 
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors"
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto p-6 space-y-6 mt-2">
        {/* Bienvenida y Acciones Rápidas */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-900">Resumen de tu clase</h2>
            <p className="text-sm text-slate-500 font-medium">Monitorea el progreso de tus grupos de 4.º a 6.º Grado.</p>
          </div>
          <button className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow border-b-4 border-emerald-800 transition-all active:scale-95 flex items-center gap-2">
            <span>➕</span> Registrar Nuevo Estudiante
          </button>
        </div>

        {/* KPIs (Métricas en cero) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl border-2 border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center text-2xl">
              👧🏻
            </div>
            <div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-wider">Total Estudiantes</p>
              <p className="text-2xl font-black text-slate-900">0</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border-2 border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center text-2xl">
              📈
            </div>
            <div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-wider">Progreso Promedio</p>
              <p className="text-2xl font-black text-slate-900">0%</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border-2 border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center text-2xl">
              🏆
            </div>
            <div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-wider">Logros Desbloqueados</p>
              <p className="text-2xl font-black text-slate-900">0</p>
            </div>
          </div>
        </div>

        {/* Sección Principal Dividida */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Lista de Estudiantes (Columna Izquierda - Ocupa 2/3) */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 border-2 border-slate-200 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-black text-slate-900">Progreso de Estudiantes</h3>
              <select 
                value={filtroGrado}
                onChange={(e) => setFiltroGrado(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg px-3 py-1.5 outline-none focus:border-emerald-500"
              >
                <option value="Todos">Todos los grados</option>
                <option value="4">4.º Grado</option>
                <option value="5">5.º Grado</option>
                <option value="6">6.º Grado</option>
              </select>
            </div>

            {estudiantes.length === 0 ? (
              // Empty State
              <div className="text-center py-12 px-6 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50">
                <span className="text-4xl mb-3 block">📭</span>
                <h4 className="text-base font-black text-slate-700 mb-1">Aún no hay estudiantes</h4>
                <p className="text-xs text-slate-500 font-medium max-w-sm mx-auto mb-4">
                  Tu lista de estudiantes está vacía. Cuando los alumnos se registren o los agregues manualmente, su progreso aparecerá aquí.
                </p>
                <button className="text-emerald-600 font-bold text-xs hover:underline">
                  Ver tutorial de cómo agregar alumnos →
                </button>
              </div>
            ) : (
              <p>Aquí irá la tabla cuando haya datos...</p>
            )}
          </div>

          {/* Recursos Didácticos (Columna Derecha - Ocupa 1/3) */}
          <div className="bg-slate-900 rounded-3xl p-6 shadow-sm text-white flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">📚</span>
                <h3 className="text-lg font-black">Guías Metodológicas</h3>
              </div>
              <p className="text-slate-400 text-sm font-medium mb-6">
                Descarga el material de apoyo para complementar los módulos interactivos de ADA en el aula.
              </p>
              
              <div className="space-y-3">
                <button className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-left px-4 py-3 rounded-xl flex justify-between items-center transition-colors">
                  <div>
                    <p className="text-sm font-bold text-white">4.º Grado</p>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">PDF • 2.4 MB</p>
                  </div>
                  <span className="text-slate-400">↓</span>
                </button>
                <button className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-left px-4 py-3 rounded-xl flex justify-between items-center transition-colors">
                  <div>
                    <p className="text-sm font-bold text-white">5.º Grado</p>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">PDF • 3.1 MB</p>
                  </div>
                  <span className="text-slate-400">↓</span>
                </button>
                <button className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-left px-4 py-3 rounded-xl flex justify-between items-center transition-colors">
                  <div>
                    <p className="text-sm font-bold text-white">6.º Grado</p>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">PDF • 2.8 MB</p>
                  </div>
                  <span className="text-slate-400">↓</span>
                </button>
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t border-slate-700">
              <p className="text-xs text-slate-400 font-medium text-center">
                ¿Necesitas ayuda con la plataforma? <a href="#" className="text-emerald-400 font-bold hover:underline">Soporte Técnico</a>
              </p>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}