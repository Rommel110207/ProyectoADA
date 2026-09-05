import React, {
  useEffect,
  useRef,
  useState
} from 'react';

import adiGuia from '../../../../assets/adi_idea.svg';


/* =========================================================
   CONCEPTOS
========================================================= */

const CONCEPTOS = [
  {
    id: 'derecho',
    nombre: 'Derecho',
    color: '#5B2DBD',
    fondo: '#ECEAFD',
    icono: 'derecho'
  },
  {
    id: 'respeto',
    nombre: 'Respeto',
    color: '#7C4FFF',
    fondo: '#F1EDFF',
    icono: 'respeto'
  },
  {
    id: 'educacion',
    nombre: 'Educación',
    color: '#18AFA5',
    fondo: '#E6F7F5',
    icono: 'educacion'
  },
  {
    id: 'proteccion',
    nombre: 'Protección',
    color: '#D99A00',
    fondo: '#FFF4D6',
    icono: 'proteccion'
  },
  {
    id: 'opinion',
    nombre: 'Opinión',
    color: '#E9538E',
    fondo: '#FDEAF2',
    icono: 'opinion'
  },
  {
    id: 'igualdad',
    nombre: 'Igualdad',
    color: '#5B2DBD',
    fondo: '#ECEAFD',
    icono: 'igualdad'
  }
];


/* =========================================================
   GENERAR CARTAS

   Cada pareja tiene:
   - una carta con el símbolo
   - una carta con el concepto
========================================================= */

function generarCartas() {

  return CONCEPTOS
    .flatMap((concepto, pareja) => [

      {
        ...concepto,
        pareja,
        idCarta: `${concepto.id}-simbolo`,
        tipoCarta: 'simbolo'
      },

      {
        ...concepto,
        pareja,
        idCarta: `${concepto.id}-texto`,
        tipoCarta: 'texto'
      }

    ])
    .sort(() => Math.random() - 0.5);

}


/* =========================================================
   COMPONENTE
========================================================= */

