import { useMemo, useState } from 'react';
import adiIdea from '../../../../assets/adi_idea.svg';
import adiPensando from '../../../../assets/adi_pensando.svg';
import misionCasosParticipacion from '../../../../assets/games/mision-casos-participacion.png';

const CASOS = [
  {
    id: 'voz-equipo',
    numero: '01',
    etiqueta: 'Participación',
    icono: 'dialogo',
    titulo: 'Una voz que no escuchan',
    situacion:
      'En un equipo de trabajo, Valeria propone una idea para mejorar la convivencia. Dos compañeros dicen que mejor decidan ellos porque hablan más fuerte.',
    pregunta: '¿Qué acción defiende una participación igualitaria?',
    aprendizaje:
      'La igualdad también se practica cuando todas las voces tienen oportunidad real de ser escuchadas.',
    opciones: [
      {
        id: 'turnos',
        texto: 'Pedir turnos de palabra y escuchar la propuesta de Valeria antes de decidir.',
        correcta: true,
        retroalimentacion:
          'Correcto. Abrir turnos y escuchar antes de votar protege la participación de todas las personas.',
      },
      {
        id: 'mayoria-rapida',
        texto: 'Aceptar que decidan quienes hablan más rápido para terminar antes.',
        correcta: false,
        retroalimentacion:
          'Revisa la decisión. La rapidez no debe valer más que el derecho a participar.',
      },
      {
        id: 'ignorar',
        texto: 'Cambiar de tema para evitar que el grupo discuta.',
        correcta: false,
        retroalimentacion:
          'Evitar el problema deja la exclusión igual. Conviene ordenar el diálogo.',
      },
    ],
  },
  {
    id: 'roles-proyecto',
    numero: '02',
    etiqueta: 'Equidad',
    icono: 'equipo',
    titulo: 'Roles en el proyecto',
    situacion:
      'El grupo debe repartir tareas para una feria escolar. Alguien propone que las niñas decoren y los niños expliquen el proyecto, sin preguntar qué quiere hacer cada quien.',
    pregunta: '¿Qué decisión promueve equidad?',
    aprendizaje:
      'La equidad permite repartir oportunidades según capacidades, intereses y necesidades, no por estereotipos.',
    opciones: [
      {
        id: 'habilidades',
        texto: 'Preguntar habilidades e intereses, y repartir responsabilidades de forma justa.',
        correcta: true,
        retroalimentacion:
          'Correcto. Una distribución justa evita estereotipos y permite que cada estudiante aporte.',
      },
      {
        id: 'estereotipo',
        texto: 'Aceptar el reparto porque siempre se ha hecho así.',
        correcta: false,
        retroalimentacion:
          'Esa opción mantiene estereotipos. La costumbre no justifica limitar oportunidades.',
      },
      {
        id: 'sorteo',
        texto: 'Sortear todo sin escuchar si alguien necesita apoyo o quiere aprender una tarea.',
        correcta: false,
        retroalimentacion:
          'El sorteo puede parecer justo, pero no siempre considera necesidades ni participación real.',
      },
    ],
  },
  {
    id: 'mensaje-ofensivo',
    numero: '03',
    etiqueta: 'Protección',
    icono: 'escudo',
    titulo: 'Mensaje en el grupo',
    situacion:
      'En un chat de la clase circula una imagen editada para burlarse de una compañera. Varias personas piden reenviarla para que más estudiantes la vean.',
    pregunta: '¿Cuál es la respuesta más segura y respetuosa?',
    aprendizaje:
      'No compartir agresiones y pedir apoyo ayuda a proteger la dignidad y la seguridad de la persona afectada.',
    opciones: [
      {
        id: 'no-reenviar',
        texto: 'No reenviar la imagen, guardar evidencia y avisar a un adulto de confianza.',
        correcta: true,
        retroalimentacion:
          'Correcto. No ampliar el daño y buscar apoyo es una forma responsable de protección.',
      },
      {
        id: 'reenviar',
        texto: 'Reenviarla solo una vez porque otras personas ya lo hicieron.',
        correcta: false,
        retroalimentacion:
          'Reenviar también aumenta el daño. Cada persona puede decidir detener la cadena.',
      },
      {
        id: 'broma',
        texto: 'Decir que es una broma para que la compañera no se enoje.',
        correcta: false,
        retroalimentacion:
          'Nombrarlo como broma no borra el daño. La acción debe proteger, no minimizar.',
      },
    ],
  },
  {
    id: 'conflicto-cancha',
    numero: '04',
    etiqueta: 'Acuerdo',
    icono: 'balanza',
    titulo: 'Conflicto por la cancha',
    situacion:
      'Dos grupos quieren usar la cancha en el recreo. Empiezan los empujones y algunas personas dicen que solo juegan quienes llegaron primero.',
    pregunta: '¿Qué camino construye una solución justa?',
    aprendizaje:
      'Un acuerdo justo escucha a las partes, evita la violencia y crea reglas que todas las personas puedan cumplir.',
    opciones: [
      {
        id: 'acuerdo',
        texto: 'Detener los empujones, escuchar a ambos grupos y acordar turnos de uso.',
        correcta: true,
        retroalimentacion:
          'Correcto. Escuchar, cuidar la seguridad y pactar turnos transforma el conflicto.',
      },
      {
        id: 'primero',
        texto: 'Dejar que juegue solo el grupo que llegó primero, aunque el conflicto continúe.',
        correcta: false,
        retroalimentacion:
          'Llegar primero no resuelve la tensión ni cuida a quienes están siendo empujados.',
      },
      {
        id: 'fuerza',
        texto: 'Apoyar al grupo más numeroso para que el otro se retire.',
        correcta: false,
        retroalimentacion:
          'La cantidad de personas no debe imponerse sobre el diálogo ni la seguridad.',
      },
    ],
  },
];

