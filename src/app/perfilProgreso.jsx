import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import { supabase } from '../lib/supabaseClient';
import { obtenerInsigniasEstudiante } from '../features/progress/progressService';
import { normalizarGrado } from '../utils/grados';

export default function PerfilProgreso() {
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(true);
  const [perfilBD, setPerfilBD] = useState(null);
  const [usuarioAuth, setUsuarioAuth] = useState(null);
  const [insignias, setInsignias] = useState([]);
  const [puntosLocales, setPuntosLocales] = useState(0);
  const [insigniasLocales, setInsigniasLocales] = useState([]);
  const [completadasLocales, setCompletadasLocales] = useState(0);

  useEffect(() => {
    setPuntosLocales(Number(localStorage.getItem('ada_puntos')) || 0);
    setCompletadasLocales(Number(localStorage.getItem('ada_completadas')) || 0);

    try {
      const insigniasGuardadas = JSON.parse(localStorage.getItem('ada_insignias') || '[]');
      setInsigniasLocales(Array.isArray(insigniasGuardadas) ? insigniasGuardadas : []);
    } catch {
      setInsigniasLocales([]);
    }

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

          const [insigniasData] = await Promise.allSettled([obtenerInsigniasEstudiante()]);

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
  const gradoRuta = normalizarGrado(gradoMostrado) || '4to';

  const regionMostrada = perfilBD?.region
    || usuarioAuth?.user_metadata?.region
    || 'Jinotega';

  // Estadísticas reales: suma de progresoestudiante y conteo de insigniaobtenida
  const puntosMostrados = puntosLocales;
  const insigniasMostradas = insigniasLocales.length;
  const actividadesCompletadas = completadasLocales;
  const avanceMostrado = actividadesCompletadas > 0
    ? `${actividadesCompletadas} actividad${actividadesCompletadas === 1 ? '' : 'es'} completada${actividadesCompletadas === 1 ? '' : 's'}`
    : 'Aún sin actividades completadas';

  const inicial = nombreMostrado.charAt(0).toUpperCase();

  if (cargando) {
    return (
      <div className="min-h-screen bg-ada-bg flex items-center justify-center font-body gap-3">
        <div className="w-6 h-6 border-4 border-ada-purple border-t-transparent rounded-full animate-spin"></div>
        <p className="text-ada-text-secondary font-display font-bold">Cargando perfil...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ada-bg p-6 flex flex-col items-center font-body">
      <div className="w-full max-w-5xl bg-white rounded-3xl p-8 shadow-sm border border-ada-bg-secondary">
        
        {/* Encabezado Principal */}
        <header className="flex justify-between items-center pb-6 border-b border-ada-bg-secondary mb-8">
          <img src={logoHorizontal} alt="ADA Logo" className="h-9 w-auto object-contain" />
          <button
            onClick={() => navigate(`/ruta-aprendizaje/${gradoRuta}`)}
            className="text-ada-text-secondary hover:text-ada-purple font-display font-bold text-sm transition-colors"
          >
            ← Inicio
          </button>
        </header>

        {/* Tarjeta de Usuario */}
        <div className="bg-ada-bg rounded-3xl p-6 border border-ada-bg-secondary flex items-center gap-6 mb-8">
          <div className="w-20 h-20 rounded-2xl bg-ada-purple text-white flex items-center justify-center font-display font-black text-3xl shadow-sm">
            {inicial}
          </div>
          <div>
            <h1 className="text-2xl font-display font-black text-ada-text">{nombreMostrado}</h1>
            <p className="text-sm font-medium text-ada-text-secondary mt-1">
              {gradoMostrado} · {regionMostrada}
            </p>
            <span className="inline-block mt-3 text-[10px] font-display font-bold bg-ada-purple-disabled text-ada-purple px-3 py-1 rounded-full uppercase tracking-widest">
              ESTUDIANTE
            </span>
          </div>
        </div>

        {/* Resumen de Estadísticas de Juego */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-ada-warning-bg border border-ada-warning/20 rounded-3xl p-6 text-center shadow-sm">
            <span className="text-3xl mb-2 block">⭐</span>
            <span className="text-xs font-display font-bold text-ada-warning-text uppercase tracking-wider">Mis puntos</span>
            <p className="text-2xl font-display font-black text-ada-warning-text mt-1">{puntosMostrados} pts</p>
          </div>

          <div className="bg-ada-purple-disabled border border-ada-purple/20 rounded-3xl p-6 text-center shadow-sm">
            <span className="text-3xl mb-2 block">🏅</span>
            <span className="text-xs font-display font-bold text-ada-purple uppercase tracking-wider">Mis insignias</span>
            <p className="text-2xl font-display font-black text-ada-purple-pressed mt-1">{insigniasMostradas} obtenidas</p>
          </div>

          <div className="bg-ada-success-bg border border-ada-success/20 rounded-3xl p-6 text-center shadow-sm">
            <span className="text-3xl mb-2 block">📚</span>
            <span className="text-xs font-display font-bold text-ada-success-text uppercase tracking-wider">Mi avance</span>
            <p className="text-base font-display font-bold text-ada-success-text mt-2">{avanceMostrado}</p>
          </div>
        </div>

        {insignias.length > 0 && (
          <div className="mb-10">
            <h2 className="text-sm font-display font-black text-ada-text-secondary uppercase tracking-widest mb-4">Mis insignias</h2>
            <div className="flex flex-wrap gap-3">
              {insignias.map((i) => (
                <span
                  key={i.idinsignia}
                  className="bg-ada-purple-disabled border border-ada-purple/20 text-ada-purple-pressed text-sm font-display font-bold px-4 py-2 rounded-full shadow-sm"
                >
                  🥇 {i.insignia?.nombre || 'Insignia'}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Continua Aprendiendo */}
        <div className="bg-ada-night text-white rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-ada-purple rounded-full blur-[60px] opacity-30 -z-0"></div>
          
          <div className="z-10 text-center md:text-left">
            <span className="text-xs font-display font-bold uppercase tracking-widest text-ada-yellow">SIGUIENTE META</span>
            <h3 className="text-2xl font-display font-black mt-2 mb-2">¡Sigue aprendiendo, {nombreMostrado}!</h3>
            <p className="text-ada-bg-secondary text-sm font-medium">Completa más lecciones para aumentar tu nivel.</p>
          </div>
          <button
            onClick={() => navigate(`/ruta-aprendizaje/${gradoRuta}`)}
            className="z-10 bg-ada-yellow hover:bg-ada-warning text-ada-warning-text font-display font-black px-8 py-4 rounded-xl transition-all w-full md:w-auto whitespace-nowrap shadow-md focus:ring-2 focus:ring-ada-yellow"
          >
            Continuar actividad
          </button>
        </div>

      </div>
    </div>
  );
}