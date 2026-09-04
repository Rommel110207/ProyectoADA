import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, useOutlet, useParams } from 'react-router-dom';
import Navbar from './Navbar';
import adiIdea from '../../assets/adi_idea.svg';
import { obtenerReactivosPorMinijuego } from '../../features/games/gameService';
import { obtenerProgresoEstudiante } from '../../features/progress/progressService';
import { obtenerJuegoLegacy, obtenerJuegoPorGrado } from '../../features/games/registroJuegos';
import { normalizarGrado } from '../../utils/grados';

function EstadoJuego({ children }) {
  return children;
}

export default function GameLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { grado: gradoParam, juegoId } = useParams();
  const gradoNormalizado = normalizarGrado(gradoParam);
  const outlet = useOutlet();
  const esRutaNueva = Boolean(gradoParam && juegoId);
  const idMinijuego = location.state?.idMinijuego;
  const gradoActual = gradoNormalizado || normalizarGrado(localStorage.getItem('ada_grado')) || '4to';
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
    if (gradoParam && gradoParam !== gradoNormalizado) {
      navigate(`/juegos/${gradoNormalizado || '4to'}/${juegoId}`, { replace: true, state: location.state });
    }
  }, [gradoParam, gradoNormalizado, juegoId, navigate, location.state]);

  useEffect(() => {
    async function cargarDatos() {
      if (!idMinijuego && !esRutaNueva) {
        setError('No se identificó el minijuego. Vuelve a la Ruta de Aprendizaje.');
        setCargando(false);
        return;
      }

      try {
        const [reactivosBD, avance] = await Promise.all([
          idMinijuego ? obtenerReactivosPorMinijuego(idMinijuego) : Promise.resolve([]),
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
  }, [idMinijuego, esRutaNueva, location.state]);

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
        <button onClick={() => navigate(`/ruta-aprendizaje/${gradoActual}`)} className="font-bold text-[#5B46E0]">Volver a la ruta</button>
      </div>
    );
  }

  const ComponenteJuego = esRutaNueva
    ? obtenerJuegoPorGrado(gradoActual, juegoId)
    : obtenerJuegoLegacy(gradoActual, location.state?.rutajuego, tipomecanica, location.state?.tituloMinijuego);
  const contenidoJuego = children || outlet || (
    ComponenteJuego ? <ComponenteJuego key={intento} idMinijuego={idMinijuego} reactivosBD={reactivos} onFinalizar={finalizarJuego} /> : (
      <div className="py-10 text-center"><h2 className="text-2xl font-bold">Juego no encontrado</h2><p className="mt-2 text-gray-500">La actividad no pertenece al grado seleccionado.</p></div>
    )
  );

  return (
    <div className="game-layout min-h-screen bg-[#F8F9FD] text-gray-900">
      <Navbar />
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 bg-[#F8F9FD] min-h-screen mx-auto w-full max-w-7xl">
        <section className="lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#5B46E0]">Actividad · {gradoActual}</p>
              <h1 className="mt-1 text-2xl font-bold">{location.state?.tituloMinijuego || juegoId || 'Minijuego'}</h1>
            </div>
            <button onClick={() => navigate(-1)} className="text-sm font-bold text-gray-500 hover:text-[#5B46E0]">Salir</button>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            {completado ? (
              <EstadoJuego>
              <div className="py-8 text-center">
                <span className="mb-4 block text-5xl">{aprobado ? '🎉' : '💪'}</span>
                <h2 className="text-3xl font-bold">{aprobado ? '¡Excelente trabajo!' : '¡Casi lo logras!'}</h2>
                <p className="mx-auto mt-2 max-w-md text-gray-500">{aprobado ? 'Actividad superada con éxito.' : `Obtuviste ${puntosGuardados} puntos. Necesitas al menos el 80% para completar la actividad.`}</p>
                <p className="my-6 text-2xl font-bold text-[#F59E0B]">+{puntosGuardados} pts</p>
                <button onClick={aprobado ? () => navigate(`/ruta-aprendizaje/${gradoActual}`) : reintentar} className="rounded-xl bg-[#5B46E0] px-6 py-3 font-bold text-white hover:bg-[#4A36C4]">{aprobado ? 'Volver a la ruta' : 'Reintentar'}</button>
              </div>
              </EstadoJuego>
            ) : <EstadoJuego>{contenidoJuego}</EstadoJuego>}
          </div>
        </section>

        <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-24 lg:h-fit">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Tu progreso</h2><strong className="text-[#5B46E0]">{progreso}%</strong></div>
            <div className="h-3 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full bg-[#5B46E0] transition-all" style={{ width: `${progreso}%` }} /></div>
          </div>
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="mb-3 font-bold">Para recordar</h2>
            <p className="text-sm leading-6 text-gray-600">Lee con calma, identifica las ideas principales y piensa cómo aplicarías lo aprendido.</p>
          </div>
          <div className="rounded-2xl border border-gray-100 bg-white p-5 text-center shadow-sm">
            <img src={adiIdea} alt="ADA te acompaña" className="mx-auto h-24" />
            <button onClick={() => setMostrarPista((visible) => !visible)} className="mt-2 bg-[#5B46E0] hover:bg-[#4A36C4] text-white font-semibold rounded-xl px-6 py-3 transition-colors">Ver pista</button>
            {mostrarPista && <p className="mt-3 text-sm font-medium text-[#4A36C4]">Busca la opción que respeta los derechos y el diálogo.</p>}
          </div>
        </aside>
      </main>
    </div>
  );
}