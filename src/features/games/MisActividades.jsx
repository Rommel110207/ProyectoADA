import React, {
  useMemo,
  useState
} from 'react';

import {
  useNavigate
} from 'react-router-dom';

import {
  normalizarIdJuego
} from './registroJuegos';

import {
  normalizarGrado
} from '../../utils/grados';


export default function MisActividades({
  actividades = [],
  grado: gradoRecibido = null
}) {

  const navigate =
    useNavigate();


  const [error, setError] =
    useState('');


  /* ======================================================
     GRADO ACTUAL
  ====================================================== */

  const grado = useMemo(() => {

    const gradoLocal =
      gradoRecibido ||
      localStorage.getItem(
        'ada_grado'
      ) ||
      '4to';


    return (
      normalizarGrado(
        gradoLocal
      ) || '4to'
    );

  }, [gradoRecibido]);



  /* ======================================================
     TÍTULO REAL DEL MINIJUEGO
  ====================================================== */

  const obtenerTitulo = (
    actividad
  ) => {

    return (
      actividad?.titulo ||
      actividad?.tituloMinijuego ||
      actividad?.nombre ||
      actividad?.nombreMinijuego ||
      'Actividad'
    );

  };



  /* ======================================================
     NOMBRE DE LA UNIDAD
  ====================================================== */

  const obtenerUnidad = (
    actividad
  ) => {

    return (
      actividad?.tituloUnidad ||
      actividad?.unidad ||
      actividad?.nombreUnidad ||
      actividad?.unidadTitulo ||
      'Unidad'
    );

  };



  /* ======================================================
     ¿ESTÁ COMPLETADA?
  ====================================================== */

  const estaCompletada = (
    actividad
  ) => {

    return Boolean(
      actividad?.completada === true ||
      actividad?.estado === 'COMPLETADA' ||
      actividad?.estado === 'completada' ||
      actividad?.fechacompletado ||
      actividad?.fechaCompletado
    );

  };



  /* ======================================================
     OBTENER RUTA DEL JUEGO
  ====================================================== */

  const obtenerRutaJuego = (
    actividad
  ) => {

    let rutaOriginal =
      actividad?.rutajuego ||
      actividad?.rutaJuego ||
      actividad?.ruta ||
      actividad?.slug ||
      '';


    /*
      Si la base de datos guardó algo como:

      /juegos/4to/memoria-leyes

      nos quedamos con:

      memoria-leyes
    */

    if (
      rutaOriginal &&
      String(
        rutaOriginal
      ).includes('/')
    ) {

      const partes =
        String(
          rutaOriginal
        )
          .split('/')
          .filter(Boolean);


      rutaOriginal =
        partes[
          partes.length - 1
        ] || '';

    }


    /*
      Si no existe rutajuego,
      usamos el título como último respaldo.
    */

    if (!rutaOriginal) {

      rutaOriginal =
        obtenerTitulo(
          actividad
        );

    }


    return normalizarIdJuego(
      rutaOriginal
    );

  };



  /* ======================================================
     ABRIR / VOLVER A JUGAR
  ====================================================== */

  const handleJugar = (
    actividad
  ) => {

    setError('');


    const juegoId =
      obtenerRutaJuego(
        actividad
      );


    if (!juegoId) {

      console.error(
        'ADA: no existe una ruta válida para esta actividad:',
        actividad
      );


      setError(
        'No se pudo abrir esta actividad.'
      );

      return;

    }


    /*
      MUY IMPORTANTE:

      Ya no se navega a:
      /inicio

      Ahora va directamente a:

      /juegos/4to/memoria-leyes

      /juegos/4to/colorear-igualdad

      etc.
    */

    navigate(
      `/juegos/${grado}/${juegoId}`,
      {

        state: {

          idMinijuego:
            actividad?.idminijuego ??
            actividad?.idMinijuego ??
            null,


          tituloMinijuego:
            obtenerTitulo(
              actividad
            ),


          tipomecanica:
            actividad?.tipomecanica ??
            actividad?.tipoMecanica ??
            '',


          rutajuego:
            actividad?.rutajuego ??
            actividad?.rutaJuego ??
            juegoId,


          idUnidad:
            actividad?.idunidad ??
            actividad?.idUnidad ??
            null,


          tituloUnidad:
            obtenerUnidad(
              actividad
            ),


          idGrado:
            localStorage.getItem(
              'ada_idgrado'
            ),


          grado,

        },

      }
    );

  };



  /* ======================================================
     FORMATEAR MECÁNICA
  ====================================================== */

  const formatearMecanica = (
    mecanica = ''
  ) => {

    const nombres = {

      trivia:
        'Preguntas y respuestas',

      verdadero_falso:
        'Verdadero o falso',

      sopa_letras:
        'Sopa de letras',

      palabra_oculta:
        'Palabra oculta',

      completar_frase:
        'Completar frase',

      emparejar:
        'Emparejar conceptos',

      ordenar:
        'Ordenar historia',

      clasificar:
        'Clasificar conceptos',

      adivina_quien:
        'Adivina quién',

      memoria:
        'Juego de memoria',

    };


    if (
      nombres[mecanica]
    ) {

      return nombres[mecanica];

    }


    return String(
      mecanica
    )
      .replace(
        /_/g,
        ' '
      )
      .replace(
        /\b\w/g,
        (letra) =>
          letra.toUpperCase()
      );

  };



  /* ======================================================
     SIN ACTIVIDADES
  ====================================================== */

  if (
    !Array.isArray(
      actividades
    ) ||
    actividades.length === 0
  ) {

    return (

      <div
        className="
          bg-white

          border
          border-ada-bg-secondary

          rounded-3xl

          p-10

          text-center
        "
      >

        <h3
          className="
            text-xl

            font-display
            font-black

            text-ada-text
          "
        >
          No hay actividades disponibles
        </h3>


        <p
          className="
            mt-2

            text-sm

            text-ada-text-secondary
          "
        >
          Todavía no hay actividades registradas para este grado.
        </p>

      </div>

    );

  }



  /* ======================================================
     RENDER
  ====================================================== */

  return (

    <div
      className="
        w-full
      "
    >


      {/* ==================================================
          TÍTULO
      ================================================== */}

      <div
        className="
          mb-8
        "
      >

        <h1
          className="
            text-3xl
            md:text-4xl

            font-display
            font-black

            text-ada-text
          "
        >
          Mis actividades
        </h1>


        <p
          className="
            mt-2

            text-ada-text-secondary

            font-medium
          "
        >
          Revisa las actividades disponibles en tus unidades.
        </p>

      </div>



      {/* ==================================================
          ERROR
      ================================================== */}

      {error && (

        <div
          className="
            mb-5

            bg-ada-error-bg

            border
            border-ada-error/20

            text-ada-error-text

            px-5
            py-4

            rounded-xl

            text-sm
            font-display
            font-bold
          "
        >
          {error}
        </div>

      )}



      {/* ==================================================
          ACTIVIDADES
      ================================================== */}

      <div
        className="
          space-y-5
        "
      >

        {actividades.map(
          (
            actividad,
            index
          ) => {

            const completada =
              estaCompletada(
                actividad
              );


            const titulo =
              obtenerTitulo(
                actividad
              );


            const unidad =
              obtenerUnidad(
                actividad
              );


            const mecanica =
              formatearMecanica(

                actividad
                  ?.tipomecanica ||

                actividad
                  ?.tipoMecanica ||

                ''

              );


            return (

              <article
                key={
                  actividad
                    ?.idminijuego ||

                  actividad
                    ?.idMinijuego ||

                  `${titulo}-${index}`
                }

                className="
                  bg-white

                  border
                  border-ada-bg-secondary

                  rounded-2xl

                  px-6
                  py-6

                  shadow-sm

                  flex
                  flex-col

                  md:flex-row
                  md:items-center
                  md:justify-between

                  gap-6

                  transition-all

                  hover:shadow-md
                  hover:border-ada-purple/20
                "
              >


                {/* ========================================
                    DATOS
                ======================================== */}

                <div
                  className="
                    min-w-0
                  "
                >

                  <p
                    className="
                      text-xs

                      font-display
                      font-bold

                      text-ada-purple
                    "
                  >
                    {unidad}
                  </p>



                  <h2
                    className="
                      mt-2

                      text-xl

                      font-display
                      font-black

                      text-ada-text
                    "
                  >
                    {titulo}
                  </h2>



                  {mecanica && (

                    <p
                      className="
                        mt-1

                        text-xs

                        text-ada-text-secondary
                      "
                    >
                      {mecanica}
                    </p>

                  )}



                  {/* ESTADO */}

                  <div
                    className="
                      mt-4

                      flex
                      flex-wrap
                      items-center

                      gap-3
                    "
                  >

                    {completada ? (

                      <span
                        className="
                          inline-flex

                          px-3
                          py-1

                          rounded-full

                          bg-[#E8F7EE]
                          text-[#237A45]

                          text-xs

                          font-display
                          font-bold
                        "
                      >
                        Completada
                      </span>

                    ) : (

                      <span
                        className="
                          inline-flex

                          px-3
                          py-1

                          rounded-full

                          bg-ada-purple-disabled
                          text-ada-purple

                          text-xs

                          font-display
                          font-bold
                        "
                      >
                        Disponible
                      </span>

                    )}



                    {/* MEJOR PUNTAJE */}

                    {Number(
                      actividad
                        ?.mejorpuntaje
                    ) > 0 && (

                      <span
                        className="
                          text-xs

                          text-ada-text-secondary
                        "
                      >
                        Mejor puntaje:{' '}

                        <strong
                          className="
                            text-ada-text
                          "
                        >
                          {
                            actividad
                              .mejorpuntaje
                          }
                        </strong>

                      </span>

                    )}



                    {/* INTENTOS */}

                    {Number(
                      actividad
                        ?.cantidadintentos
                    ) > 0 && (

                      <span
                        className="
                          text-xs

                          text-ada-text-secondary
                        "
                      >

                        {
                          actividad
                            .cantidadintentos
                        }{' '}

                        {
                          Number(
                            actividad
                              .cantidadintentos
                          ) === 1

                            ? 'intento'
                            : 'intentos'
                        }

                      </span>

                    )}

                  </div>

                </div>



                {/* ========================================
                    BOTÓN
                ======================================== */}

                <div
                  className="
                    shrink-0
                  "
                >

                  <button
                    type="button"

                    onClick={() =>
                      handleJugar(
                        actividad
                      )
                    }

                    className="
                      w-full
                      md:w-auto

                      min-w-[165px]

                      bg-ada-purple

                      hover:bg-ada-purple-hover
                      active:bg-ada-purple-pressed

                      text-white

                      font-display
                      font-bold

                      px-6
                      py-3.5

                      rounded-xl

                      shadow-sm

                      transition-all

                      active:scale-[0.98]
                    "
                  >
                    {completada
                      ? 'Volver a jugar'
                      : 'Jugar'}
                  </button>

                </div>

              </article>

            );

          }
        )}

      </div>

    </div>

  );

}