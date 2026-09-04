import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import adiGuia from '../../assets/adi_saludando.svg';

// === IMPORTS 4TO GRADO ===
import ClasificarTareas from '../../features/games/components/4to/ClasificarTareas';
import ColorearIgualdad from '../../features/games/components/4to/ColorearIgualdad';
import LaberintoPaz from '../../features/games/components/4to/LaberintoPaz';
import MemoriaLeyes from '../../features/games/components/4to/MemoriaLeyes';
import ProfesionesSinGenero from '../../features/games/components/4to/ProfesionesSinGenero';
import RompecabezasConvivencia from '../../features/games/components/4to/RompecabezasConvivencia';
import SopaValores from '../../features/games/components/4to/SopaValores';
import VerdaderoFalsoRespeto from '../../features/games/components/4to/VerdaderoFalsoRespeto';

// === IMPORTS 5TO GRADO ===
import CazadorValores from '../../features/games/components/5to/CazadorValores';
import CompletarHistoria from '../../features/games/components/5to/CompletarHistoria';
import DecisionesPaz from '../../features/games/components/5to/DecisionesPaz';
import DibujaHeroina from '../../features/games/components/5to/DibujaHeroina';
import LineaTiempoDialogo from '../../features/games/components/5to/LineaTiempoDialogo';
import MemoriaComplementariedad from '../../features/games/components/5to/MemoriaComplementariedad';
import RuletaSaber5to from '../../features/games/components/5to/RuletaSaber5to';
import TermometroEmociones from '../../features/games/components/5to/TermometroEmociones';

// === IMPORTS 6TO GRADO ===
import BuzonDenuncias from '../../features/games/components/6to/BuzonDenuncias';
import CaminoProtagonismo from '../../features/games/components/6to/CaminoProtagonismo';
import CrucigramaCiudadano from '../../features/games/components/6to/CrucigramaCiudadano';
import DetectiveDerechos from '../../features/games/components/6to/DetectiveDerechos';
import DisenaAfiche from '../../features/games/components/6to/DisenaAfiche';
import ParejasHistoricas from '../../features/games/components/6to/ParejasHistoricas';
import RuletaSaber6to from '../../features/games/components/6to/RuletaSaber6to';
import SimuladorDebate from '../../features/games/components/6to/SimuladorDebate';

// MAPEO COMPLETO
const JUEGOS_REGISTRO = {
  '4to': {
    'clasificar-tareas': ClasificarTareas,
    'colorear-igualdad': ColorearIgualdad,
    'laberinto-paz': LaberintoPaz,
    'memoria-leyes': MemoriaLeyes,
    'profesiones-sin-genero': ProfesionesSinGenero,
    'rompecabezas-convivencia': RompecabezasConvivencia,
    'sopa-valores': SopaValores,
    'verdadero-falso-respeto': VerdaderoFalsoRespeto,
  },
  '5to': {
    'cazador-valores': CazadorValores,
    'completar-historia': CompletarHistoria,
    'decisiones-paz': DecisionesPaz,
    'dibuja-heroina': DibujaHeroina,
    'linea-tiempo-dialogo': LineaTiempoDialogo,
    'memoria-complementariedad': MemoriaComplementariedad,
    'ruleta-saber-5to': RuletaSaber5to,
    'termometro-emociones': TermometroEmociones,
  },
  '6to': {
    'buzon-denuncias': BuzonDenuncias,
    'camino-protagonismo': CaminoProtagonismo,
    'crucigrama-ciudadano': CrucigramaCiudadano,
    'detective-derechos': DetectiveDerechos,
    'disena-afiche': DisenaAfiche,
    'parejas-historicas': ParejasHistoricas,
    'ruleta-saber-6to': RuletaSaber6to,
    'simulador-debate': SimuladorDebate,
  },
};

export default function GameLayout() {
  const navigate = useNavigate();
  const { grado, juegoId } = useParams();
  const juegosDelGrado = JUEGOS_REGISTRO[grado] || {};
  const JuegoSeleccionado = juegosDelGrado[juegoId] || Object.values(juegosDelGrado)[0];

  const handleFinalizar = (resultado) => {
    console.log("Juego finalizado con resultado:", resultado);
    navigate('/resultadoActividad', {
      state: { resultado: { ...resultado, idResultado: `${Date.now()}-${Math.random()}` } },
    });
  };

  return (
    <div className="min-h-screen bg-[#F8F9FD] px-4 py-8 sm:px-6">
      <main className="mx-auto w-full max-w-4xl rounded-3xl border border-gray-100 bg-white p-5 shadow-md sm:p-8">
        <div className="mb-6 flex justify-center rounded-2xl bg-indigo-50/50 p-6">
          <img src={adiGuia} alt="Adi" className="h-32 w-32 object-contain drop-shadow-sm" />
        </div>
        <h1 className="mb-6 text-center text-xl font-bold text-gray-800">Actividad interactiva</h1>
        <div className="rounded-3xl border border-gray-100 bg-white p-2 shadow-md sm:p-4">
          <JuegoSeleccionado onFinalizar={handleFinalizar} />
        </div>
      </main>
    </div>
  );
}