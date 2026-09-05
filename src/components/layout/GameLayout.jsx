import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, useOutlet, useParams } from 'react-router-dom';
import Navbar from './Navbar';
import adiIdea from '../../assets/adi_idea.svg';
import { obtenerMinijuegoPorId, obtenerReactivosPorMinijuego, registrarResultadoMinijuego } from '../../features/games/gameService';
import { obtenerProgresoEstudiante } from '../../features/progress/progressService';
import { obtenerUnidadesPorGrado, obtenerMinijuegosPorUnidad } from '../../features/catalog/catalogoService';
import { obtenerJuegoLegacy, obtenerJuegoPorGrado } from '../../features/games/registroJuegos';
import { normalizarGrado } from '../../utils/grados';

function EstadoJuego({ children }) {
  return children;
}

const FRASES_REPETICION = [
  '¡Qué bien que sigues practicando! Repetir te ayuda a recordar mejor.',
  'Ya dominas esta actividad — cada repaso refuerza lo aprendido.',
  'Practicar de nuevo es una excelente forma de aprender. ¡Sigue así!',
  'La constancia es parte de aprender. ¡Buen trabajo repasando!',
];

const TOTAL_UNIDADES_ESPERADAS_POR_GRADO = {
  '4to': 5,
  '5to': 5,
  '6to': 5,
};

const obtenerTotalUnidadesParaProgreso = (grado, unidadesDelGrado) => {
  const totalDesdeBD = unidadesDelGrado.length;
  const totalEsperado = TOTAL_UNIDADES_ESPERADAS_POR_GRADO[grado] || totalDesdeBD;
  return Math.max(totalDesdeBD, totalEsperado);
};

