import { useMemo, useState } from 'react';
import adiSaludando from '../../../../assets/adi_saludando.svg';

const OPCIONES = [
  {
    id: 'apoyo',
    texto: 'Buscar apoyo de un adulto de confianza',
    correcta: true,
    icono: 'grupo',
  },
  {
    id: 'silencio',
    texto: 'Guardar silencio',
    correcta: false,
    icono: 'silencio',
  },
  {
    id: 'compartir',
    texto: 'Compartir los mensajes en otros grupos',
    correcta: false,
    icono: 'compartir',
  },
];

function Icono({ tipo, className = 'h-5 w-5' }) {
  if (tipo === 'grupo') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2.2">
        <path d="M16 19v-1.2c0-1.8-1.5-3.3-3.3-3.3H8.3C6.5 14.5 5 16 5 17.8V19" strokeLinecap="round" />
        <path d="M12.5 8.2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
        <path d="M19 19v-1c0-1.5-.9-2.8-2.2-3.2M15.5 5.5a2.8 2.8 0 0 1 0 5.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (tipo === 'silencio') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2.2">
        <path d="M5 9.5h3l4-4v13l-4-4H5v-5Z" strokeLinecap="round" strokeLinejoin="round" />
        <path d="m17 10 4 4m0-4-4 4" strokeLinecap="round" />
      </svg>
    );
  }

  if (tipo === 'compartir') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2.2">
        <path d="M8 12h5.5A4.5 4.5 0 0 1 18 16.5V18" strokeLinecap="round" />
        <path d="m14 8 4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (tipo === 'escudo') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M12 2 4.5 5.4v5.4c0 4.8 3.1 9.2 7.5 10.6 4.4-1.4 7.5-5.8 7.5-10.6V5.4L12 2Z" />
      </svg>
    );
  }

  if (tipo === 'check') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="3">
        <path d="m5 12.5 4.2 4.2L19 7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2.2">
      <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.7.5 1 1.2 1 2.1V17h6v-.2c0-.9.4-1.6 1-2.1A7 7 0 0 0 12 2Z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IlustracionCamila() {
  return (
    <svg viewBox="0 0 520 360" role="img" aria-label="Camila recibe mensajes ofensivos en la escuela" className="h-full w-full">
      <defs>
        <linearGradient id="mision-cielo" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#BFE6FF" />
          <stop offset="100%" stopColor="#F7FBFF" />
        </linearGradient>
        <linearGradient id="mision-piel" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#FFB07C" />
          <stop offset="100%" stopColor="#F47C50" />
        </linearGradient>
        <filter id="mision-sombra" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#4A36C4" floodOpacity="0.18" />
        </filter>
      </defs>

      <rect width="520" height="360" rx="32" fill="url(#mision-cielo)" />
      <rect x="0" y="238" width="520" height="122" fill="#DFF4E9" />
      <path d="M0 260c60-28 120-20 184-3 87 23 150 15 226-6 42-12 76-16 110-3v112H0V260Z" fill="#B7E4C7" />

      <g opacity="0.95">
        <rect x="36" y="106" width="262" height="150" rx="14" fill="#F7D7C4" />
        <rect x="52" y="126" width="52" height="46" rx="5" fill="#BEE3F8" />
        <rect x="122" y="126" width="52" height="46" rx="5" fill="#BEE3F8" />
        <rect x="192" y="126" width="52" height="46" rx="5" fill="#BEE3F8" />
        <rect x="114" y="190" width="78" height="66" rx="7" fill="#A8795C" />
        <rect x="34" y="92" width="270" height="30" rx="10" fill="#FCA76D" />
        <rect x="66" y="70" width="118" height="32" rx="8" fill="#FFF7ED" />
        <text x="86" y="92" fill="#5B46E0" fontSize="20" fontWeight="800" fontFamily="Poppins, sans-serif">ESCUELA</text>
      </g>

      <g transform="translate(72 52)">
        <rect x="0" y="18" width="7" height="92" rx="3.5" fill="#5B46E0" />
        <path d="M7 20c26-16 50 9 78-6v48c-28 15-52-10-78 6V20Z" fill="#6EC6FF" />
        <path d="M7 34c26-16 50 9 78-6v12c-28 15-52-10-78 6V34Zm0 25c26-16 50 9 78-6v12c-28 15-52-10-78 6V59Z" fill="#FFFFFF" opacity="0.9" />
      </g>

      <g transform="translate(330 44)">
        <path d="M95 0c38 54 25 120-17 162-38 38-95 35-119-7-24-42-1-97 42-108C32 40 56 27 95 0Z" fill="#7CB342" />
        <path d="M70 84c25 34 40 78 47 140" stroke="#7A4F30" strokeWidth="12" strokeLinecap="round" />
        <path d="M48 114c36 18 61 20 94 10" stroke="#7A4F30" strokeWidth="8" strokeLinecap="round" />
      </g>

      <g filter="url(#mision-sombra)" transform="translate(164 86)">
        <path d="M62 36c-50 21-75 92-42 145 34 55 142 52 170 0 26-48-9-126-65-145-17-6-43-6-63 0Z" fill="#2C160E" />
        <path d="M60 78c-23 34-36 80-29 126 8 50 54 80 101 70 53-11 80-56 78-106-2-53-32-104-76-118-29-9-55 1-74 28Z" fill="#3B1D12" />
        <path d="M68 34c21-14 57-16 86 4 29 21 42 55 41 93-37-16-76-36-100-67-11 23-31 42-58 56 1-38 10-67 31-86Z" fill="#21100B" />
        <path d="M79 34c24-10 53-9 78 8" stroke="#5B46E0" strokeWidth="12" strokeLinecap="round" />

        <ellipse cx="108" cy="116" rx="72" ry="79" fill="url(#mision-piel)" />
        <path d="M70 118c12-12 26-12 38-1M130 116c13-11 27-10 39 2" fill="none" stroke="#25142F" strokeWidth="6" strokeLinecap="round" />
        <circle cx="86" cy="139" r="7" fill="#25142F" />
        <circle cx="146" cy="139" r="7" fill="#25142F" />
        <path d="M103 170c14 10 28 9 41-1" fill="none" stroke="#25142F" strokeWidth="5" strokeLinecap="round" />
        <path d="M102 155c-6 8-5 15 5 18" fill="none" stroke="#DD6B48" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="52" cy="146" rx="15" ry="20" fill="#F47C50" />
        <ellipse cx="178" cy="146" rx="15" ry="20" fill="#F47C50" />

        <path d="M63 202h92c30 18 48 58 47 110H18c-1-52 16-92 45-110Z" fill="#FFFFFF" />
        <path d="M18 312c6-58 14-92 45-110h92c31 18 39 52 47 110H18Z" fill="#6D4AEF" opacity="0.96" />
        <path d="M72 203h76l-16 39H88l-16-39Z" fill="#FFFFFF" />
        <path d="M90 204h43v28H90v-28Z" fill="#5B46E0" />

        <rect x="78" y="228" width="82" height="96" rx="13" fill="#5B46E0" />
        <rect x="88" y="240" width="62" height="70" rx="8" fill="#2F2B75" />
        <circle cx="119" cy="316" r="4" fill="#C4B5FD" />
        <path d="M74 224c-16 19-17 43 5 57M163 224c18 15 23 38 5 59" fill="none" stroke="#F47C50" strokeWidth="18" strokeLinecap="round" />
      </g>

      <g>
        <rect x="352" y="160" width="118" height="76" rx="18" fill="#FFFFFF" opacity="0.95" />
        <circle cx="382" cy="198" r="22" fill="#5B46E0" />
        <path d="M374 194h16m-13-7 11 14m0-14-11 14" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        <rect x="416" y="183" width="36" height="8" rx="4" fill="#D8D4F7" />
        <rect x="416" y="201" width="44" height="8" rx="4" fill="#D8D4F7" />
      </g>
      <g>
        <rect x="364" y="250" width="118" height="62" rx="18" fill="#FFFFFF" opacity="0.95" />
        <path d="M395 272h34" stroke="#5B46E0" strokeWidth="10" strokeLinecap="round" />
        <path d="M392 286h20" stroke="#5B46E0" strokeWidth="10" strokeLinecap="round" />
        <rect x="442" y="270" width="26" height="8" rx="4" fill="#D8D4F7" />
        <rect x="442" y="288" width="18" height="8" rx="4" fill="#D8D4F7" />
      </g>
    </svg>
  );
}

