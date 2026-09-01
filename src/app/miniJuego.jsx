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
  
  // Para juegos no conectados
  const [completado, setCompletado] = useState(false);
  const [puntosGuardados, setPuntosGuardados] = useState(0);
  const [insigniaObtenida, setInsigniaObtenida] = useState(null);

  useEffect(() => {
    if (!idMinijuego) {
      setError('No se identificó el minijuego. Vuelve a la Ruta de Aprendizaje.');
      setCargando(false);
      return;
    }

    const cargarDatos = async () => {
      try {
        // En un flujo ideal, esto se obtiene del location.state (que lo pasa ContenidoEducativo)
        // Pero necesitamos tipomecanica para saber qué juego es.
        // Como ContenidoEducativo ya lo sacó de la BD (obtenerMinijuegosPorCompetencia), 
        // debería pasarlo, pero por si acaso, lo leemos de los reactivos o suponemos.
        // Ojo: obtenerReactivosPorMinijuego nos da los reactivos.
        
        // Haremos trampa limpia: Si hay reactivos, asumimos tipo según el primer reactivo.
        // tiporeactivo: OPCION_MULTIPLE -> trivia
        // tiporeactivo: VERDADERO_FALSO -> verdadero_falso
        
        const data = await obtenerReactivosPorMinijuego(idMinijuego);
        setReactivos(data);
        
        // Determinar mecánica por el location o deduciéndola
        const mecanicaDelLocation = location.state?.tipomecanica;
        if (mecanicaDelLocation) {
          setMinijuegoBD({ tipomecanica: mecanicaDelLocation });
        } else if (data.length > 0) {
           const tipo = data[0].tiporeactivo;
           if (tipo === 'OPCION_MULTIPLE') setMinijuegoBD({ tipomecanica: 'trivia' });
           else if (tipo === 'VERDADERO_FALSO') setMinijuegoBD({ tipomecanica: 'verdadero_falso' });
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
    // Si el componente hijo ya guardó (como haremos con Trivia y VerdaderoFalso) no hacemos nada extra aquí
    // Pero si el componente nos pasa un resultado, podemos guardarlo (o lo hace el componente).
    
    // Por diseño, TriviaJuego y VerdaderoFalso se conectarán y llamarán a la RPC ellos mismos, o nos lo pasarán
    // Para simplificar, haremos que el componente hijo llame a la función, y aquí solo navegamos a resultados
    
    // Guardamos en local para la pantalla de completado (temporal o real)
    setPuntosGuardados(resultado.puntos || 0);
    setInsigniaObtenida(resultado.insignia);
    setCompletado(true);
    localStorage.setItem('ada_avance', `Actividad de ${gradoActual} completada`);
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
        <div className="text-center py-10 w-full max-w-2xl bg-white rounded-3xl p-8 shadow-sm">
            <span className="text-6xl mb-4 block">🎉</span>
            <h2 className="text-3xl font-black text-slate-800 mb-2">¡Excelente Trabajo!</h2>
            <p className="text-slate-500 mb-6">El resultado ha sido procesado.</p>
            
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
      </div>
    );
  }

  // Si hay un juego seleccionado, obtener su componente del registro
  const tipomecanica = minijuegoBD?.tipomecanica || 'trivia';
  const ComponenteJuego = REGISTRO_JUEGOS[tipomecanica];

  const juegosConectados = ['trivia', 'verdadero_falso','clasificar'];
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
          idMinijuego={idMinijuego}
          reactivosBD={reactivos} // Se los pasamos a los juegos conectados
          onFinalizar={handleFinalizarJuego} 
        />
      </main>
    </div>
  );
}