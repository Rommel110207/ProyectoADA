import TriviaJuego from './components/TriviaJuego';
import VerdaderoFalso from './components/VerdaderoFalso';
import SopaDeLetras from './components/SopaDeLetras';
import PalabraOculta from './components/PalabraOculta';
import CompletarFrase from './components/CompletarFrase';
import EmparejarConceptos from './components/EmparejarConceptos';
import OrdenarHistoria from './components/OrdenarHistoria';
import ClasificarConceptos from './components/ClasificarConceptos';
import AdivinaQuien from './components/AdivinaQuien';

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
