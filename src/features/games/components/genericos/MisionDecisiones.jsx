import { useMemo, useState } from 'react';
import adiIdea from '../../../../assets/adi_idea.svg';

function Icono({ tipo, className = 'h-5 w-5' }) {
  if (tipo === 'dialogo') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <path d="M5 6.5A4.5 4.5 0 0 1 9.5 2h5A4.5 4.5 0 0 1 19 6.5v3A4.5 4.5 0 0 1 14.5 14H12l-4.8 4v-4A4.5 4.5 0 0 1 5 9.5v-3Z" strokeLinejoin="round" />
        <path d="M9 7h6M9 10h4" strokeLinecap="round" />
      </svg>
    );
  }

  if (tipo === 'equidad') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <path d="M12 4v16M7 7h10M5 7l-3 6h6L5 7Zm14 0-3 6h6l-3-6Z" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M8 20h8" strokeLinecap="round" />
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
      <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.7.5 1 1.2 1 2.1V17h6v-.2c0-.9.4-1.6 1-2.1A7 7 0 0 0 12 2Z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IlustracionDecision() {
  return (
    <svg viewBox="0 0 620 360" role="img" aria-label="Estudiantes analizando una decision de convivencia" className="h-full w-full">
      <defs>
        <linearGradient id="decision-fondo" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#E6F7F5" />
          <stop offset="55%" stopColor="#F7FBFF" />
          <stop offset="100%" stopColor="#ECEAFD" />
        </linearGradient>
        <linearGradient id="decision-piel" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#FFBD8A" />
          <stop offset="100%" stopColor="#EF7B56" />
        </linearGradient>
        <filter id="decision-sombra" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#3929A1" floodOpacity="0.16" />
        </filter>
      </defs>

      <rect width="620" height="360" rx="32" fill="url(#decision-fondo)" />
      <path d="M0 272c82-30 150-20 228-5 100 19 168 17 258-8 49-13 93-15 134 4v97H0v-88Z" fill="#DFF4E9" />

      <g transform="translate(54 58)" filter="url(#decision-sombra)">
        <rect x="0" y="0" width="232" height="174" rx="24" fill="#FFFFFF" />
        <rect x="24" y="24" width="88" height="16" rx="8" fill="#5B46E0" />
        <rect x="24" y="60" width="158" height="12" rx="6" fill="#D8D4F7" />
        <rect x="24" y="86" width="124" height="12" rx="6" fill="#D8D4F7" />
        <rect x="24" y="122" width="70" height="34" rx="12" fill="#18AFA5" />
        <rect x="108" y="122" width="86" height="34" rx="12" fill="#F59E0B" />
      </g>

      <g transform="translate(346 54)" filter="url(#decision-sombra)">
        <rect x="0" y="0" width="204" height="134" rx="24" fill="#FFFFFF" />
        <circle cx="46" cy="54" r="24" fill="#5B46E0" />
        <path d="M35 54h22M46 43v22" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
        <rect x="86" y="34" width="78" height="12" rx="6" fill="#D8D4F7" />
        <rect x="86" y="62" width="92" height="12" rx="6" fill="#D8D4F7" />
        <rect x="86" y="90" width="52" height="12" rx="6" fill="#D8D4F7" />
      </g>

      <g transform="translate(132 146)" filter="url(#decision-sombra)">
        <path d="M84 56c-24-34-70-25-82 16-14 47 23 93 78 91 52-2 81-43 71-88-8-38-44-58-67-19Z" fill="#2C160E" />
        <ellipse cx="78" cy="90" rx="45" ry="51" fill="url(#decision-piel)" />
        <path d="M43 80c19-9 49-24 64-49 25 13 42 37 48 70-28-3-61-12-87-30-6 6-14 9-25 9Z" fill="#21100B" />
        <circle cx="64" cy="95" r="5" fill="#202033" />
        <circle cx="92" cy="95" r="5" fill="#202033" />
        <path d="M69 118c9 6 19 6 28 0" fill="none" stroke="#202033" strokeWidth="4" strokeLinecap="round" />
        <path d="M40 145h78c30 17 46 50 45 94H-4c-1-44 14-77 44-94Z" fill="#5B46E0" />
        <path d="M42 146h74l-14 34H56l-14-34Z" fill="#FFFFFF" />
      </g>

      <g transform="translate(318 164)" filter="url(#decision-sombra)">
        <path d="M38 76c-22-28-12-67 19-82 36-18 82 1 91 42 8 39-18 79-61 84-18 2-34-3-49-44Z" fill="#432212" />
        <ellipse cx="86" cy="72" rx="43" ry="49" fill="#D99568" />
        <path d="M43 58c19-26 58-41 94-18-5 21-26 31-56 34-15 2-27-3-38-16Z" fill="#30160B" />
        <circle cx="72" cy="80" r="5" fill="#202033" />
        <circle cx="100" cy="80" r="5" fill="#202033" />
        <path d="M76 103c8 7 18 7 27 0" fill="none" stroke="#202033" strokeWidth="4" strokeLinecap="round" />
        <path d="M35 126h92c28 17 42 49 42 92H-6c0-43 14-75 41-92Z" fill="#18AFA5" />
        <rect x="54" y="132" width="52" height="40" rx="10" fill="#FFFFFF" opacity="0.95" />
      </g>

      <g transform="translate(416 234)">
        <rect x="0" y="0" width="126" height="70" rx="20" fill="#FFFFFF" opacity="0.96" />
        <path d="M28 36h70" stroke="#5B46E0" strokeWidth="10" strokeLinecap="round" />
        <path d="M28 52h40" stroke="#18AFA5" strokeWidth="10" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export default function MisionDecisiones({
  titulo,
  descripcion,
  gradoEtiqueta,
  unidadEtiqueta,
  casos,
  ayuda,
  ilustracionEncabezado,
  ilustracionCaso,
  textoFinalizar = 'Finalizar mision',
  onFinalizar,
}) {
  const [casoActivo, setCasoActivo] = useState(0);
  const [respuestas, setRespuestas] = useState({});
  const [aviso, setAviso] = useState('');

  const casoActual = casos[casoActivo];
  const respuestaActual = respuestas[casoActual.id];
  const opcionSeleccionada = casoActual.opciones.find((opcion) => opcion.id === respuestaActual);
  const totalRespondidos = Object.keys(respuestas).length;
  const aciertos = useMemo(
    () => casos.reduce((total, caso) => {
      const respuesta = respuestas[caso.id];
      const opcion = caso.opciones.find((item) => item.id === respuesta);
      return total + (opcion?.correcta ? 1 : 0);
    }, 0),
    [casos, respuestas]
  );
  const progreso = Math.round((totalRespondidos / casos.length) * 100);
  const puntajeEstimado = Math.round((aciertos / casos.length) * 100);

  const seleccionarOpcion = (idOpcion) => {
    setRespuestas((actuales) => ({
      ...actuales,
      [casoActual.id]: idOpcion,
    }));
    setAviso('');
  };

  const cambiarCaso = (indice) => {
    setCasoActivo(indice);
    setAviso('');
  };

  const finalizar = () => {
    if (totalRespondidos < casos.length) {
      setAviso('Resuelve todos los casos antes de finalizar.');
      return;
    }

    onFinalizar?.({
      puntos: puntajeEstimado,
      completado: puntajeEstimado >= 60,
    });
  };

  return (
    <div className="relative mx-auto w-full max-w-[1480px] space-y-7 overflow-hidden px-1 pb-6">
      <header className="relative min-h-[184px] overflow-hidden rounded-[28px] bg-gradient-to-br from-white via-purple-50/75 to-white px-4 py-7 shadow-[0_18px_45px_rgba(91,70,224,0.08)] ring-1 ring-purple-100/80 sm:px-8 lg:px-12 lg:py-9 xl:pr-[420px]">
        <div className="relative z-10 max-w-4xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-ada-purple-disabled px-4 py-2 text-sm font-black text-ada-purple">
            {gradoEtiqueta}
            {unidadEtiqueta && (
              <>
                <span aria-hidden="true">·</span>
                {unidadEtiqueta}
              </>
            )}
          </span>
          <h2 className="mt-4 text-3xl font-black leading-tight text-ada-text sm:text-5xl">
            {titulo}
          </h2>
          <p className="mt-3 max-w-3xl text-base leading-7 text-ada-text-secondary sm:text-lg">
            {descripcion}
          </p>
        </div>

        <div className="pointer-events-none absolute right-6 top-4 hidden h-44 w-[330px] overflow-hidden rounded-[28px] xl:block">
          {ilustracionEncabezado ?? <IlustracionDecision />}
        </div>
      </header>

      <div className="grid items-start gap-7 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-[28px] bg-white p-4 shadow-[0_18px_45px_rgba(91,70,224,0.08)] ring-1 ring-purple-100/80 sm:p-6 lg:p-8">
          <div className="grid gap-7 lg:grid-cols-[260px_minmax(0,1fr)]">
            <aside className="space-y-3">
              <h3 className="text-lg font-black text-ada-text">Casos</h3>
              {casos.map((caso, indice) => {
                const activa = indice === casoActivo;
                const respuesta = respuestas[caso.id];
                const opcion = caso.opciones.find((item) => item.id === respuesta);

                return (
                  <button
                    key={caso.id}
                    type="button"
                    onClick={() => cambiarCaso(indice)}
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
                  {ilustracionCaso ?? <IlustracionDecision />}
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
                  <h4 className="font-black">Analisis</h4>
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
                  onClick={() => cambiarCaso(Math.max(0, casoActivo - 1))}
                  disabled={casoActivo === 0}
                  className="rounded-[18px] border-2 border-ada-bg-secondary px-5 py-3 text-sm font-black text-ada-text-secondary transition-colors hover:border-ada-purple hover:text-ada-purple disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Caso anterior
                </button>
                <button
                  type="button"
                  onClick={() => cambiarCaso(Math.min(casos.length - 1, casoActivo + 1))}
                  disabled={casoActivo === casos.length - 1}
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
                  {totalRespondidos}/{casos.length} casos resueltos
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

            {aviso && (
              <p className="mt-5 rounded-2xl bg-ada-warning-bg px-4 py-3 text-sm font-bold text-ada-warning-text">
                {aviso}
              </p>
            )}

            <button
              type="button"
              onClick={finalizar}
              className="mt-5 w-full rounded-[20px] bg-ada-purple px-6 py-4 text-base font-black text-white shadow-[0_12px_22px_rgba(91,70,224,0.25)] transition-colors hover:bg-ada-purple-hover"
            >
              {textoFinalizar}
            </button>
          </div>

          <div className="rounded-[26px] bg-ada-purple-disabled p-6 shadow-[0_18px_45px_rgba(91,70,224,0.08)]">
            <div className="flex items-center gap-4">
              <img src={adiIdea} alt="Adi te acompaña" className="h-24 w-24 shrink-0 object-contain" />
              <div>
                <h3 className="text-lg font-black text-ada-purple">Idea para decidir</h3>
                <p className="mt-2 text-sm leading-6 text-ada-text-secondary">
                  {ayuda}
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
