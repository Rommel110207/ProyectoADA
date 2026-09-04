import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, useOutlet } from 'react-router-dom';
import Navbar from './Navbar';
import adiIdea from '../../assets/adi_idea.svg';
import { obtenerReactivosPorMinijuego } from '../../features/games/gameService';
import { obtenerProgresoEstudiante } from '../../features/progress/progressService';
import { obtenerJuegoPorGrado } from '../../features/games/registroJuegos';

function EstadoJuego({ children }) {
  return <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">{children}</div>;
}

export default function GameLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const outlet = useOutlet();
  const idMinijuego = location.state?.idMinijuego;
  const gradoActual = localStorage.getItem('ada_grado') || 'Grado';
  const [reactivos, setReactivos] = useState([]);
  const [tipomecanica, setTipomecanica] = useState(location.state?.tipomecanica || 'trivia');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [completado, setCompletado] = useState(false);
  const [aprobado, setAprobado] = useState(null);
  const [puntosGuardados, setPuntosGuardados] = useState(0);
  const [intento, setIntento] = useState(0);
  const [progreso, setProgreso] = useState(0);
  const [mostrarPista, setMostrarPista] = useState(false);

  useEffect(() => {
    async function cargarDatos() {
      if (!idMinijuego) {
        setError('No se identificó el minijuego. Vuelve a la Ruta de Aprendizaje.');
        setCargando(false);
        return;
      }

      try {
        const [reactivosBD, avance] = await Promise.all([
          obtenerReactivosPorMinijuego(idMinijuego),
          obtenerProgresoEstudiante(),
        ]);
        setReactivos(reactivosBD);
        const completados = avance.filter((item) => item.fechacompletado).length;
        setProgreso(avance.length ? Math.round((completados / avance.length) * 100) : 0);

        if (!location.state?.tipomecanica && reactivosBD.length) {
          const tipos = {
            OPCION_MULTIPLE: 'trivia',
            VERDADERO_FALSO: 'verdadero_falso',
            ORDENAR: 'ordenar',
            EMPAREJAR: 'emparejar',
          };
          setTipomecanica(tipos[reactivosBD[0].tiporeactivo] || 'trivia');
        }
      } catch (err) {
        setError(err.message || 'Error al cargar el minijuego.');
      } finally {
        setCargando(false);
      }
    }

    cargarDatos();
  }, [idMinijuego, location.state]);

  const finalizarJuego = (resultado) => {
    setPuntosGuardados(resultado.puntos || 0);
    setAprobado(resultado.completado);
    setCompletado(true);
    if (resultado.completado) localStorage.setItem('ada_avance', `Actividad de ${gradoActual} completada`);
  };

  const reintentar = () => {
    setCompletado(false);
    setAprobado(null);
    setIntento((valor) => valor + 1);
  };

  if (cargando) return <div className="flex min-h-screen items-center justify-center bg-[#F8F9FD]">Cargando minijuego...</div>;

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F8F9FD] p-6">
        <div className="rounded-2xl border border-red-100 bg-red-50 p-4 font-bold text-red-800">{error}</div>
        <button onClick={() => navigate('/rutaAprendizaje')} className="font-bold text-[#5B46E0]">Volver a la ruta</button>
      </div>
    );
  }

  const ComponenteJuego = obtenerJuegoPorGrado(gradoActual, location.state?.rutajuego, tipomecanica, location.state?.tituloMinijuego);
  const contenidoJuego = children || outlet || (
    <ComponenteJuego key={intento} idMinijuego={idMinijuego} reactivosBD={reactivos} onFinalizar={finalizarJuego} />
  );

  return (
    <div className="min-h-screen bg-[#F8F9FD] text-gray-900">
      <Navbar />
      <main className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-6 p-4 md:p-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#5B46E0]">Actividad · {gradoActual}</p>
              <h1 className="mt-1 text-2xl font-bold">{location.state?.tituloMinijuego || 'Minijuego'}</h1>
            </div>
            <button onClick={() => navigate('/contenido')} className="text-sm font-bold text-gray-500 hover:text-[#5B46E0]">Salir</button>
          </div>
          {completado ? (
            <EstadoJuego>
              <div className="py-8 text-center">
                <span className="mb-4 block text-5xl">{aprobado ? '🎉' : '💪'}</span>
                <h2 className="text-3xl font-bold">{aprobado ? '¡Excelente trabajo!' : '¡Casi lo logras!'}</h2>
                <p className="mx-auto mt-2 max-w-md text-gray-500">{aprobado ? 'Actividad superada con éxito.' : `Obtuviste ${puntosGuardados} puntos. Necesitas al menos el 80% para completar la actividad.`}</p>
                <p className="my-6 text-2xl font-bold text-[#F59E0B]">+{puntosGuardados} pts</p>
                <button onClick={aprobado ? () => navigate('/rutaAprendizaje') : reintentar} className="rounded-xl bg-[#5B46E0] px-6 py-3 font-bold text-white hover:bg-[#4A36C4]">{aprobado ? 'Volver a la ruta' : 'Reintentar'}</button>
              </div>
            </EstadoJuego>
          ) : <EstadoJuego>{contenidoJuego}</EstadoJuego>}
        </section>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Tu progreso</h2><strong className="text-[#F59E0B]">{progreso}%</strong></div>
            <div className="h-3 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full bg-[#F59E0B] transition-all" style={{ width: `${progreso}%` }} /></div>
          </div>
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="mb-3 font-bold">Para recordar</h2>
            <p className="text-sm leading-6 text-gray-600">Lee con calma, identifica las ideas principales y piensa cómo aplicarías lo aprendido.</p>
          </div>
          <div className="rounded-2xl border border-[#5B46E0]/10 bg-[#5B46E0]/5 p-5 text-center">
            <img src={adiIdea} alt="ADA te acompaña" className="mx-auto h-24" />
            <button onClick={() => setMostrarPista((visible) => !visible)} className="mt-2 rounded-xl bg-[#5B46E0] px-4 py-2 text-sm font-bold text-white hover:bg-[#4A36C4]">¿Necesitas una pista?</button>
            {mostrarPista && <p className="mt-3 text-sm font-medium text-[#4A36C4]">Busca la opción que respeta los derechos y el diálogo.</p>}
          </div>
        </aside>
      </main>
    </div>
  );
}