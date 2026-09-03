import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import { obtenerReactivosPorMinijuego } from '../features/games/gameService';

// Importar el registro de todos los juegos dinámicos
import { REGISTRO_JUEGOS } from '../features/games/registroJuegos';

export default function MiniJuego() {
  const navigate = useNavigate();
  const location = useLocation();

  const idMinijuego = location.state?.idMinijuego;
  const gradoActual = localStorage.getItem('ada_grado') || 'Grado';
  
  // Almacenar el minijuego de la BD
  const [minijuegoBD, setMinijuegoBD] = useState(null);
  const [reactivos, setReactivos] = useState([]);
  
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  
  // Para juegos no conectados o conectados
  const [completado, setCompletado] = useState(false);
  const [aprobado, setAprobado] = useState(null); // null = en curso, true/false = terminado
  const [puntosGuardados, setPuntosGuardados] = useState(0);
  const [insigniaObtenida, setInsigniaObtenida] = useState(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!idMinijuego) {
      setError('No se identificó el minijuego. Vuelve a la Ruta de Aprendizaje.');
      setCargando(false);
      return;
    }

    const cargarDatos = async () => {
      try {
        const data = await obtenerReactivosPorMinijuego(idMinijuego);
        setReactivos(data);
        
        const mecanicaDelLocation = location.state?.tipomecanica;
        if (mecanicaDelLocation) {
          setMinijuegoBD({ tipomecanica: mecanicaDelLocation });
        } else if (data.length > 0) {
           const tipo = data[0].tiporeactivo;
           if (tipo === 'OPCION_MULTIPLE') setMinijuegoBD({ tipomecanica: 'trivia' });
           else if (tipo === 'VERDADERO_FALSO') setMinijuegoBD({ tipomecanica: 'verdadero_falso' });
           else if (tipo === 'ORDENAR') setMinijuegoBD({ tipomecanica: 'ordenar' });
           else if (tipo === 'EMPAREJAR') setMinijuegoBD({ tipomecanica: 'emparejar' });
           // Nota: 'CLASIFICAR' no existe como TipoReactivo (la restricción de la BD solo
           // permite OPCION_MULTIPLE, VERDADERO_FALSO, ARRASTRAR_SOLTAR, ORDENAR, EMPAREJAR). El
           // minijuego "Clasificar" usa reactivos VERDADERO_FALSO por dentro; lo que lo
           // distingue es Minijuego.TipoMecanica, no este campo.
           else setMinijuegoBD({ tipomecanica: 'trivia' }); // default fallback
        } else {
           setMinijuegoBD({ tipomecanica: 'trivia' }); // fallback
        }

      } catch (err) {
        setError(err.message || 'Error al cargar el minijuego.');
      } finally {
        setCargando(false);
      }
    };
    cargarDatos();
  }, [idMinijuego, location.state]);

  const handleFinalizarJuego = async (resultado) => {
    setPuntosGuardados(resultado.puntos || 0);
    setInsigniaObtenida(resultado.insignia);
    setAprobado(resultado.completado); // true = 80% o mas, false = fracaso
    setCompletado(true);
    if (resultado.completado) {
      localStorage.setItem('ada_avance', `Actividad de ${gradoActual} completada`);
    }
  };

  const handleReintentar = () => {
    setCompletado(false);
    setAprobado(null);
    setIntento((prev) => prev + 1); // Fuerza el reinicio del componente hijo
  };

  if (cargando) {
    return <div className="min-h-screen bg-slate-50 p-6 flex justify-center items-center font-sans">Cargando minijuego...</div>;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 flex flex-col items-center font-sans">
        <div className="bg-rose-100 text-rose-900 p-4 rounded-xl font-bold mb-6">{error}</div>
        <button onClick={() => navigate('/rutaAprendizaje')} className="text-indigo-600 font-bold">Volver a la ruta</button>
      </div>
    );
  }

  if (completado) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 flex flex-col items-center font-sans">
        {aprobado ? (
          <div className="text-center py-10 w-full max-w-2xl bg-white rounded-3xl p-8 shadow-sm">
              <span className="text-6xl mb-4 block">🎉</span>
              <h2 className="text-3xl font-black text-slate-800 mb-2">¡Excelente Trabajo!</h2>
              <p className="text-slate-500 mb-6">Actividad superada con éxito.</p>
              
              <div className="inline-flex gap-6 bg-slate-50 p-6 rounded-2xl border border-slate-200/60 mb-8">
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase">Puntos obtenidos</span>
                  <p className="text-2xl font-black text-amber-600">+{puntosGuardados} pts</p>
                </div>
                
                {insigniaObtenida && (
                  <>
                    <div className="border-r border-slate-200"></div>
                    <div>
                      <span className="text-xs font-bold text-slate-400 uppercase">Insignia ganada</span>
                      <p className="text-2xl font-black text-purple-600">🥇 {insigniaObtenida.nombre || insigniaObtenida}</p>
                    </div>
                  </>
                )}
              </div>
  
              <div>
                <button
                  onClick={() => navigate('/rutaAprendizaje')}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-xl transition-all w-full shadow-md"
                >
                  Volver a la Ruta de Aprendizaje
                </button>
              </div>
          </div>
        ) : (
          <div className="text-center py-10 w-full max-w-2xl bg-white rounded-3xl p-8 shadow-sm">
            <span className="text-6xl mb-4 block">💪</span>
            <h2 className="text-3xl font-black text-slate-800 mb-2">¡Casi lo logras!</h2>
            <p className="text-slate-500 mb-6">
              Necesitas al menos el 80% de aciertos para completar esta actividad.
              Obtuviste {puntosGuardados} pts. ¡Inténtalo de nuevo!
            </p>
            <button
              onClick={handleReintentar}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-xl transition-all w-full shadow-md mb-4"
            >
              Reintentar 🔄
            </button>
            <button
              onClick={() => navigate('/rutaAprendizaje')}
              className="text-slate-500 font-bold px-6 py-3 transition-all hover:text-slate-700"
            >
              Volver a la ruta por ahora
            </button>
          </div>
        )}
      </div>
    );
  }

  // Si hay un juego seleccionado, obtener su componente del registro
  const tipomecanica = minijuegoBD?.tipomecanica || 'trivia';
  const ComponenteJuego = REGISTRO_JUEGOS[tipomecanica];

  const juegosConectados = ['trivia', 'verdadero_falso', 'clasificar', 'ordenar', 'emparejar'];
  const estaConectado = juegosConectados.includes(tipomecanica);

  if (!ComponenteJuego) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <span className="text-6xl mb-4">⚠️</span>
        <h2 className="text-2xl font-black text-slate-800 mb-2">Juego no encontrado</h2>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Encabezado */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <img src={logoHorizontal} alt="ADA Logo" className="h-7 w-auto object-contain" />
          <span className="bg-slate-100 text-slate-600 text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-wider hidden sm:inline-block">
            {tipomecanica.replace('_', ' ')}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs font-bold bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full uppercase">
            {gradoActual}
          </span>
          <button 
            onClick={() => navigate('/rutaAprendizaje')} 
            className="text-xs font-bold text-slate-500 hover:text-rose-600 transition-colors"
          >
            ❌ Salir
          </button>
        </div>
      </header>

      <main className="p-4 md:p-6 w-full max-w-5xl mx-auto mt-4">
        {!estaConectado && (
          <div className="bg-amber-100 text-amber-900 p-4 rounded-xl font-bold mb-6 flex items-center gap-2">
            <span>⚠️</span> Este tipo de actividad todavía no está conectado a tu progreso real. Es solo una prueba visual.
          </div>
        )}
        
        <ComponenteJuego 
          key={intento}
          idMinijuego={idMinijuego}
          reactivosBD={reactivos} // Se los pasamos a los juegos conectados
          onFinalizar={handleFinalizarJuego} 
        />
      </main>
    </div>
  );
}
