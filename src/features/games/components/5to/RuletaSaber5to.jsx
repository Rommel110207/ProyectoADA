import MisionDecisiones from '../genericos/MisionDecisiones';
import adiPensando from '../../../../assets/adi_pensando.svg';
import misionCasosParticipacion from '../../../../assets/games/mision-casos-participacion.png';

const CASOS_IGUALDAD_5TO = [
  {
    id: 'opinion-equipo',
    numero: '01',
    etiqueta: 'Igualdad',
    icono: 'dialogo',
    titulo: 'Una idea interrumpida',
    situacion:
      'En clase, Daniela propone una idea para el mural. Un compañero la interrumpe varias veces y dice que su grupo ya decidió sin escucharla.',
    pregunta: '¿Qué acción respeta la igualdad de participación?',
    aprendizaje:
      'La igualdad se practica cuando todas las personas tienen oportunidad de hablar, ser escuchadas y aportar.',
    opciones: [
      {
        id: 'escuchar',
        texto: 'Pedir que Daniela termine su idea y luego decidir en grupo.',
        correcta: true,
        retroalimentacion:
          'Correcto. Escuchar antes de decidir protege la participación y el respeto.',
      },
      {
        id: 'seguir',
        texto: 'Continuar con la decisión del grupo porque ya iban avanzados.',
        correcta: false,
        retroalimentacion:
          'Esa opción deja fuera una voz del equipo. Avanzar no debe significar excluir.',
      },
      {
        id: 'callar',
        texto: 'Decirle a Daniela que escriba su idea para verla después, aunque el grupo decida ahora.',
        correcta: false,
        retroalimentacion:
          'La participación debe ocurrir en el momento en que se toma la decisión.',
      },
    ],
  },
  {
    id: 'roles-feria',
    numero: '02',
    etiqueta: 'Equidad',
    icono: 'equidad',
    titulo: 'Roles en la feria',
    situacion:
      'Para una feria escolar, algunas personas proponen que las niñas decoren y los niños expliquen el proyecto, sin preguntar qué quiere hacer cada estudiante.',
    pregunta: '¿Cuál decisión es más equitativa?',
    aprendizaje:
      'La equidad evita repartir oportunidades por estereotipos y considera habilidades, intereses y necesidades.',
    opciones: [
      {
        id: 'habilidades',
        texto: 'Preguntar intereses y habilidades para repartir responsabilidades de forma justa.',
        correcta: true,
        retroalimentacion:
          'Correcto. La equidad permite que cada persona participe según sus capacidades e intereses.',
      },
      {
        id: 'costumbre',
        texto: 'Aceptar el reparto porque así lo han hecho otros grupos.',
        correcta: false,
        retroalimentacion:
          'La costumbre no justifica limitar a alguien por ser niña o niño.',
      },
      {
        id: 'solo-docente',
        texto: 'Pedir que el docente decida todo sin escuchar al equipo.',
        correcta: false,
        retroalimentacion:
          'Una decisión justa también debe escuchar a quienes harán el trabajo.',
      },
    ],
  },
  {
    id: 'broma-discriminatoria',
    numero: '03',
    etiqueta: 'Respeto',
    icono: 'equipo',
    titulo: 'Una broma que incomoda',
    situacion:
      'Durante el recreo, un grupo se burla de un compañero porque eligió una actividad que dicen que no es para él.',
    pregunta: '¿Qué respuesta evita la discriminación?',
    aprendizaje:
      'El respeto implica no burlarse de las diferencias y defender que todas las personas pueden participar.',
    opciones: [
      {
        id: 'defender',
        texto: 'Decir que todos pueden elegir actividades sin recibir burlas.',
        correcta: true,
        retroalimentacion:
          'Correcto. Nombrar el respeto ayuda a detener la discriminación.',
      },
      {
        id: 'reir',
        texto: 'Reírse para que el grupo no se moleste contigo.',
        correcta: false,
        retroalimentacion:
          'Reírse refuerza la burla. Conviene cortar el daño con respeto.',
      },
      {
        id: 'ignorar',
        texto: 'No decir nada porque no te lo hicieron a ti.',
        correcta: false,
        retroalimentacion:
          'El silencio puede dejar sola a la persona afectada. Apoyar también protege.',
      },
    ],
  },
  {
    id: 'acuerdo-aula',
    numero: '04',
    etiqueta: 'Acuerdo',
    icono: 'dialogo',
    titulo: 'Un desacuerdo en el aula',
    situacion:
      'Dos equipos quieren usar los mismos materiales. Empiezan a discutir y nadie escucha las razones del otro grupo.',
    pregunta: '¿Qué acción ayuda a construir un acuerdo justo?',
    aprendizaje:
      'El diálogo permite escuchar necesidades, ordenar turnos y buscar una solución que cuide al grupo.',
    opciones: [
      {
        id: 'dialogar',
        texto: 'Escuchar a ambos equipos y proponer turnos para usar los materiales.',
        correcta: true,
        retroalimentacion:
          'Correcto. Un acuerdo justo escucha a las partes y organiza el uso compartido.',
      },
      {
        id: 'mas-fuerte',
        texto: 'Dejar que use los materiales el equipo que insista más.',
        correcta: false,
        retroalimentacion:
          'Insistir más no hace que una decisión sea justa.',
      },
      {
        id: 'guardar',
        texto: 'Guardar los materiales para que nadie los use.',
        correcta: false,
        retroalimentacion:
          'Eso evita el conflicto por un momento, pero no enseña a resolverlo.',
      },
    ],
  },
];

function AdiPensandoCaso() {
  return (
    <img
      src={adiPensando}
      alt="ADI pensando en la mejor respuesta"
      className="h-full w-full object-contain p-5 sm:p-6"
      draggable="false"
    />
  );
}

function IlustracionParticipacion() {
  return (
    <img
      src={misionCasosParticipacion}
      alt="ADI acompaña a estudiantes mientras escuchan una idea en equipo"
      className="h-full w-full object-cover"
      draggable="false"
    />
  );
}

export default function RuletaSaber5to({ onFinalizar }) {
  return (
    <MisionDecisiones
      titulo="Misión Igualdad"
      descripcion="Analiza casos escolares y elige acciones que practiquen igualdad, equidad y respeto."
      gradoEtiqueta="5to grado"
      unidadEtiqueta="Ley 648"
      casos={CASOS_IGUALDAD_5TO}
      ayuda="Busca la respuesta que escuche a todas las personas y evite tratar diferente por estereotipos."
      ilustracionEncabezado={<IlustracionParticipacion />}
      ilustracionCaso={<AdiPensandoCaso />}
      textoFinalizar="Finalizar misión"
      onFinalizar={onFinalizar}
    />
  );
}

RuletaSaber5to.titulo = 'Misión Igualdad';
RuletaSaber5to.descripcion = 'Analiza casos escolares y elige acciones que practiquen igualdad, equidad y respeto.';
RuletaSaber5to.pantallaCompleta = true;