export default function GameLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { grado: gradoParam, juegoId } = useParams();
  const gradoNormalizado = normalizarGrado(gradoParam);
  const outlet = useOutlet();
  const esRutaNueva = Boolean(gradoParam && juegoId);
  const idMinijuego = location.state?.idMinijuego;
  const gradoActual = gradoNormalizado || normalizarGrado(localStorage.getItem('ada_grado')) || '4to';
  const [minijuegoBD, setMinijuegoBD] = useState(null);
  const [reactivos, setReactivos] = useState([]);
  const [tipomecanica, setTipomecanica] = useState(location.state?.tipomecanica || 'trivia');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [completado, setCompletado] = useState(false);
  const [aprobado, setAprobado] = useState(null);
  const [esPrimeraVez, setEsPrimeraVez] = useState(true);
  const [fraseRepeticion, setFraseRepeticion] = useState('');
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
        const [minijuego, reactivosBD, avance, unidadesDelGrado] = await Promise.all([
          idMinijuego ? obtenerMinijuegoPorId(idMinijuego) : Promise.resolve(null),
          idMinijuego ? obtenerReactivosPorMinijuego(idMinijuego) : Promise.resolve([]),
          obtenerProgresoEstudiante(),
          obtenerUnidadesPorGrado(gradoActual),
        ]);
        setMinijuegoBD(minijuego);
        setReactivos(reactivosBD);

        // El progreso general es por unidades del grado, no por el minijuego abierto.
        // Si la BD/RLS devuelve una lista parcial, usamos el total esperado para evitar 1/1 = 100%.
        const minijuegosPorUnidad = await Promise.all(
          unidadesDelGrado.map((unidad) => obtenerMinijuegosPorUnidad(unidad.idunidad))
        );
        const idsCompletados = new Set(
          avance.filter((item) => item.fechacompletado).map((item) => item.idminijuego)
        );
        const unidadesCompletadas = unidadesDelGrado.filter((unidad, indice) => {
          const minijuegos = minijuegosPorUnidad[indice] || [];
          return minijuegos.length > 0 && minijuegos.every((juego) => idsCompletados.has(juego.idminijuego));
        }).length;
        const totalUnidadesParaProgreso = obtenerTotalUnidadesParaProgreso(gradoActual, unidadesDelGrado);
        setProgreso(totalUnidadesParaProgreso ? Math.min(100, Math.round((unidadesCompletadas / totalUnidadesParaProgreso) * 100)) : 0);

        if (location.state?.tipomecanica || minijuego?.tipomecanica) {
          setTipomecanica(location.state?.tipomecanica || minijuego.tipomecanica);
        } else if (reactivosBD.length) {
          const tipos = {
            OPCION_MULTIPLE: 'trivia',
            VERDADERO_FALSO: 'verdadero_falso',
            ORDENAR: 'ordenar',
            EMPAREJAR: 'emparejar',
            COMPLETAR_FRASE: 'completar_frase',
            PALABRA_OCULTA: 'palabra_oculta',
            SOPA_LETRAS: 'sopa_letras',
            ADIVINA_QUIEN: 'adivina_quien',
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
  }, [idMinijuego, esRutaNueva, gradoActual, location.state]);

  const finalizarJuego = async (resultado) => {
    const puntos = resultado.puntos ?? resultado.puntuacion ?? resultado.score ?? 0;
    let primeraVez = resultado.primeraVez ?? true;

    // Algunos juegos (los conectados a reactivos reales) ya llaman a esta RPC
    // ellos mismos y avisan con `yaRegistrado`; evita registrar el resultado dos veces.
    if (idMinijuego && !resultado.yaRegistrado) {
      try {
        const res = await registrarResultadoMinijuego(idMinijuego, puntos);
        primeraVez = res?.primera_vez ?? true;
      } catch (err) {
        console.error('Error al registrar resultado del minijuego en Supabase:', err);
      }
    }

    setPuntosGuardados(puntos);
    setAprobado(resultado.completado);
    setEsPrimeraVez(primeraVez);
    if (!primeraVez) {
      setFraseRepeticion(FRASES_REPETICION[Math.floor(Math.random() * FRASES_REPETICION.length)]);
    }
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

  const ComponenteJuego =
    obtenerJuegoPorGrado(gradoActual, juegoId) ||
    obtenerJuegoLegacy(
      gradoActual,
      minijuegoBD?.rutajuego || location.state?.rutajuego || juegoId,
      minijuegoBD?.tipomecanica || tipomecanica,
      minijuegoBD?.titulo || location.state?.tituloMinijuego || juegoId
    );
  const tituloActividad = minijuegoBD?.titulo || location.state?.tituloMinijuego || ComponenteJuego?.titulo || juegoId || 'Minijuego';
  const descripcionActividad = ComponenteJuego?.descripcion;
  const usaPantallaCompleta = Boolean(ComponenteJuego?.pantallaCompleta);
  const contenidoJuego = children || outlet || (
    ComponenteJuego ? (
      <ComponenteJuego
        key={intento}
        grado={gradoActual}
        idMinijuego={idMinijuego}
        reactivosBD={reactivos}
        tituloActividad={tituloActividad}
        descripcionActividad={descripcionActividad}
        onFinalizar={finalizarJuego}
      />
    ) : (
      <div className="py-10 text-center"><h2 className="text-2xl font-bold">Juego no encontrado</h2><p className="mt-2 text-gray-500">La actividad no pertenece al grado seleccionado.</p></div>
    )
  );

  return (
    <div className="game-layout min-h-screen bg-[#F8F9FD] text-gray-900">
      <Navbar />
      <main className={usaPantallaCompleta ? 'mx-auto min-h-screen w-full max-w-[1500px] bg-[#F8F9FD] p-4 sm:p-6 lg:p-8' : 'grid min-h-screen w-full max-w-7xl grid-cols-1 gap-6 bg-[#F8F9FD] p-6 lg:grid-cols-12 mx-auto'}>
        <section className={usaPantallaCompleta ? 'w-full' : 'lg:col-span-8'}>
          {!usaPantallaCompleta && (
            <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#5B46E0]">Actividad · {gradoActual}</p>
              <h1 className="mt-1 text-2xl font-bold">{tituloActividad}</h1>
              {descripcionActividad && <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">{descripcionActividad}</p>}
            </div>
            <button onClick={() => navigate(-1)} className="text-sm font-bold text-gray-500 hover:text-[#5B46E0]">Salir</button>
            </div>
          )}
          <div className={usaPantallaCompleta && !completado ? '' : 'rounded-2xl border border-gray-100 bg-white p-6 shadow-sm'}>
            {completado ? (
              <EstadoJuego>
                {aprobado && !esPrimeraVez ? (
                  <div className="py-8 text-center">
                    <img src={adiIdea} alt="Adi" className="mx-auto mb-4 h-24" />
                    <h2 className="text-3xl font-bold">¡Ya dominas esta actividad!</h2>
                    <p className="mx-auto mt-2 max-w-md text-gray-500">{fraseRepeticion}</p>
                    <button onClick={() => navigate(`/ruta-aprendizaje/${gradoActual}`)} className="mt-6 rounded-xl bg-[#5B46E0] px-6 py-3 font-bold text-white hover:bg-[#4A36C4]">Volver a la ruta</button>
                  </div>
                ) : (
                  <div className="py-8 text-center">
                    <span className="mb-4 block text-5xl">{aprobado ? 'Completado' : 'Reintenta'}</span>
                    <h2 className="text-3xl font-bold">{aprobado ? 'Excelente trabajo' : 'Casi lo logras'}</h2>
                    <p className="mx-auto mt-2 max-w-md text-gray-500">{aprobado ? 'Actividad superada con éxito.' : `Obtuviste ${puntosGuardados} puntos. Necesitas al menos el 60% para completar la actividad.`}</p>
                    <p className="my-6 text-2xl font-bold text-[#F59E0B]">+{puntosGuardados} pts</p>
                    <button onClick={aprobado ? () => navigate(`/ruta-aprendizaje/${gradoActual}`) : reintentar} className="rounded-xl bg-[#5B46E0] px-6 py-3 font-bold text-white hover:bg-[#4A36C4]">{aprobado ? 'Volver a la ruta' : 'Reintentar'}</button>
                  </div>
                )}
              </EstadoJuego>
            ) : <EstadoJuego>{contenidoJuego}</EstadoJuego>}
          </div>
        </section>

        {!usaPantallaCompleta && (
          <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-24 lg:h-fit">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Progreso general</h2><strong className="text-[#5B46E0]">{progreso}%</strong></div>
            <div className="h-3 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full bg-[#5B46E0] transition-all" style={{ width: `${progreso}%` }} /></div>
          </div>
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="mb-3 font-bold">Para esta actividad</h2>
            <p className="text-sm leading-6 text-gray-600">Sigue las instrucciones del juego y completa el reto antes de finalizar.</p>
          </div>
          <div className="rounded-2xl border border-gray-100 bg-white p-5 text-center shadow-sm">
            <img src={adiIdea} alt="ADA te acompaña" className="mx-auto h-24" />
            <button onClick={() => setMostrarPista((visible) => !visible)} className="mt-2 bg-[#5B46E0] hover:bg-[#4A36C4] text-white font-semibold rounded-xl px-6 py-3 transition-colors">Ver pista</button>
            {mostrarPista && <p className="mt-3 text-sm font-medium text-[#4A36C4]">Busca la opción que respeta los derechos y el diálogo.</p>}
          </div>
          </aside>
        )}
      </main>
    </div>
  );
}
