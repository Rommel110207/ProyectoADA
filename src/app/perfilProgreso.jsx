import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import { supabase } from '../lib/supabaseClient';
import { obtenerProgresoEstudiante, obtenerInsigniasEstudiante } from '../features/progress/progressService';

export default function PerfilProgreso() {
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(true);
  const [perfilBD, setPerfilBD] = useState(null);
  const [usuarioAuth, setUsuarioAuth] = useState(null);
  const [progreso, setProgreso] = useState([]);
  const [insignias, setInsignias] = useState([]);

  useEffect(() => {
    async function CargarPerfilCompleto() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          setUsuarioAuth(user);
          const { data } = await supabase
            .from('perfilusuario')
            .select('*')
            .eq('idusuario', user.id)
            .single();

          if (data) setPerfilBD(data);

          const [progresoData, insigniasData] = await Promise.allSettled([
            obtenerProgresoEstudiante(),
            obtenerInsigniasEstudiante(),
          ]);

          if (progresoData.status === 'fulfilled') setProgreso(progresoData.value);
          if (insigniasData.status === 'fulfilled') setInsignias(insigniasData.value);
        }
      } catch (err) {
        console.error("Error al consultar perfil:", err);
      } finally {
        setCargando(false);
      }
    }

    CargarPerfilCompleto();
  }, []);

  // Lectura unificada sin fallos de "Grado no registrado"
  const nombreMostrado = perfilBD?.nombre
    || usuarioAuth?.user_metadata?.nombre
    || usuarioAuth?.email?.split('@')[0]
    || 'Estudiante';

  const gradoMostrado = perfilBD?.grado
    || usuarioAuth?.user_metadata?.grado
    || localStorage.getItem('ada_grado')
    || '4.º Grado (Primaria)';

  const regionMostrada = perfilBD?.region
    || usuarioAuth?.user_metadata?.region
    || 'Jinotega';

  // Estadísticas reales: suma de progresoestudiante y conteo de insigniaobtenida
  const puntosMostrados = progreso.reduce((total, p) => total + (p.mejorpuntaje || 0), 0);
  const insigniasMostradas = insignias.length;
  const actividadesCompletadas = progreso.filter((p) => p.fechacompletado).length;
  const avanceMostrado = actividadesCompletadas > 0
    ? `${actividadesCompletadas} actividad${actividadesCompletadas === 1 ? '' : 'es'} completada${actividadesCompletadas === 1 ? '' : 's'}`
    : 'Aún sin actividades completadas';

  const inicial = nombreMostrado.charAt(0).toUpperCase();

  if (cargando) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans">
        <p className="text-slate-500 font-bold animate-pulse">Cargando perfil...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 flex flex-col items-center font-sans">
      <div className="w-full max-w-5xl bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
        
        {/* Encabezado Principal */}
        <header className="flex justify-between items-center pb-6 border-b border-slate-100 mb-8">
          <img src={logoHorizontal} alt="ADA Logo" className="h-9 w-auto object-contain" />
          <button
            onClick={() => navigate('/rutaAprendizaje')}
            className="text-slate-500 hover:text-indigo-600 font-bold text-sm transition-colors"
          >
            ← Inicio
          </button>
        </header>

        {}
        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/60 flex items-center gap-6 mb-8">
          <div className="w-20 h-20 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-3xl shadow-sm">
            {inicial}
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-800">{nombreMostrado}</h1>
            <p className="text-sm font-semibold text-slate-500">
              {gradoMostrado} · {regionMostrada}
            </p>
            <span className="inline-block mt-2 text-[10px] font-bold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full uppercase">
              ESTUDIANTE
            </span>
          </div>
        </div>

        {/* Resumen de Estadísticas de Juego */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-amber-50/50 border border-amber-200/80 rounded-2xl p-6 text-center">
            <span className="text-3xl mb-1 block">⭐</span>
            <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">Mis puntos</span>
            <p className="text-2xl font-black text-amber-900 mt-1">{puntosMostrados} pts</p>
          </div>

          <div className="bg-purple-50/50 border border-purple-200/80 rounded-2xl p-6 text-center">
            <span className="text-3xl mb-1 block">🏅</span>
            <span className="text-xs font-bold text-purple-700 uppercase tracking-wider">Mis insignias</span>
            <p className="text-2xl font-black text-purple-900 mt-1">{insigniasMostradas} obtenidas</p>
          </div>

          <div className="bg-emerald-50/50 border border-emerald-200/80 rounded-2xl p-6 text-center">
            <span className="text-3xl mb-1 block">📚</span>
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Mi avance</span>
            <p className="text-base font-bold text-emerald-900 mt-2">{avanceMostrado}</p>
          </div>
        </div>

        {insignias.length > 0 && (
          <div className="mb-8">
            <h2 className="text-sm font-black text-slate-500 uppercase tracking-wider mb-3">Mis insignias</h2>
            <div className="flex flex-wrap gap-3">
              {insignias.map((i) => (
                <span
                  key={i.idinsignia}
                  className="bg-purple-50 border border-purple-200 text-purple-800 text-sm font-bold px-4 py-2 rounded-full"
                >
                  🥇 {i.insignia?.nombre || 'Insignia'}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Continua Aprendiendo */}
        <div className="bg-indigo-900 text-white rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-300">SIGUIENTE META</span>
            <h3 className="text-2xl font-extrabold mt-1 mb-2">¡Sigue aprendiendo, {nombreMostrado}!</h3>
            <p className="text-indigo-200 text-sm">Completa más lecciones para aumentar tu nivel.</p>
          </div>
          <button
            onClick={() => navigate('/rutaAprendizaje')}
            className="bg-amber-400 hover:bg-amber-300 text-indigo-950 font-black px-6 py-3 rounded-xl transition-all w-full md:w-auto whitespace-nowrap"
          >
            Continuar actividad
          </button>
        </div>

      </div>
    </div>
  );
}