function Icono({ tipo, className = 'h-5 w-5' }) {
  if (tipo === 'dialogo') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <path d="M5 6.5A4.5 4.5 0 0 1 9.5 2h5A4.5 4.5 0 0 1 19 6.5v3A4.5 4.5 0 0 1 14.5 14H12l-4.8 4v-4A4.5 4.5 0 0 1 5 9.5v-3Z" strokeLinejoin="round" />
        <path d="M9 7h6M9 10h4" strokeLinecap="round" />
      </svg>
    );
  }

  if (tipo === 'equipo') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <path d="M16.5 19v-1.1c0-1.7-1.4-3.1-3.1-3.1H7.6c-1.7 0-3.1 1.4-3.1 3.1V19" strokeLinecap="round" />
        <circle cx="10.5" cy="8.2" r="3.2" />
        <path d="M20 19v-1c0-1.5-.9-2.7-2.2-3.1M16.3 5.3a3 3 0 0 1 0 5.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (tipo === 'escudo') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 2 4.5 5.4v5.4c0 4.8 3.1 9.2 7.5 10.6 4.4-1.4 7.5-5.8 7.5-10.6V5.4L12 2Z" />
      </svg>
    );
  }

  if (tipo === 'balanza') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <path d="M12 4v16M7 7h10M5 7l-3 6h6L5 7Zm14 0-3 6h6l-3-6Z" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M8 20h8" strokeLinecap="round" />
      </svg>
    );
  }

  if (tipo === 'check') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="3" aria-hidden="true">
        <path d="m5 12.5 4.2 4.2L19 7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (tipo === 'alerta') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
        <path d="M12 8v5M12 17h.01" strokeLinecap="round" />
        <path d="M10.3 3.8 2.7 17.2A2.6 2.6 0 0 0 5 21h14a2.6 2.6 0 0 0 2.3-3.8L13.7 3.8a2 2 0 0 0-3.4 0Z" strokeLinejoin="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <path d="M5 12h14M12 5v14" strokeLinecap="round" />
    </svg>
  );
}