export default function MisionLey779({ onFinalizar }) {
  const [seleccion, setSeleccion] = useState('');
  const opcionSeleccionada = useMemo(
    () => OPCIONES.find((opcion) => opcion.id === seleccion),
    [seleccion]
  );
  const progreso = seleccion ? 25 : 0;

  const finalizar = () => {
    if (!opcionSeleccionada) return;
    onFinalizar?.({
      puntos: opcionSeleccionada.correcta ? 100 : 25,
      completado: opcionSeleccionada.correcta,
    });
  };

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-white via-purple-50/60 to-white p-4 sm:p-6 lg:p-8">
        <img
          src={adiSaludando}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-6 top-0 hidden h-28 -translate-y-2 object-contain drop-shadow-xl lg:block"
        />

        <div className="mb-7 max-w-3xl">
          <span className="inline-flex rounded-full bg-ada-purple-disabled px-4 py-2 text-xs font-bold text-ada-purple">
            6to grado · Unidad 1
          </span>
          <h2 className="mt-4 text-2xl font-black leading-tight text-ada-text sm:text-4xl">
            Misión Ley 779
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-7 text-ada-text-secondary">
            Reconoce acciones respetuosas, protectoras y de búsqueda de ayuda en una situación escolar.
          </p>
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.12fr)_minmax(300px,0.88fr)]">
          <section className="space-y-5 rounded-[24px] bg-white p-4 shadow-sm ring-1 ring-purple-100/70 sm:p-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-ada-purple-disabled px-4 py-2 text-sm font-bold text-ada-purple">
              <Icono tipo="grupo" className="h-4 w-4" />
              Situación
            </span>

            <div className="grid gap-5 lg:grid-cols-[minmax(0,0.92fr)_minmax(260px,1fr)] lg:items-center">
              <div className="space-y-5">
                <h3 className="text-xl font-black leading-tight text-ada-text sm:text-2xl">
                  Un mensaje que incomoda
                </h3>
                <p className="text-sm leading-7 text-ada-text-secondary sm:text-base sm:leading-8">
                  Camila recibió varios mensajes en un grupo de la escuela donde algunos compañeros se burlan de ella por cómo se viste.
                </p>
                <p className="text-sm leading-7 text-ada-text-secondary sm:text-base sm:leading-8">
                  Se siente triste e insegura y no sabe qué hacer.
                </p>
              </div>

              <div className="min-h-[220px] overflow-hidden rounded-[26px] bg-ada-purple-disabled sm:min-h-[260px]">
                <IlustracionCamila />
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-[22px] border border-ada-purple-disabled bg-white p-5 shadow-sm">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-ada-purple-disabled text-ada-purple">
                <Icono tipo="escudo" className="h-7 w-7" />
              </div>
              <p className="text-sm leading-6 text-ada-text-secondary">
                La Ley 779 protege tu derecho a vivir en un ambiente escolar seguro, respetuoso y libre de violencia.
              </p>
            </div>
          </section>

          <section className="space-y-5 rounded-[24px] bg-white p-4 shadow-sm ring-1 ring-purple-100/70 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex rounded-full bg-ada-purple-disabled px-4 py-2 text-sm font-bold text-ada-purple">
                Pregunta
              </span>
              <div className="flex items-center gap-3">
                <div className="h-2.5 w-20 overflow-hidden rounded-full bg-ada-purple-disabled sm:w-28">
                  <div className="h-full rounded-full bg-ada-purple transition-all" style={{ width: `${progreso}%` }} />
                </div>
                <span className="text-sm font-black text-ada-purple">{progreso}%</span>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-black leading-tight text-ada-text sm:text-2xl">
                ¿Qué acción protege mejor?
              </h3>
              <p className="mt-3 text-sm leading-7 text-ada-text-secondary sm:text-base">
                Elige la respuesta que ayuda a Camila y la protege.
              </p>
            </div>

            <div className="space-y-4">
              {OPCIONES.map((opcion) => {
                const activa = seleccion === opcion.id;
                const mostrarCorrecta = activa && opcion.correcta;

                return (
                  <button
                    key={opcion.id}
                    type="button"
                    onClick={() => setSeleccion(opcion.id)}
                    className={`flex min-h-[76px] w-full items-center gap-3 rounded-[20px] border-2 p-3 text-left transition-all sm:gap-4 sm:p-4 ${
                      activa
                        ? 'border-ada-teal bg-ada-info-bg shadow-sm'
                        : 'border-ada-bg-secondary bg-white hover:border-ada-purple hover:bg-ada-purple-disabled/50'
                    }`}
                    aria-pressed={activa}
                  >
                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 sm:h-7 sm:w-7 ${activa ? 'border-ada-teal bg-white' : 'border-gray-300'}`}>
                      {activa && <span className="h-4 w-4 rounded-full bg-ada-teal" />}
                    </span>
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl sm:h-12 sm:w-12 ${activa ? 'bg-ada-teal text-white' : 'bg-ada-purple-disabled text-ada-purple'}`}>
                      <Icono tipo={opcion.icono} className="h-5 w-5 sm:h-6 sm:w-6" />
                    </span>
                    <span className="min-w-0 flex-1 text-sm font-bold leading-6 text-ada-text sm:text-base">
                      {opcion.texto}
                    </span>
                    {mostrarCorrecta && (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ada-teal text-white sm:h-10 sm:w-10">
                        <Icono tipo="check" className="h-5 w-5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={finalizar}
              disabled={!seleccion}
              className="w-full rounded-[20px] bg-ada-purple px-6 py-4 text-base font-black text-white shadow-sm transition-colors hover:bg-ada-purple-hover disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
            >
              Elegir respuesta
            </button>
          </section>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-[24px] bg-white p-5 shadow-sm ring-1 ring-purple-100/70">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ada-purple-disabled text-ada-purple">
                <Icono tipo="escudo" className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-ada-text">Recordatorio</h3>
                <p className="mt-2 text-sm leading-6 text-ada-text-secondary">
                  Pedir ayuda es una acción valiente y te protege a ti y a las demás personas.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[24px] bg-ada-purple-disabled p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <img src={adiSaludando} alt="Adi te acompaña" className="h-20 w-20 shrink-0 object-contain" />
              <div>
                <h3 className="text-lg font-black text-ada-purple">¿Necesitas ayuda?</h3>
                <p className="mt-2 text-sm leading-6 text-ada-text-secondary">
                  Adi está aquí para acompañarte y ayudarte a tomar la mejor decisión.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

MisionLey779.titulo = 'Misión Ley 779';
MisionLey779.descripcion = 'Reconoce acciones respetuosas, protectoras y de búsqueda de ayuda en una situación escolar.';
MisionLey779.pantallaCompleta = true;
