import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';

// Importar el registro de todos los juegos dinámicos
import { REGISTRO_JUEGOS } from '../features/games/registroJuegos';

export default function MiniJuego() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Para pruebas: Si no viene un juego por la navegación, mostramos una lista para elegir
  const [juegoSeleccionado, setJuegoSeleccionado] = useState(
    location.state?.juego || null
  );

  const gradoActual = localStorage.getItem('ada_grado') || '4.º Grado';

  // Manejador cuando un juego se completa
  const handleFinalizarJuego = (resultado) => {
    // Aquí puedes guardar el resultado en Supabase si lo deseas
    
    // Guardar estadísticas locales temporalmente
    const puntosPrevios = Number(localStorage.getItem('ada_puntos')) || 0;
    const insigniasPrevias = Number(localStorage.getItem('ada_insignias')) || 0;

    localStorage.setItem('ada_puntos', puntosPrevios + (resultado.puntos || 100));
    if (resultado.insignia) {
      localStorage.setItem('ada_insignias', insigniasPrevias + 1);
    }
    localStorage.setItem('ada_avance', `Actividad de ${gradoActual} completada`);

    // Pasar el resultado a la pantalla final
    navigate('/resultadoActividad', { state: { resultado } });
  };

  // Si no se ha seleccionado un juego (ej. entrando directo a la ruta), mostrar selector de pruebas
  if (!juegoSeleccionado) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 flex flex-col items-center font-sans">
        <header className="w-full max-w-4xl flex justify-between items-center pb-6 border-b border-slate-100 mb-8">
          <img src={logoHorizontal} alt="ADA Logo" className="h-9 w-auto object-contain" />
          <button 
            onClick={() => navigate('/rutaAprendizaje')} 
            className="text-sm font-bold text-slate-500 hover:text-indigo-600"
          >
            ← Volver a la ruta
          </button>
        </header>

        <div className="w-full max-w-4xl bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
          <h2 className="text-2xl font-black text-slate-800 mb-2">🎮 Menú de Pruebas de Minijuegos</h2>
          <p className="text-slate-500 mb-8 font-medium">
            Selecciona uno de los juegos dinámicos creados para probar su funcionamiento. En producción, 
            esta selección se hará automáticamente según la unidad en la que vaya el estudiante.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.keys(REGISTRO_JUEGOS).map((clave) => (
              <button
                key={clave}
                onClick={() => setJuegoSeleccionado(clave)}
                className="bg-indigo-50 hover:bg-indigo-600 hover:text-white text-indigo-700 font-bold p-4 rounded-2xl text-left transition-all border border-indigo-100 hover:shadow-md flex flex-col items-start gap-2 group"
              >
                <span className="text-xs uppercase tracking-widest font-black opacity-60 group-hover:opacity-100">Jugar</span>
                <span className="text-lg capitalize">{clave.replace('_', ' ')}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Si hay un juego seleccionado, obtener su componente del registro
  const ComponenteJuego = REGISTRO_JUEGOS[juegoSeleccionado];

  if (!ComponenteJuego) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <span className="text-6xl mb-4">⚠️</span>
        <h2 className="text-2xl font-black text-slate-800 mb-2">Juego no encontrado</h2>
        <p className="text-slate-500 mb-6">El juego '{juegoSeleccionado}' no existe en el registro.</p>
        <button 
          onClick={() => setJuegoSeleccionado(null)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-xl transition-all"
        >
          Volver al menú de pruebas
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Encabezado mínimo superior (opcional, algunos juegos pueden traer el suyo) */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <img src={logoHorizontal} alt="ADA Logo" className="h-7 w-auto object-contain" />
          <span className="bg-slate-100 text-slate-600 text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-wider hidden sm:inline-block">
            {juegoSeleccionado.replace('_', ' ')}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs font-bold bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full uppercase">
            {gradoActual}
          </span>
          <button 
            onClick={() => setJuegoSeleccionado(null)} 
            className="text-xs font-bold text-slate-500 hover:text-rose-600 transition-colors"
          >
            ❌ Salir del juego
          </button>
        </div>
      </header>

      {/* Renderizado dinámico del juego seleccionado */}
      <main className="p-4 md:p-6 w-full max-w-5xl mx-auto mt-4">
        <ComponenteJuego 
          // datos={datosDeLaBD} -> Por ahora usamos los datos por defecto del componente
          onFinalizar={handleFinalizarJuego} 
        />
      </main>
    </div>
  );
}