function IlustracionMision() {
  return (
    <img
      src={misionCasosParticipacion}
      alt="ADI acompaña a estudiantes mientras escuchan una idea en equipo"
      className="h-full w-full object-cover"
      draggable="false"
    />
  );
}

function AdiPensando() {
  return (
    <img
      src={adiPensando}
      alt="ADI pensando en la mejor respuesta"
      className="h-full w-full object-contain p-5 sm:p-6"
      draggable="false"
    />
  );
}

export default function MisionCasos6to({ onFinalizar }) {
  const [casoActivo, setCasoActivo] = useState(0);
  const [respuestas, setRespuestas] = useState({});
  const [mensaje, setMensaje] = useState('');

  const casoActual = CASOS[casoActivo];
  const respuestaActual = respuestas[casoActual.id];
  const opcionSeleccionada = casoActual.opciones.find((opcion) => opcion.id === respuestaActual);

  const totalRespondidos = Object.keys(respuestas).length;
  const aciertos = useMemo(
    () => CASOS.reduce((total, caso) => {
      const respuesta = respuestas[caso.id];
      const opcion = caso.opciones.find((item) => item.id === respuesta);
      return total + (opcion?.correcta ? 1 : 0);
    }, 0),
    [respuestas]
  );
  const progreso = Math.round((totalRespondidos / CASOS.length) * 100);
  const puntajeEstimado = Math.round((aciertos / CASOS.length) * 100);

  const seleccionarOpcion = (idOpcion) => {
    setRespuestas((actuales) => ({
      ...actuales,
      [casoActual.id]: idOpcion,
    }));
    setMensaje('');
  };

  const irACaso = (indice) => {
    setCasoActivo(indice);
    setMensaje('');
  };

  const avanzar = () => {
    setCasoActivo((actual) => Math.min(CASOS.length - 1, actual + 1));
    setMensaje('');
  };

  const retroceder = () => {
    setCasoActivo((actual) => Math.max(0, actual - 1));
    setMensaje('');
  };

  const finalizar = () => {
    if (totalRespondidos < CASOS.length) {
      setMensaje('Resuelve todos los casos antes de finalizar la misión.');
      return;
    }

    const puntos = Math.round((aciertos / CASOS.length) * 100);
    onFinalizar?.({
      puntos,
      completado: puntos >= 60,
    });
  };

  return (
    <div className="relative mx-auto w-full max-w-[1480px] space-y-7 overflow-hidden px-1 pb-6">
      <header className="relative min-h-[184px] overflow-hidden rounded-[28px] bg-gradient-to-br from-white via-purple-50/75 to-white px-4 py-7 shadow-[0_18px_45px_rgba(91,70,224,0.08)] ring-1 ring-purple-100/80 sm:px-8 lg:px-12 lg:py-9 xl:pr-[420px]">
        <div className="relative z-10 max-w-4xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-ada-purple-disabled px-4 py-2 text-sm font-black text-ada-purple">
            6to grado · Unidad 5
          </span>
          <h2 className="mt-4 text-3xl font-black leading-tight text-ada-text sm:text-5xl">
            Misión de Casos
          </h2>
          <p className="mt-3 max-w-3xl text-base leading-7 text-ada-text-secondary sm:text-lg">
            Analiza situaciones de convivencia y elige decisiones que protejan igualdad, respeto y seguridad.
          </p>
        </div>

        <div className="pointer-events-none absolute right-6 top-4 hidden h-44 w-[330px] overflow-hidden rounded-[28px] xl:block">
          <IlustracionMision />
        </div>
      </header>

      <div className="grid items-start gap-7 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-[28px] bg-white p-4 shadow-[0_18px_45px_rgba(91,70,224,0.08)] ring-1 ring-purple-100/80 sm:p-6 lg:p-8">
          <div className="grid gap-7 lg:grid-cols-[260px_minmax(0,1fr)]">
            <aside className="space-y-3">
              <h3 className="text-lg font-black text-ada-text">Casos de la misión</h3>
              {CASOS.map((caso, indice) => {
                const activa = indice === casoActivo;
                const respuesta = respuestas[caso.id];
                const opcion = caso.opciones.find((item) => item.id === respuesta);

                return (
                  <button
                    key={caso.id}
                    type="button"
                    onClick={() => irACaso(indice)}
                    className={`flex min-h-[76px] w-full items-center gap-3 rounded-[20px] border-2 p-3 text-left transition-all ${
                      activa
                        ? 'border-ada-purple bg-ada-purple-disabled shadow-sm'
                        : 'border-ada-bg-secondary bg-white hover:border-ada-purple hover:bg-ada-purple-disabled/50'
                    }`}
                    aria-pressed={activa}
                  >
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl font-black ${
                      activa ? 'bg-ada-purple text-white' : 'bg-ada-bg-secondary text-ada-purple'
                    }`}>
                      {caso.numero}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-black leading-tight text-ada-text">{caso.etiqueta}</span>
                      <span className="mt-1 block text-xs font-bold leading-tight text-ada-text-secondary">{caso.titulo}</span>
                    </span>
                    {respuesta && (
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                        opcion?.correcta ? 'bg-ada-success text-white' : 'bg-ada-warning text-ada-warning-text'
                      }`}>
                        <Icono tipo={opcion?.correcta ? 'check' : 'alerta'} className="h-4 w-4" />
                      </span>
                    )}
                  </button>
                );
              })}
            </aside>

            <article className="min-w-0 space-y-6">
              <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
                <div className="rounded-[24px] border border-ada-bg-secondary bg-ada-bg p-5 sm:p-6">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-black text-ada-purple shadow-sm">
                    <Icono tipo={casoActual.icono} className="h-4 w-4" />
                    {casoActual.etiqueta}
                  </span>
                  <h3 className="mt-5 text-2xl font-black leading-tight text-ada-text sm:text-3xl">
                    {casoActual.titulo}
                  </h3>
                  <p className="mt-4 text-base leading-8 text-ada-text-secondary">
                    {casoActual.situacion}
                  </p>
                </div>

                <div className="flex min-h-[230px] items-center justify-center overflow-hidden rounded-[24px] bg-ada-purple-disabled">
                  <AdiPensando />
                </div>
              </div>

              <div>
                <h3 className="text-xl font-black leading-tight text-ada-text sm:text-2xl">
                  {casoActual.pregunta}
                </h3>
                <div className="mt-5 grid gap-4">
                  {casoActual.opciones.map((opcion) => {
                    const activa = respuestaActual === opcion.id;
                    const clasesActiva = opcion.correcta
                      ? 'border-ada-success bg-ada-success-bg text-ada-success-text'
                      : 'border-ada-warning bg-ada-warning-bg text-ada-warning-text';

                    return (
                      <button
                        key={opcion.id}
                        type="button"
                        onClick={() => seleccionarOpcion(opcion.id)}
                        className={`flex min-h-[82px] w-full items-center gap-4 rounded-[22px] border-2 p-4 text-left transition-all ${
                          activa
                            ? clasesActiva
                            : 'border-ada-bg-secondary bg-white text-ada-text hover:border-ada-purple hover:bg-ada-purple-disabled/50'
                        }`}
                        aria-pressed={activa}
                      >
                        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${
                          activa ? 'border-current bg-white/75' : 'border-gray-300 bg-white'
                        }`}>
                          {activa && <span className="h-3.5 w-3.5 rounded-full bg-current" />}
                        </span>
                        <span className="min-w-0 flex-1 text-sm font-bold leading-6 sm:text-base">
                          {opcion.texto}
                        </span>
                        {activa && (
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/80">
                            <Icono tipo={opcion.correcta ? 'check' : 'alerta'} className="h-5 w-5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {opcionSeleccionada && (
                <div className={`rounded-[22px] border-2 p-5 ${
                  opcionSeleccionada.correcta
                    ? 'border-ada-success bg-ada-success-bg text-ada-success-text'
                    : 'border-ada-warning bg-ada-warning-bg text-ada-warning-text'
                }`}>
                  <h4 className="font-black">Análisis</h4>
                  <p className="mt-2 text-sm font-bold leading-6">
                    {opcionSeleccionada.retroalimentacion}
                  </p>
                </div>
              )}

              <div className="rounded-[22px] border border-ada-purple-disabled bg-white p-5">
                <h4 className="font-black text-ada-text">Clave del caso</h4>
                <p className="mt-2 text-sm leading-6 text-ada-text-secondary">
                  {casoActual.aprendizaje}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={retroceder}
                  disabled={casoActivo === 0}
                  className="rounded-[18px] border-2 border-ada-bg-secondary px-5 py-3 text-sm font-black text-ada-text-secondary transition-colors hover:border-ada-purple hover:text-ada-purple disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Caso anterior
                </button>
                <button
                  type="button"
                  onClick={avanzar}
                  disabled={casoActivo === CASOS.length - 1}
                  className="rounded-[18px] bg-ada-purple px-5 py-3 text-sm font-black text-white transition-colors hover:bg-ada-purple-hover disabled:cursor-not-allowed disabled:bg-gray-300"
                >
                  Siguiente caso
                </button>
              </div>
            </article>
          </div>
        </section>

        <aside className="space-y-5">
          <div className="rounded-[26px] bg-white p-6 shadow-[0_18px_45px_rgba(91,70,224,0.10)] ring-1 ring-purple-100/90">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-2xl font-black leading-tight text-ada-text">Tu progreso</h3>
                <p className="mt-1 text-sm font-bold text-ada-text-secondary">
                  {totalRespondidos}/{CASOS.length} casos resueltos
                </p>
              </div>
              <span className="rounded-full bg-ada-purple-disabled px-4 py-2 text-lg font-black text-ada-purple">
                {progreso}%
              </span>
            </div>

            <div className="mt-6 h-4 overflow-hidden rounded-full bg-ada-purple-disabled shadow-inner">
              <div
                className="h-full rounded-full bg-gradient-to-r from-ada-purple to-ada-teal transition-all duration-300"
                style={{ width: `${progreso}%` }}
              />
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-[20px] bg-ada-bg p-4">
                <p className="text-xs font-black uppercase text-ada-text-secondary">Aciertos</p>
                <p className="mt-2 text-2xl font-black text-ada-text">{aciertos}</p>
              </div>
              <div className="rounded-[20px] bg-ada-bg p-4">
                <p className="text-xs font-black uppercase text-ada-text-secondary">Puntaje</p>
                <p className="mt-2 text-2xl font-black text-ada-purple">{puntajeEstimado}</p>
              </div>
            </div>

            {mensaje && (
              <p className="mt-5 rounded-2xl bg-ada-warning-bg px-4 py-3 text-sm font-bold text-ada-warning-text">
                {mensaje}
              </p>
            )}

            <button
              type="button"
              onClick={finalizar}
              className="mt-5 w-full rounded-[20px] bg-ada-purple px-6 py-4 text-base font-black text-white shadow-[0_12px_22px_rgba(91,70,224,0.25)] transition-colors hover:bg-ada-purple-hover"
            >
              Finalizar misión
            </button>
          </div>

          <div className="rounded-[26px] bg-ada-purple-disabled p-6 shadow-[0_18px_45px_rgba(91,70,224,0.08)]">
            <div className="flex items-center gap-4">
              <img src={adiIdea} alt="Adi te acompaña" className="h-24 w-24 shrink-0 object-contain" />
              <div>
                <h3 className="text-lg font-black text-ada-purple">Idea para decidir</h3>
                <p className="mt-2 text-sm leading-6 text-ada-text-secondary">
                  Elige la acción que cuide la dignidad, abra diálogo y evite repetir el daño.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

MisionCasos6to.titulo = 'Misión de Casos';
MisionCasos6to.descripcion = 'Analiza situaciones de convivencia y elige decisiones que protejan igualdad, respeto y seguridad.';
MisionCasos6to.pantallaCompleta = true;