export default function MemoriaDerechos({
  onFinalizar
}) {

  const temporizadorRef = useRef(null);

  const [cartas, setCartas] =
    useState(() => generarCartas());

  const [abiertas, setAbiertas] =
    useState([]);

  const [encontradas, setEncontradas] =
    useState([]);

  const [intentos, setIntentos] =
    useState(0);

  const [bloqueado, setBloqueado] =
    useState(false);

  const [mensaje, setMensaje] =
    useState('');

  const [mostrarPista, setMostrarPista] =
    useState(false);



  /* ======================================================
     DATOS DERIVADOS
  ====================================================== */

  const totalParejas =
    CONCEPTOS.length;

  const aciertos =
    encontradas.length;

  const progreso =
    Math.round(
      (aciertos / totalParejas) * 100
    );

  const completado =
    aciertos === totalParejas;



  /* ======================================================
     LIMPIAR TIMER
  ====================================================== */

  useEffect(() => {

    return () => {

      if (temporizadorRef.current) {

        clearTimeout(
          temporizadorRef.current
        );

      }

    };

  }, []);



  /* ======================================================
     VOLTEAR
  ====================================================== */

  const voltear = (carta) => {

    if (bloqueado) return;


    if (
      abiertas.includes(
        carta.idCarta
      )
    ) {
      return;
    }


    if (
      encontradas.includes(
        carta.pareja
      )
    ) {
      return;
    }


    const siguientes = [
      ...abiertas,
      carta.idCarta
    ];


    setAbiertas(
      siguientes
    );

    setMensaje('');


    /*
      Solo evaluamos cuando
      hay dos cartas abiertas.
    */

    if (
      siguientes.length !== 2
    ) {
      return;
    }


    setIntentos(
      (actual) =>
        actual + 1
    );


    const seleccionadas =
      cartas.filter(
        (item) =>
          siguientes.includes(
            item.idCarta
          )
      );


    if (
      seleccionadas.length !== 2
    ) {
      return;
    }



    /* ====================================================
       ACIERTO
    ==================================================== */

    if (
      seleccionadas[0].pareja ===
      seleccionadas[1].pareja
    ) {

      const pareja =
        seleccionadas[0].pareja;


      setEncontradas(
        (actuales) => {

          if (
            actuales.includes(
              pareja
            )
          ) {
            return actuales;
          }


          return [
            ...actuales,
            pareja
          ];

        }
      );


      setMensaje(
        `¡Muy bien! Relacionaste ${seleccionadas[0].nombre} con su símbolo.`
      );


      setAbiertas([]);

      return;

    }



    /* ====================================================
       NO COINCIDEN
    ==================================================== */

    setBloqueado(true);


    temporizadorRef.current =
      setTimeout(() => {

        setAbiertas([]);

        setBloqueado(false);

      }, 900);

  };



  /* ======================================================
     REINICIAR
  ====================================================== */

  const reiniciar = () => {

    if (
      temporizadorRef.current
    ) {

      clearTimeout(
        temporizadorRef.current
      );

    }


    setCartas(
      generarCartas()
    );

    setAbiertas([]);

    setEncontradas([]);

    setIntentos(0);

    setBloqueado(false);

    setMensaje('');

    setMostrarPista(false);

  };



  /* ======================================================
     FINALIZAR
  ====================================================== */

  const finalizar = () => {

    if (!completado) {

      setMensaje(
        'Encuentra las 6 parejas antes de finalizar.'
      );

      return;

    }


    /*
      6 parejas × 15 puntos
      = 90 puntos
    */

    const puntos =
      aciertos * 15;


    onFinalizar?.({

      puntos,

      completado: true,

      intentos,

      aciertos,

      totalParejas,

      porcentaje: 100,

      titulo:
        'Memoria de los derechos'

    });

  };



  /* ======================================================
     RENDER
  ====================================================== */

  return (

    <div
      className="
        w-full

        font-body
        text-ada-text
      "
    >


      {/* ==================================================
          ENCABEZADO
      ================================================== */}

      <div
        className="
          flex
          flex-col

          lg:flex-row
          lg:items-end
          lg:justify-between

          gap-5

          mb-6
        "
      >

        <div>

          <p
            className="
              text-sm
              text-ada-text-secondary

              font-medium
            "
          >
            Encuentra cada derecho y relaciónalo con su símbolo.
          </p>


          <h2
            className="
              mt-1

              text-2xl
              md:text-3xl

              font-display
              font-black
            "
          >
            Memoria de los derechos
          </h2>

        </div>



        {/* CONTADORES */}

        <div
          className="
            flex
            items-center

            gap-3
          "
        >

          <div
            className="
              min-w-[90px]

              px-4
              py-2

              rounded-2xl

              bg-ada-purple-disabled

              text-center
            "
          >

            <p
              className="
                text-[10px]

                uppercase
                tracking-wider

                font-display
                font-bold

                text-ada-purple
              "
            >
              Intentos
            </p>


            <p
              className="
                mt-1

                text-xl

                font-display
                font-black

                text-ada-purple
              "
            >
              {intentos}
            </p>

          </div>



          <div
            className="
              min-w-[90px]

              px-4
              py-2

              rounded-2xl

              bg-[#E8F7EE]

              text-center
            "
          >

            <p
              className="
                text-[10px]

                uppercase
                tracking-wider

                font-display
                font-bold

                text-[#237A45]
              "
            >
              Aciertos
            </p>


            <p
              className="
                mt-1

                text-xl

                font-display
                font-black

                text-[#237A45]
              "
            >
              {aciertos}/{totalParejas}
            </p>

          </div>

        </div>

      </div>



      {/* ==================================================
          PROGRESO
      ================================================== */}

      <section
        className="
          mb-5

          bg-white

          border
          border-ada-bg-secondary

          rounded-2xl

          px-5
          py-4
        "
      >

        <div
          className="
            flex
            justify-between
            items-center

            mb-3
          "
        >

          <p
            className="
              text-sm

              font-display
              font-bold
            "
          >
            Tu progreso
          </p>


          <span
            className="
              font-display
              font-black

              text-ada-purple
            "
          >
            {progreso}%
          </span>

        </div>


        <div
          className="
            h-3

            bg-ada-bg-secondary

            rounded-full

            overflow-hidden
          "
        >

          <div
            className="
              h-full

              bg-ada-purple

              rounded-full

              transition-all
              duration-500
            "

            style={{
              width:
                `${progreso}%`
            }}
          />

        </div>

      </section>



      {/* ==================================================
          TABLERO
      ================================================== */}

      <section
        className="
          bg-white

          border
          border-ada-bg-secondary

          rounded-3xl

          shadow-sm

          p-4
          sm:p-6
          lg:p-8
        "
      >

        <div
          className="
            grid
            grid-cols-3
            md:grid-cols-4

            gap-3
            sm:gap-4

            max-w-4xl

            mx-auto
          "
        >

          {cartas.map(
            (carta) => {

              const visible =
                abiertas.includes(
                  carta.idCarta
                ) ||
                encontradas.includes(
                  carta.pareja
                );


              const encontrada =
                encontradas.includes(
                  carta.pareja
                );


              return (

                <button
                  key={
                    carta.idCarta
                  }

                  type="button"

                  disabled={
                    bloqueado ||
                    encontrada
                  }

                  onClick={() =>
                    voltear(
                      carta
                    )
                  }

                  className={`
                    relative

                    aspect-[1.2/0.88]

                    min-h-[105px]
                    sm:min-h-[125px]

                    overflow-hidden

                    rounded-2xl

                    border-2

                    transition-all
                    duration-300

                    ${
                      visible

                        ? `
                            bg-white

                            border-ada-purple

                            shadow-md
                          `

                        : `
                            border-transparent

                            bg-gradient-to-br
                            from-[#7C4FFF]
                            to-[#5B2DBD]

                            hover:scale-[1.03]
                            hover:shadow-lg

                            active:scale-[0.98]
                          `
                    }

                    ${
                      encontrada

                        ? `
                            ring-2
                            ring-[#237A45]/20
                          `

                        : ''
                    }
                  `}
                >


                  {/* =======================================
                      CARTA DESTAPADA
                  ======================================= */}

                  {visible ? (

                    <div
                      className="
                        absolute
                        inset-0

                        flex
                        items-center
                        justify-center

                        p-3
                      "
                    >

                      {carta.tipoCarta ===
                      'simbolo' ? (

                        /* -------------------------------
                           SÍMBOLO
                        ------------------------------- */

                        <div
                          className="
                            flex
                            flex-col

                            items-center
                            justify-center

                            gap-2
                          "
                        >

                          <div
                            className="
                              w-16
                              h-16

                              rounded-2xl

                              flex
                              items-center
                              justify-center
                            "

                            style={{
                              backgroundColor:
                                carta.fondo,

                              color:
                                carta.color
                            }}
                          >

                            <IconoConcepto
                              tipo={
                                carta.icono
                              }
                            />

                          </div>


                          <span
                            className="
                              text-[10px]

                              uppercase
                              tracking-wider

                              text-ada-text-secondary

                              font-display
                              font-bold
                            "
                          >
                            Símbolo
                          </span>

                        </div>

                      ) : (

                        /* -------------------------------
                           CONCEPTO
                        ------------------------------- */

                        <div
                          className="
                            flex
                            flex-col

                            items-center
                            justify-center

                            text-center
                          "
                        >

                          <span
                            className="
                              text-[10px]

                              uppercase
                              tracking-wider

                              text-ada-text-secondary

                              font-display
                              font-bold

                              mb-2
                            "
                          >
                            Concepto
                          </span>


                          <span
                            className="
                              text-base
                              sm:text-lg

                              font-display
                              font-black

                              text-ada-text
                            "
                          >
                            {carta.nombre}
                          </span>

                        </div>

                      )}



                      {/* CHECK */}

                      {encontrada && (

                        <span
                          className="
                            absolute

                            top-2
                            right-2

                            w-6
                            h-6

                            rounded-full

                            bg-[#E8F7EE]
                            text-[#237A45]

                            flex
                            items-center
                            justify-center

                            text-xs
                            font-black
                          "
                        >
                          ✓
                        </span>

                      )}

                    </div>

                  ) : (

                    /* =====================================
                       DORSO ADA
                    ===================================== */

                    <div
                      className="
                        absolute
                        inset-0

                        flex
                        flex-col

                        items-center
                        justify-center

                        text-white
                      "
                    >

                      {/* CÍRCULOS DECORATIVOS */}

                      <div
                        className="
                          absolute

                          -right-8
                          -top-8

                          w-24
                          h-24

                          rounded-full

                          bg-white/5
                        "
                      />


                      <div
                        className="
                          absolute

                          -left-10
                          -bottom-10

                          w-28
                          h-28

                          rounded-full

                          bg-white/5
                        "
                      />


                      <div
                        className="
                          relative
                          z-10

                          w-12
                          h-12

                          rounded-2xl

                          border
                          border-white/15

                          bg-white/10

                          flex
                          items-center
                          justify-center
                        "
                      >

                        <IconoDorso />

                      </div>


                      <span
                        className="
                          relative
                          z-10

                          mt-2

                          text-base

                          font-display
                          font-black

                          tracking-wide
                        "
                      >
                        ADA
                      </span>

                    </div>

                  )}

                </button>

              );

            }
          )}

        </div>



        {/* =================================================
            MENSAJES
        ================================================= */}

        {mensaje && (

          <div
            className={`
              max-w-xl

              mx-auto

              mt-6

              rounded-xl

              px-5
              py-3

              text-center

              text-sm
              font-display
              font-bold

              ${
                completado

                  ? `
                      bg-[#E8F7EE]
                      text-[#237A45]
                    `

                  : `
                      bg-ada-purple-disabled
                      text-ada-purple
                    `
              }
            `}
          >
            {mensaje}
          </div>

        )}



        {/* =================================================
            BOTONES
        ================================================= */}

        <div
          className="
            mt-6

            flex
            flex-col
            sm:flex-row

            items-center
            justify-center

            gap-3
          "
        >

          <button
            type="button"

            onClick={
              reiniciar
            }

            className="
              w-full
              sm:w-auto

              min-w-[190px]

              px-6
              py-3.5

              rounded-xl

              border
              border-ada-purple

              text-ada-purple

              font-display
              font-bold

              text-sm

              hover:bg-ada-purple-disabled
            "
          >
            ↻ Reiniciar cartas
          </button>



          {completado && (

            <button
              type="button"

              onClick={
                finalizar
              }

              className="
                w-full
                sm:w-auto

                min-w-[220px]

                px-7
                py-3.5

                rounded-xl

                bg-ada-purple

                hover:bg-ada-purple-hover
                active:bg-ada-purple-pressed

                text-white

                font-display
                font-bold

                text-sm

                shadow-sm
              "
            >
              Finalizar actividad
            </button>

          )}

        </div>

      </section>



      {/* ==================================================
          ADI
      ================================================== */}

      <section
        className="
          mt-5

          bg-ada-purple-disabled

          border
          border-ada-purple/10

          rounded-2xl

          p-5
        "
      >

        <div
          className="
            flex
            flex-col
            sm:flex-row

            sm:items-center

            gap-4
          "
        >

          <img
            src={adiGuia}

            alt="Adi"

            className="
              w-20
              h-20

              object-contain

              shrink-0
            "
          />


          <div
            className="
              flex-1
            "
          >

            <h3
              className="
                font-display
                font-black

                text-ada-purple
              "
            >
              ¿Necesitas una pista?
            </h3>


            <p
              className="
                mt-1

                text-sm
                text-ada-text-secondary

                leading-relaxed
              "
            >
              Algunas cartas muestran un concepto y otras muestran su símbolo. Recuerda dónde viste cada una.
            </p>

          </div>


          <button
            type="button"

            onClick={() =>
              setMostrarPista(
                !mostrarPista
              )
            }

            className="
              px-5
              py-3

              rounded-xl

              border
              border-ada-purple

              text-ada-purple

              font-display
              font-bold

              text-sm

              hover:bg-white
            "
          >
            {mostrarPista
              ? 'Ocultar pista'
              : 'Ver pista'}
          </button>

        </div>



        {mostrarPista && (

          <div
            className="
              mt-4

              rounded-xl

              bg-white/80

              px-5
              py-4

              text-sm
              text-ada-text-secondary

              leading-relaxed
            "
          >
            Busca parejas como

            <strong className="text-ada-purple">
              {' '}Educación + libro
            </strong>

            ,

            <strong className="text-ada-purple">
              {' '}Igualdad + balanza
            </strong>

            {' '}o

            <strong className="text-ada-purple">
              {' '}Opinión + diálogo
            </strong>

            . No necesitas encontrarlas en un orden específico.
          </div>

        )}

      </section>

    </div>

  );

}


/* =========================================================
   ICONOS
========================================================= */

function IconoConcepto({
  tipo
}) {

  const clase =
    'w-9 h-9';


  /* ======================================================
     DERECHO
  ====================================================== */

  if (tipo === 'derecho') {

    return (

      <svg
        viewBox="0 0 48 48"

        fill="none"

        className={clase}
      >

        <path
          d="M24 7v31M12 13h24"

          stroke="currentColor"
          strokeWidth="3"

          strokeLinecap="round"
        />

        <path
          d="M12 13L6 26h12L12 13zM36 13l-6 13h12L36 13z"

          fill="currentColor"
          opacity=".25"
        />

        <path
          d="M6 26c1 4 11 4 12 0M30 26c1 4 11 4 12 0"

          stroke="currentColor"
          strokeWidth="2.5"
        />

        <path
          d="M17 39h14"

          stroke="currentColor"
          strokeWidth="3"

          strokeLinecap="round"
        />

      </svg>

    );

  }



  /* ======================================================
     RESPETO
  ====================================================== */

  if (tipo === 'respeto') {

    return (

      <svg
        viewBox="0 0 48 48"

        fill="none"

        className={clase}
      >

        <path
          d="M8 23l9-7 7 7-8 9-8-9z"

          fill="currentColor"

          opacity=".38"
        />

        <path
          d="M40 23l-9-7-7 7 8 9 8-9z"

          fill="currentColor"

          opacity=".72"
        />

        <path
          d="M16 22l5 6c2 2 4 2 6 0l5-6"

          stroke="currentColor"

          strokeWidth="3"

          strokeLinecap="round"
        />

        <path
          d="M19 32l5 5 5-5"

          stroke="currentColor"

          strokeWidth="3"

          strokeLinecap="round"
        />

      </svg>

    );

  }



  /* ======================================================
     EDUCACIÓN
  ====================================================== */

  if (tipo === 'educacion') {

    return (

      <svg
        viewBox="0 0 48 48"

        fill="none"

        className={clase}
      >

        <path
          d="M6 10c7-2 12 0 18 5v25c-6-5-11-7-18-5V10z"

          fill="currentColor"

          opacity=".45"
        />

        <path
          d="M42 10c-7-2-12 0-18 5v25c6-5 11-7 18-5V10z"

          fill="currentColor"

          opacity=".8"
        />

        <path
          d="M24 15v25"

          stroke="currentColor"

          strokeWidth="2.5"
        />

      </svg>

    );

  }



  /* ======================================================
     PROTECCIÓN
  ====================================================== */

  if (tipo === 'proteccion') {

    return (

      <svg
        viewBox="0 0 48 48"

        fill="none"

        className={clase}
      >

        <path
          d="M24 5l15 6v10c0 11-6 18-15 22C15 39 9 32 9 21V11l15-6z"

          fill="currentColor"

          opacity=".35"
        />

        <path
          d="M17 24l5 5 10-11"

          stroke="currentColor"

          strokeWidth="4"

          strokeLinecap="round"

          strokeLinejoin="round"
        />

      </svg>

    );

  }



  /* ======================================================
     OPINIÓN
  ====================================================== */

  if (tipo === 'opinion') {

    return (

      <svg
        viewBox="0 0 48 48"

        fill="none"

        className={clase}
      >

        <path
          d="M7 9h34v24H23l-10 8v-8H7V9z"

          fill="currentColor"

          opacity=".35"
        />

        <circle
          cx="16"
          cy="21"
          r="2.5"

          fill="currentColor"
        />

        <circle
          cx="24"
          cy="21"
          r="2.5"

          fill="currentColor"
        />

        <circle
          cx="32"
          cy="21"
          r="2.5"

          fill="currentColor"
        />

      </svg>

    );

  }



  /* ======================================================
     IGUALDAD
  ====================================================== */

  return (

    <svg
      viewBox="0 0 48 48"

      fill="none"

      className={clase}
    >

      <circle
        cx="15"
        cy="16"
        r="6"

        fill="currentColor"
        opacity=".55"
      />

      <circle
        cx="33"
        cy="16"
        r="6"

        fill="currentColor"
        opacity=".8"
      />

      <path
        d="M5 39v-6c0-7 4-11 10-11s10 4 10 11v6"

        fill="currentColor"

        opacity=".55"
      />

      <path
        d="M23 39v-6c0-7 4-11 10-11s10 4 10 11v6"

        fill="currentColor"

        opacity=".8"
      />

      <path
        d="M18 32h12"

        stroke="white"

        strokeWidth="3"

        strokeLinecap="round"
      />

    </svg>

  );

}


/* =========================================================
   DORSO ADA
========================================================= */

function IconoDorso() {

  return (

    <svg
      viewBox="0 0 48 48"

      fill="none"

      className="
        w-8
        h-8
      "
    >

      <rect
        x="9"
        y="13"

        width="30"
        height="24"

        rx="9"

        stroke="white"

        strokeWidth="3"
      />


      <path
        d="M24 13V8"

        stroke="white"

        strokeWidth="3"

        strokeLinecap="round"
      />


      <circle
        cx="24"
        cy="6"

        r="2.5"

        fill="white"
      />


      <path
        d="M16 23c2-3 5-3 7 0M25 23c2-3 5-3 7 0"

        stroke="white"

        strokeWidth="2.5"

        strokeLinecap="round"
      />


      <path
        d="M20 29c3 3 5 3 8 0"

        stroke="white"

        strokeWidth="2.5"

        strokeLinecap="round"
      />

    </svg>

  );

}