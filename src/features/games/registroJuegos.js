import TriviaJuego from './components/TriviaJuego';
import VerdaderoFalso from './components/VerdaderoFalso';
import SopaDeLetras from './components/SopaDeLetras';
import PalabraOculta from './components/PalabraOculta';
import CompletarFrase from './components/CompletarFrase';
import EmparejarConceptos from './components/EmparejarConceptos';
import OrdenarHistoria from './components/OrdenarHistoria';
import ClasificarConceptos from './components/ClasificarConceptos';
import AdivinaQuien from './components/AdivinaQuien';

/* =========================================================
   4.º GRADO
========================================================= */

import ColorearIgualdad from './components/4to/ColorearIgualdad';
import SopaValores from './components/4to/SopaValores';
import RompecabezasConvivencia from './components/4to/RompecabezasConvivencia';
import ClasificarTareas from './components/4to/ClasificarTareas';
import LaberintoPaz from './components/4to/LaberintoPaz';
import MemoriaDerechos from './components/4to/MemoriaDerechos';
import ProfesionesSinGenero from './components/4to/ProfesionesSinGenero';
import VerdaderoFalsoRespeto from './components/4to/VerdaderoFalsoRespeto';

/* =========================================================
   5.º GRADO
========================================================= */

import DecisionesPaz from './components/5to/DecisionesPaz';
import TermometroEmociones from './components/5to/TermometroEmociones';
import LineaTiempoDialogo from './components/5to/LineaTiempoDialogo';
import CazadorValores from './components/5to/CazadorValores';
import CompletarHistoria from './components/5to/CompletarHistoria';
import DibujaHeroina from './components/5to/DibujaHeroina';
import MemoriaComplementariedad from './components/5to/MemoriaComplementariedad';
import RuletaSaber5to from './components/5to/RuletaSaber5to';

/* =========================================================
   6.º GRADO
========================================================= */

import DetectiveDerechos from './components/6to/DetectiveDerechos';
import DisenaAfiche from './components/6to/DisenaAfiche';
import ParejasHistoricas from './components/6to/ParejasHistoricas';
import BuzonDenuncias from './components/6to/BuzonDenuncias';
import CaminoProtagonismo from './components/6to/CaminoProtagonismo';
import CrucigramaCiudadano from './components/6to/CrucigramaCiudadano';
import RuletaSaber6to from './components/6to/RuletaSaber6to';
import SimuladorDebate from './components/6to/SimuladorDebate';

import { normalizarGrado } from '../../utils/grados';


/* =========================================================
   REGISTRO GENÉRICO DE MECÁNICAS
========================================================= */

export const REGISTRO_JUEGOS = {
  trivia: TriviaJuego,
  verdadero_falso: VerdaderoFalso,
  sopa_letras: SopaDeLetras,
  palabra_oculta: PalabraOculta,
  completar_frase: CompletarFrase,
  emparejar: EmparejarConceptos,
  ordenar: OrdenarHistoria,
  clasificar: ClasificarConceptos,
  adivina_quien: AdivinaQuien,
};


/* =========================================================
   REGISTRO ESPECÍFICO POR GRADO
========================================================= */

export const JUEGOS_REGISTRO = {

  /* =======================================================
     4.º GRADO
  ======================================================= */

  '4to': {
    'clasificar-tareas': ClasificarTareas,

    'colorear-igualdad': ColorearIgualdad,

    'laberinto-paz': LaberintoPaz,

    /*
      Nombre correcto actual.
    */
    'memoria-derechos': MemoriaDerechos,

    /*
      Alias anterior.
      NO lo elimines todavía porque puede estar guardado
      como "memoria-leyes" en Supabase.
    */
    'memoria-leyes': MemoriaDerechos,

    'profesiones-sin-genero': ProfesionesSinGenero,

    'rompecabezas-convivencia': RompecabezasConvivencia,

    'sopa-valores': SopaValores,

    'verdadero-falso-respeto': VerdaderoFalsoRespeto,
  },


  /* =======================================================
     5.º GRADO
  ======================================================= */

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


  /* =======================================================
     6.º GRADO
  ======================================================= */

  '6to': {
    'buzon-denuncias': BuzonDenuncias,

    'debate-comunitario': SimuladorDebate,

    'mapa-derechos': DetectiveDerechos,

    'medio-comunicacion': DisenaAfiche,

    'mural-inclusion': ParejasHistoricas,

    'plan-proyecto': CaminoProtagonismo,

    'red-liderazgo': RuletaSaber6to,

    'trivias-leyes': CrucigramaCiudadano,


    /* Alias existentes */

    'camino-protagonismo': CaminoProtagonismo,

    'crucigrama-ciudadano': CrucigramaCiudadano,

    'detective-derechos': DetectiveDerechos,

    'disena-afiche': DisenaAfiche,

    'parejas-historicas': ParejasHistoricas,

    'ruleta-saber-6to': RuletaSaber6to,

    'simulador-debate': SimuladorDebate,
  },
};


/* =========================================================
   NORMALIZAR ID DE JUEGO
========================================================= */

export const normalizarIdJuego = (valor = '') => {

  return String(valor)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

};


/* =========================================================
   OBTENER JUEGO DIRECTAMENTE
========================================================= */

export function obtenerJuegoPorGrado(
  grado,
  juegoId
) {

  const gradoNormalizado =
    normalizarGrado(grado);


  const juegosDelGrado =
    JUEGOS_REGISTRO[gradoNormalizado] || {};


  const idNormalizado =
    normalizarIdJuego(juegoId);


  return (
    juegosDelGrado[juegoId] ||
    juegosDelGrado[idNormalizado] ||
    null
  );

}


/* =========================================================
   SOPORTE PARA DATOS LEGACY DEL CATÁLOGO
========================================================= */

export function obtenerJuegoLegacy(
  grado,
  rutaJuego,
  mecanica,
  titulo
) {

  const gradoNormalizado =
    normalizarGrado(grado);


  const juegosDelGrado =
    JUEGOS_REGISTRO[gradoNormalizado] || {};


  const candidatos =
    [rutaJuego, titulo]
      .map(normalizarIdJuego)
      .filter(Boolean);


  const juegoEspecifico =
    Object.entries(
      juegosDelGrado
    ).find(([nombre]) => {

      return candidatos.some(
        (candidato) =>
          candidato === nombre ||
          candidato.includes(nombre) ||
          nombre.includes(candidato)
      );

    });


  return (
    juegoEspecifico?.[1] ||
    REGISTRO_JUEGOS[mecanica] ||
    REGISTRO_JUEGOS.trivia
  );

}