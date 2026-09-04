import TriviaJuego from './components/TriviaJuego';
import VerdaderoFalso from './components/VerdaderoFalso';
import SopaDeLetras from './components/SopaDeLetras';
import PalabraOculta from './components/PalabraOculta';
import CompletarFrase from './components/CompletarFrase';
import EmparejarConceptos from './components/EmparejarConceptos';
import OrdenarHistoria from './components/OrdenarHistoria';
import ClasificarConceptos from './components/ClasificarConceptos';
import AdivinaQuien from './components/AdivinaQuien';
import ColorearIgualdad from './components/4to/ColorearIgualdad';
import SopaValores from './components/4to/SopaValores';
import RompecabezasConvivencia from './components/4to/RompecabezasConvivencia';
import ClasificarTareas from './components/4to/ClasificarTareas';
import LaberintoPaz from './components/4to/LaberintoPaz';
import MemoriaLeyes from './components/4to/MemoriaLeyes';
import ProfesionesSinGenero from './components/4to/ProfesionesSinGenero';
import VerdaderoFalsoRespeto from './components/4to/VerdaderoFalsoRespeto';
import DecisionesPaz from './components/5to/DecisionesPaz';
import TermometroEmociones from './components/5to/TermometroEmociones';
import LineaTiempoDialogo from './components/5to/LineaTiempoDialogo';
import CazadorValores from './components/5to/CazadorValores';
import CompletarHistoria from './components/5to/CompletarHistoria';
import DibujaHeroina from './components/5to/DibujaHeroina';
import MemoriaComplementariedad from './components/5to/MemoriaComplementariedad';
import RuletaSaber5to from './components/5to/RuletaSaber5to';
import DetectiveDerechos from './components/6to/DetectiveDerechos';
import DisenaAfiche from './components/6to/DisenaAfiche';
import ParejasHistoricas from './components/6to/ParejasHistoricas';
import BuzonDenuncias from './components/6to/BuzonDenuncias';
import CaminoProtagonismo from './components/6to/CaminoProtagonismo';
import CrucigramaCiudadano from './components/6to/CrucigramaCiudadano';
import RuletaSaber6to from './components/6to/RuletaSaber6to';
import SimuladorDebate from './components/6to/SimuladorDebate';
import { normalizarGrado } from '../../utils/grados';

// Diccionario que vincula un nombre de tipo (string) con el componente React
export const REGISTRO_JUEGOS = {
  'trivia': TriviaJuego,
  'verdadero_falso': VerdaderoFalso,
  'sopa_letras': SopaDeLetras,
  'palabra_oculta': PalabraOculta,
  'completar_frase': CompletarFrase,
  'emparejar': EmparejarConceptos,
  'ordenar': OrdenarHistoria,
  'clasificar': ClasificarConceptos,
  'adivina_quien': AdivinaQuien
};

const JUEGOS_POR_GRADO = {
  '4to': {
    clasificartareas: ClasificarTareas,
    colorearigualdad: ColorearIgualdad,
    laberintopaz: LaberintoPaz,
    memorialeyes: MemoriaLeyes,
    profesionsingenero: ProfesionesSinGenero,
    sopavalores: SopaValores,
    rompecabezasconvivencia: RompecabezasConvivencia,
    verdaderofalsorespeto: VerdaderoFalsoRespeto,
  },
  '5to': {
    cazadorvalores: CazadorValores,
    completarhistoria: CompletarHistoria,
    decisionespaz: DecisionesPaz,
    dibujaheroina: DibujaHeroina,
    memoriacomplementariedad: MemoriaComplementariedad,
    ruletasaber5to: RuletaSaber5to,
    termometroemociones: TermometroEmociones,
    lineatiempodialogo: LineaTiempoDialogo,
  },
  '6to': {
    buzondenuncias: BuzonDenuncias,
    caminoprotagonismo: CaminoProtagonismo,
    crucigramaciudadano: CrucigramaCiudadano,
    detectivederechos: DetectiveDerechos,
    disenaafiche: DisenaAfiche,
    parejashistoricas: ParejasHistoricas,
    ruletasaber6to: RuletaSaber6to,
    simuladordebate: SimuladorDebate,
  },
};

export const normalizarIdJuego = (valor = '') => valor.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

export function obtenerJuegoPorGrado(grado, juegoId) {
  const gradoNormalizado = normalizarGrado(grado);
  const idNormalizado = normalizarIdJuego(juegoId);
  return JUEGOS_POR_GRADO[gradoNormalizado]?.[idNormalizado] || null;
}

export function obtenerJuegoLegacy(grado, rutaJuego, mecanica, titulo) {
  const gradoNormalizado = normalizarGrado(grado);
  const candidatos = [rutaJuego, titulo].map(normalizarIdJuego).filter(Boolean);
  const juegosDelGrado = JUEGOS_POR_GRADO[gradoNormalizado] || {};
  const juegoEspecifico = Object.entries(juegosDelGrado).find(([nombre]) => candidatos.some((candidato) => candidato.includes(nombre)));
  return juegoEspecifico?.[1] || REGISTRO_JUEGOS[mecanica] || REGISTRO_JUEGOS.trivia;
}
