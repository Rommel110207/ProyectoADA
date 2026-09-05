import MisionDecisiones from '../genericos/MisionDecisiones';

const CASOS_PROTECCION_6TO = [
  {
    id: 'comentario-control',
    numero: '01',
    etiqueta: 'Alerta',
    icono: 'escudo',
    titulo: 'Un comentario de control',
    situacion:
      'Una estudiante cuenta que alguien revisa sus mensajes y le dice con quién puede hablar. Algunas amistades creen que eso es una muestra de cariño.',
    pregunta: '¿Qué respuesta reconoce mejor la situación?',
    aprendizaje:
      'Controlar amistades, mensajes o decisiones personales no es cariño; puede ser una señal de violencia.',
    opciones: [
      {
        id: 'identificar',
        texto: 'Reconocer que es una señal de control y sugerir hablar con una persona adulta de confianza.',
        correcta: true,
        retroalimentacion:
          'Correcto. Identificar señales de control permite buscar apoyo antes de que el daño avance.',
      },
      {
        id: 'normalizar',
        texto: 'Decirle que lo acepte si la otra persona dice que la quiere.',
        correcta: false,
        retroalimentacion:
          'El cariño no justifica controlar ni revisar la vida privada de otra persona.',
      },
      {
        id: 'broma',
        texto: 'Tomarlo como broma porque ocurre fuera del aula.',
        correcta: false,
        retroalimentacion:
          'La protección no depende del lugar. Si hay control o daño, conviene pedir ayuda.',
      },
    ],
  },
  {
    id: 'red-apoyo',
    numero: '02',
    etiqueta: 'Apoyo',
    icono: 'equipo',
    titulo: 'Elegir una red segura',
    situacion:
      'Un compañero quiere ayudar a una amiga que se siente insegura por mensajes ofensivos, pero no sabe con quién hablar.',
    pregunta: '¿Qué opción crea una red de apoyo responsable?',
    aprendizaje:
      'Una red de apoyo debe estar formada por personas confiables que puedan escuchar, orientar y proteger.',
    opciones: [
      {
        id: 'adulto-confianza',
        texto: 'Acompañarla a hablar con su familia, docente guía u orientación escolar.',
        correcta: true,
        retroalimentacion:
          'Correcto. Acompañar y buscar apoyo confiable cuida a la persona afectada.',
      },
      {
        id: 'publicar',
        texto: 'Publicar el caso en redes para que todos sepan lo que pasa.',
        correcta: false,
        retroalimentacion:
          'Exponer el caso puede aumentar el daño. Es mejor acudir a canales seguros.',
      },
      {
        id: 'resolver-solos',
        texto: 'Intentar resolverlo solos para no involucrar a nadie.',
        correcta: false,
        retroalimentacion:
          'Algunas situaciones necesitan apoyo adulto y rutas de protección.',
      },
    ],
  },
  {
    id: 'evidencia',
    numero: '03',
    etiqueta: 'Cuidado',
    icono: 'dialogo',
    titulo: 'Guardar evidencia',
    situacion:
      'En un chat aparecen amenazas. Una estudiante piensa borrar todo porque le da vergüenza que alguien lo lea.',
    pregunta: '¿Qué acción protege mejor antes de pedir ayuda?',
    aprendizaje:
      'Guardar evidencia puede ayudar a explicar lo ocurrido sin tener que repetir cada detalle desde cero.',
    opciones: [
      {
        id: 'guardar',
        texto: 'No responder a las amenazas, guardar evidencia y pedir apoyo inmediato.',
        correcta: true,
        retroalimentacion:
          'Correcto. Guardar evidencia y buscar apoyo evita reaccionar en riesgo.',
      },
      {
        id: 'responder',
        texto: 'Responder con amenazas para que la otra persona se detenga.',
        correcta: false,
        retroalimentacion:
          'Responder con más violencia puede aumentar el peligro y complicar la ayuda.',
      },
      {
        id: 'borrar',
        texto: 'Borrar todo y esperar que no vuelva a pasar.',
        correcta: false,
        retroalimentacion:
          'Borrar todo puede dificultar pedir ayuda. Conviene guardar evidencia de forma segura.',
      },
    ],
  },
  {
    id: 'liderazgo',
    numero: '04',
    etiqueta: 'Liderazgo',
    icono: 'equidad',
    titulo: 'Liderar sin imponer',
    situacion:
      'El grupo debe preparar una campaña contra la violencia. Una persona quiere decidir el mensaje, los roles y el diseño sin consultar a nadie.',
    pregunta: '¿Qué liderazgo promueve participación real?',
    aprendizaje:
      'Liderar también significa repartir voz, cuidar acuerdos y permitir que el equipo construya junto.',
    opciones: [
      {
        id: 'coordinar',
        texto: 'Organizar una lluvia de ideas, repartir roles y tomar acuerdos con el grupo.',
        correcta: true,
        retroalimentacion:
          'Correcto. Liderar con diálogo fortalece la campaña y respeta al equipo.',
      },
      {
        id: 'imponer',
        texto: 'Aceptar que una persona decida todo porque parece tener más seguridad.',
        correcta: false,
        retroalimentacion:
          'La seguridad no debe convertirse en imposición. El equipo necesita voz.',
      },
      {
        id: 'competir',
        texto: 'Dividir al grupo para ver quién hace la mejor campaña por separado.',
        correcta: false,
        retroalimentacion:
          'Competir puede fragmentar el objetivo común. La campaña necesita colaboración.',
      },
    ],
  },
];

export default function RuletaSaber6to({ onFinalizar }) {
  return (
    <MisionDecisiones
      titulo="Red de Protección"
      descripcion="Resuelve casos de liderazgo, apoyo y seguridad para actuar contra la violencia."
      gradoEtiqueta="6to grado"
      unidadEtiqueta="Ley 779"
      casos={CASOS_PROTECCION_6TO}
      ayuda="Prioriza la decisión que cuide la dignidad, no exponga a la persona afectada y active apoyo confiable."
      textoFinalizar="Finalizar red"
      onFinalizar={onFinalizar}
    />
  );
}

RuletaSaber6to.titulo = 'Red de Protección';
RuletaSaber6to.descripcion = 'Resuelve casos de liderazgo, apoyo y seguridad para actuar contra la violencia.';
RuletaSaber6to.pantallaCompleta = true;
