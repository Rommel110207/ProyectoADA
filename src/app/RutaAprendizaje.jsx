import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import { supabase } from '../lib/supabaseClient';
import { obtenerPerfilUsuario } from '../features/auth/authService';

export default function RutaAprendizaje() {
  const navigate = useNavigate();
  const location = useLocation();

  // Fallback directo: si no hay estado, busca en localStorage o asigna 4.º Grado por defecto
  const [grado, setGrado] = useState(() => {
    return location.state?.grado || localStorage.getItem('ada_grado') || '4.º Grado';
  });

  const [usuario, setUsuario] = useState('Estudiante');

  useEffect(() => {
    async function obtenerNombre() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: perfil } = await obtenerPerfilUsuario(user.id);
          const nombreReal = perfil?.nombre || user.user_metadata?.nombre || user.email?.split('@')[0];
          if (nombreReal) setUsuario(nombreReal);
        }
      } catch (e) {
        console.error("Error obteniendo usuario:", e);
      }
    }
    obtenerNombre();
  }, []);

  // Módulos/Unidades de aprendizaje para Primaria
  const unidades = [
    {
      id: 1,
      titulo: 'Unidad 1: Conociendo mis Emociones',
      descripcion: 'Aprende a identificar y gestionar lo que sientes en el entorno escolar.',
      estado: 'completado',
      actividades: '3 / 3 actividades'
    },
    {
      id: 2,
      titulo: 'Unidad 2: Decisiones Seguras',
      descripcion: 'Estrategias para tomar decisiones conscientes y seguras en tu día a día.',
      estado: 'en_progreso',
      actividades: '1 / 3 actividades'
    },
    {
      id: 3,
      titulo: 'Unidad 3: Convivencia y Respeto',
      descripcion: 'Fomentando la empatía y la resolución pacífica de conflictos.',
      estado: 'bloqueado',
      actividades: '0 / 3 actividades'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-6 flex flex-col items-center font-sans">
      <div className="w-full max-w-5xl bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
        
        {/* Encabezado Principal con Logo Oficial */}
        <header className="flex justify-between items-center pb-6 border-b border-slate-100 mb-8">
          <img src={logoHorizontal} alt="ADA Logo" className="h-9 w-auto object-contain" />
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate('/perfil')}
              className="text-slate-600 hover:text-indigo-600 font-bold text-sm transition-colors"
            >
              Mi Perfil ({usuario})
            </button>
            <button 
              onClick={() => navigate('/seleccionGrado')}
              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs px-3 py-2 rounded-xl transition-all"
            >
              Cambiar Grado
            </button>
          </div>
        </header>

        {/* Banner de Bienvenida */}
        <div className="bg-indigo-900 text-white rounded-2xl p-8 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
              RUTA DE APRENDIZAJE · {grado.toUpperCase()}
            </span>
            <h1 className="text-3xl font-black mt-1">¡Hola de nuevo, {usuario}! 👋</h1>
            <p className="text-indigo-200 text-sm mt-1">Continúa con tus lecciones para ganar más insignias.</p>
          </div>
          <button 
            onClick={() => navigate('/miniJuego')}
            className="bg-amber-400 hover:bg-amber-300 text-indigo-950 font-black px-6 py-3 rounded-xl transition-all shadow-md"
          >
            Continuar lección
          </button>
        </div>

        {/* Lista de Unidades */}
        <h2 className="text-xl font-bold text-slate-800 mb-4">Unidades de Estudio</h2>
        <div className="space-y-4">
          {unidades.map((unidad) => (
            <div 
              key={unidad.id}
              className={`p-6 rounded-2xl border transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                unidad.estado === 'en_progreso' 
                  ? 'bg-indigo-50/50 border-indigo-200 shadow-sm' 
                  : unidad.estado === 'completado' 
                  ? 'bg-emerald-50/40 border-emerald-200' 
                  : 'bg-slate-50 border-slate-200 opacity-60'
              }`}
            >
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="font-extrabold text-slate-800 text-lg">{unidad.titulo}</h3>
                  {unidad.estado === 'completado' && (
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      COMPLETADO
                    </span>
                  )}
                  {unidad.estado === 'en_progreso' && (
                    <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      EN CURSO
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 font-medium">{unidad.descripcion}</p>
                <span className="text-[11px] font-bold text-slate-400 mt-2 block">{unidad.actividades}</span>
              </div>

              <button 
                onClick={() => navigate('/miniJuego')}
                disabled={unidad.estado === 'bloqueado'}
                className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap ${
                  unidad.estado === 'bloqueado'
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'
                }`}
              >
                {unidad.estado === 'bloqueado' ? 'Bloqueado' : 'Entrar a la unidad'}
              </button>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}