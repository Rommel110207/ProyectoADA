import React, {
  useEffect,
  useMemo,
  useState
} from 'react';

import {
  useLocation,
  useNavigate
} from 'react-router-dom';

import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import adiCelebrando from '../assets/adi_celebrando.svg';

import {
  persistirResultadoLocal
} from '../utils/progresoLocal';

import {
  obtenerPerfilUsuario
} from '../features/auth/authService';

import {
  supabase
} from '../lib/supabaseClient';

import {
  normalizarGrado
} from '../utils/grados';


export default function ResultadoActividad() {

  const location = useLocation();
  const navigate = useNavigate();


  /* ======================================================
     INFORMACIÓN RECIBIDA DEL MINIJUEGO
  ====================================================== */

  const resultadoRecibido = useMemo(
    () => location.state?.resultado || {},
    [location.state?.resultado]
  );


  const puntuacion = Number(

    resultadoRecibido.puntuacion ??

    resultadoRecibido.puntaje ??

    location.state?.puntuacion ??

    location.state?.puntaje ??

    location.state?.score ??

    0

  );


  const puntosGanados = Number(

    resultadoRecibido.puntos ??

    location.state?.puntos ??

    0

  );


  const tituloActividad =

    resultadoRecibido.titulo ||

    location.state?.tituloMinijuego ||

    location.state?.titulo ||

    'Actividad';


  const explicacion =

    resultadoRecibido.explicacion ||

    resultadoRecibido.retroalimentacion ||

    location.state?.explicacion ||

    location.state?.retroalimentacion ||

    'Reflexiona sobre lo aprendido y recuerda que puedes aplicar estas ideas en situaciones de tu vida cotidiana.';


  const insigniaNombre =

    resultadoRecibido.insignia ||

    location.state?.insignia ||

    null;


  const grado =

    normalizarGrado(

      location.state?.grado ||

      localStorage.getItem(
        'ada_grado'
      )

    ) || '4to';


  const idUnidad =

    location.state?.idUnidad ??

    location.state?.idunidad ??

    resultadoRecibido.idUnidad ??

    resultadoRecibido.idunidad ??

    null;


  const tituloUnidad =

    location.state?.tituloUnidad ||

    resultadoRecibido.tituloUnidad ||

    '';


  const idMinijuego =

    location.state?.idMinijuego ??

    location.state?.idminijuego ??

    resultadoRecibido.idMinijuego ??

    resultadoRecibido.idminijuego ??

    null;


  const rutajuego =

    location.state?.rutajuego ||

    resultadoRecibido.rutajuego ||

    null;


  const tipomecanica =

    location.state?.tipomecanica ||

    resultadoRecibido.tipomecanica ||

    null;



  /* ======================================================
     ESTADOS
  ====================================================== */

  const [
    usuarioAuth,
    setUsuarioAuth
  ] =
    useState(null);


  const [
    perfil,
    setPerfil
  ] =
    useState(null);


  const [
    cargando,
    setCargando
  ] =
    useState(true);


  const [
    menuAbierto,
    setMenuAbierto
  ] =
    useState(false);


  const [
    mostrarExplicacion,
    setMostrarExplicacion
  ] =
    useState(false);



  /* ======================================================
     USUARIO AUTENTICADO
  ====================================================== */

  useEffect(() => {

    const cargarUsuario = async () => {

      try {

        const {
          data: { user },
          error
        } =
          await supabase.auth.getUser();


        if (error) {
          throw error;
        }


        if (!user) {

          navigate(
            '/seleccionAcceso',
            {
              replace: true
            }
          );

          return;

        }


        setUsuarioAuth(user);


        try {

          const {
            data: perfilData,
            error: perfilError
          } =
            await obtenerPerfilUsuario(
              user.id
            );


          if (!perfilError) {

            setPerfil(
              perfilData
            );

          }

        } catch (errorPerfil) {

          console.error(
            'No se pudo cargar el perfil:',
            errorPerfil
          );

        }


      } catch (error) {

        console.error(
          'Error cargando usuario:',
          error
        );


      } finally {

        setCargando(false);

      }

    };


    cargarUsuario();

  }, [navigate]);



  /* ======================================================
     COMPATIBILIDAD CON TU PROGRESO LOCAL ACTUAL

     Se guarda UNA SOLA VEZ por entrada a esta pantalla.
     Esto evita duplicar puntos en React StrictMode.
  ====================================================== */

  useEffect(() => {

    if (
      !location.state?.resultado
    ) {
      return;
    }


    const claveProcesada =
      `ada_resultado_procesado_${location.key}`;


    const yaProcesado =
      sessionStorage.getItem(
        claveProcesada
      );


    if (yaProcesado) {
      return;
    }


    /*
      Marcamos primero como procesado para evitar
      dobles ejecuciones del useEffect.
    */

    sessionStorage.setItem(
      claveProcesada,
      '1'
    );


    /* 1. Helper que ya tenías */

    persistirResultadoLocal(
      resultadoRecibido
    );


    /* 2. Puntos */

    if (puntosGanados > 0) {

      const puntosActuales =
        parseInt(
          localStorage.getItem(
            'ada_puntos'
          ) || '0',
          10
        );


      localStorage.setItem(
        'ada_puntos',
        String(
          puntosActuales +
          puntosGanados
        )
      );

    }


    /* 3. Actividad completada */

    const completadasActuales =
      parseInt(
        localStorage.getItem(
          'ada_completadas'
        ) || '0',
        10
      );


    localStorage.setItem(
      'ada_completadas',
      String(
        completadasActuales + 1
      )
    );


    /* 4. Insignia dinámica */

    if (insigniaNombre) {

      let insignias = [];


      try {

        const guardadas =
          JSON.parse(
            localStorage.getItem(
              'ada_insignias'
            ) || '[]'
          );


        if (
          Array.isArray(
            guardadas
          )
        ) {

          insignias =
            guardadas;

        }

      } catch {

        insignias = [];

      }


      if (
        !insignias.includes(
          insigniaNombre
        )
      ) {

        insignias.push(
          insigniaNombre
        );


        localStorage.setItem(
          'ada_insignias',
          JSON.stringify(
            insignias
          )
        );

      }

    }

  }, [
    location.key,
    location.state,
    resultadoRecibido,
    puntosGanados,
    insigniaNombre
  ]);



  /* ======================================================
     INFORMACIÓN DEL USUARIO
  ====================================================== */

  const nombreUsuario =

    perfil?.nombrecompleto ||

    perfil?.nombreCompleto ||

    perfil?.nombreusuario ||

    perfil?.nombreUsuario ||

    perfil?.nombres ||

    perfil?.nombre ||

    usuarioAuth
      ?.user_metadata
      ?.nombre ||

    usuarioAuth
      ?.user_metadata
      ?.full_name ||

    usuarioAuth
      ?.email
      ?.split('@')[0] ||

    localStorage.getItem(
      'ada_nombre'
    ) ||

    localStorage.getItem(
      'nombre'
    ) ||

    'Estudiante';


  const primerNombre =
    String(
      nombreUsuario
    )
      .trim()
      .split(/\s+/)[0];


  const fotoPerfil =
    perfil?.fotoperfil ||
    '';



  /* ======================================================
     INICIALES
  ====================================================== */

  const obtenerIniciales = (
    nombre
  ) => {

    if (!nombre) {
      return 'E';
    }


    const partes =
      String(nombre)
        .trim()
        .split(/\s+/)
        .filter(Boolean);


    if (
      partes.length === 0
    ) {
      return 'E';
    }


    if (
      partes.length === 1
    ) {

      return partes[0]
        .charAt(0)
        .toUpperCase();

    }


    return (
      partes[0].charAt(0) +
      partes[1].charAt(0)
    ).toUpperCase();

  };



  /* ======================================================
     MENSAJE SEGÚN PUNTAJE
  ====================================================== */

  const obtenerEstadoResultado = () => {

    if (
      puntuacion >= 80
    ) {

      return {

        etiqueta:
          'ACTIVIDAD COMPLETADA',

        titulo:
          `¡Muy bien, ${primerNombre}!`,

        mensaje:
          'Demostraste una excelente comprensión de lo aprendido.',

        fondoEtiqueta:
          'bg-[#E6F7F5]',

        textoEtiqueta:
          'text-[#087A75]'

      };

    }


    if (
      puntuacion >= 60
    ) {

      return {

        etiqueta:
          'BUEN TRABAJO',

        titulo:
          `¡Buen trabajo, ${primerNombre}!`,

        mensaje:
          'Vas por buen camino. Revisa lo aprendido y continúa practicando.',

        fondoEtiqueta:
          'bg-[#FFF4D6]',

        textoEtiqueta:
          'text-[#8A5A00]'

      };

    }


    return {

      etiqueta:
        'SIGUE APRENDIENDO',

      titulo:
        `¡Sigue intentándolo, ${primerNombre}!`,

      mensaje:
        'Cada intento te ayuda a comprender mejor el tema. Puedes volver a practicar.',

      fondoEtiqueta:
        'bg-[#FDECEC]',

      textoEtiqueta:
        'text-[#9F1F2D]'

    };

  };


  const estadoResultado =
    obtenerEstadoResultado();



  /* ======================================================
     NAVBAR
  ====================================================== */

  const irAInicio = () => {

    setMenuAbierto(false);

    navigate(
      '/inicio'
    );

  };


  const irAAprendizaje = () => {

    setMenuAbierto(false);

    navigate(
      `/ruta-aprendizaje/${grado}`
    );

  };


  const irALogros = () => {

    setMenuAbierto(false);

    navigate(
      '/logros'
    );

  };


  const irAPerfil = () => {

    setMenuAbierto(false);

    navigate(
      '/perfil'
    );

  };



  /* ======================================================
     CONTINUAR RUTA

     Vuelve a la misma unidad.
  ====================================================== */

  const continuarRuta = () => {

    if (idUnidad) {

      navigate(
        `/contenido/${grado}/${idUnidad}`,
        {
          state: {

            grado,

            idUnidad,

            tituloUnidad

          }
        }
      );

      return;

    }


    navigate(
      `/ruta-aprendizaje/${grado}`
    );

  };



  /* ======================================================
     VOLVER AL MINIJUEGO
  ====================================================== */

  const volverAIntentar = () => {

    if (rutajuego) {

      const juegoId =
        String(rutajuego)
          .replace(/^\/+/, '');


      navigate(
        `/juegos/${grado}/${juegoId}`,
        {
          state: {

            idMinijuego,

            tituloMinijuego:
              tituloActividad,

            tipomecanica,

            rutajuego,

            idGrado:
              localStorage.getItem(
                'ada_idgrado'
              ),

            grado,

            idUnidad,

            tituloUnidad

          }
        }
      );

      return;

    }


    navigate(-1);

  };



  /* ======================================================
     LOADING
  ====================================================== */

  if (cargando) {

    return (

      <div
        className="
          min-h-screen
          bg-ada-bg
          flex
          items-center
          justify-center
        "
      >

        <div
          className="
            w-10
            h-10
            border-4
            border-ada-purple
            border-t-transparent
            rounded-full
            animate-spin
          "
        />

      </div>

    );

  }



  /* ======================================================
     RENDER
  ====================================================== */

  return (

    <div
      className="
        min-h-screen
        bg-gradient-to-br
        from-[#7C4FFF]
        to-[#5B2DBD]
        font-body
        flex
        flex-col
      "
    >


      {/* ==================================================
          NAVIGATION BAR
      ================================================== */}

      <header
        className="
          sticky
          top-0
          z-50
          bg-white
          border-b
          border-ada-bg-secondary
          shadow-sm
        "
      >

        <div
          className="
            max-w-7xl
            mx-auto
            px-6
            md:px-10
            h-20
            flex
            items-center
            justify-between
          "
        >


          {/* LOGO */}

          <button
            type="button"
            onClick={irAInicio}
            className="shrink-0"
          >

            <img
              src={logoHorizontal}
              alt="ADA Logo"
              className="
                h-9
                md:h-10
                w-auto
                object-contain
              "
            />

          </button>



          {/* NAV DESKTOP */}

          <nav
            className="
              hidden
              md:flex
              items-center
              gap-3
              ml-12
              mr-auto
            "
          >

            <button
              type="button"
              onClick={irAInicio}
              className="
                px-5
                py-2.5
                rounded-full
                text-sm
                font-display
                font-bold
                text-ada-text-secondary
                hover:bg-ada-purple-disabled
                hover:text-ada-purple
                transition-all
              "
            >
              Inicio
            </button>


            <button
              type="button"
              onClick={irAAprendizaje}
              className="
                px-6
                py-2.5
                rounded-full
                bg-ada-purple-disabled
                text-ada-purple
                text-sm
                font-display
                font-bold
              "
            >
              Mi aprendizaje
            </button>


            <button
              type="button"
              onClick={irALogros}
              className="
                px-5
                py-2.5
                rounded-full
                text-sm
                font-display
                font-bold
                text-ada-text-secondary
                hover:bg-ada-purple-disabled
                hover:text-ada-purple
                transition-all
              "
            >
              Mis logros
            </button>

          </nav>



          {/* PERFIL */}

          <button
            type="button"
            onClick={irAPerfil}
            className="
              hidden
              md:flex
              items-center
              gap-3
              group
            "
          >

            <div
              className="
                w-10
                h-10
                rounded-full
                overflow-hidden
                bg-ada-purple-disabled
                text-ada-purple
                flex
                items-center
                justify-center
                font-display
                font-bold
              "
            >

              {
                fotoPerfil
                  ? (

                    <img
                      src={fotoPerfil}
                      alt={nombreUsuario}
                      className="
                        w-full
                        h-full
                        object-cover
                      "
                    />

                  )
                  : (

                    obtenerIniciales(
                      nombreUsuario
                    )

                  )
              }

            </div>


            <span
              className="
                text-sm
                font-display
                font-bold
                text-ada-text
                group-hover:text-ada-purple
              "
            >
              {primerNombre}
            </span>

          </button>



          {/* HAMBURGUESA */}

          <button
            type="button"

            onClick={() =>
              setMenuAbierto(
                (estado) =>
                  !estado
              )
            }

            className="
              md:hidden
              w-11
              h-11
              rounded-xl
              flex
              items-center
              justify-center
              hover:bg-ada-purple-disabled
              text-ada-text
            "
          >

            {
              menuAbierto
                ? (

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="w-6 h-6"
                    stroke="currentColor"
                  >

                    <path
                      d="M6 6L18 18M18 6L6 18"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />

                  </svg>

                )
                : (

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="w-6 h-6"
                    stroke="currentColor"
                  >

                    <path
                      d="M4 7H20M4 12H20M4 17H20"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />

                  </svg>

                )
            }

          </button>

        </div>



        {/* NAV MOBILE */}

        {
          menuAbierto && (

            <div
              className="
                md:hidden
                bg-white
                border-t
                border-ada-bg-secondary
                px-6
                py-5
              "
            >

              <nav
                className="
                  flex
                  flex-col
                  gap-2
                "
              >

                <button
                  type="button"
                  onClick={irAInicio}
                  className="
                    text-left
                    px-4
                    py-3
                    rounded-xl
                    font-display
                    font-bold
                    text-ada-text-secondary
                  "
                >
                  Inicio
                </button>


                <button
                  type="button"
                  onClick={irAAprendizaje}
                  className="
                    text-left
                    px-4
                    py-3
                    rounded-xl
                    bg-ada-purple-disabled
                    text-ada-purple
                    font-display
                    font-bold
                  "
                >
                  Mi aprendizaje
                </button>


                <button
                  type="button"
                  onClick={irALogros}
                  className="
                    text-left
                    px-4
                    py-3
                    rounded-xl
                    font-display
                    font-bold
                    text-ada-text-secondary
                  "
                >
                  Mis logros
                </button>


                <div
                  className="
                    border-t
                    border-ada-bg-secondary
                    my-2
                  "
                />


                <button
                  type="button"
                  onClick={irAPerfil}
                  className="
                    flex
                    items-center
                    gap-3
                    px-4
                    py-3
                    rounded-xl
                  "
                >

                  <div
                    className="
                      w-10
                      h-10
                      rounded-full
                      overflow-hidden
                      bg-ada-purple
                      text-white
                      flex
                      items-center
                      justify-center
                      font-display
                      font-bold
                    "
                  >

                    {
                      fotoPerfil
                        ? (

                          <img
                            src={fotoPerfil}
                            alt=""
                            className="
                              w-full
                              h-full
                              object-cover
                            "
                          />

                        )
                        : (

                          obtenerIniciales(
                            nombreUsuario
                          )

                        )
                    }

                  </div>


                  <span
                    className="
                      font-display
                      font-bold
                      text-ada-text
                    "
                  >
                    {primerNombre}
                  </span>

                </button>

              </nav>

            </div>

          )
        }

      </header>



      {/* ==================================================
          RESULTADO DE ACTIVIDAD
      ================================================== */}

      <main
        className="
          flex-1
          flex
          flex-col
          items-center
          justify-center
          px-5
          py-12
          md:py-16
        "
      >

        <section
          className="
            w-full
            max-w-5xl
            bg-white
            rounded-[32px]
            shadow-xl
            px-6
            md:px-12
            py-10
            md:py-12
          "
        >


          {/* CABECERA */}

          <div
            className="
              text-center
              max-w-2xl
              mx-auto
              mb-9
            "
          >

            <span
              className={`
                inline-flex
                px-5
                py-2
                rounded-full
                text-xs
                font-display
                font-black
                uppercase
                tracking-wide

                ${estadoResultado.fondoEtiqueta}

                ${estadoResultado.textoEtiqueta}
              `}
            >
              {estadoResultado.etiqueta}
            </span>


            <h1
              className="
                text-3xl
                md:text-4xl
                font-display
                font-black
                text-ada-text
                mt-4
              "
            >
              {estadoResultado.titulo}
            </h1>


            <p
              className="
                text-ada-text-secondary
                mt-2
              "
            >
              {estadoResultado.mensaje}
            </p>


            <p
              className="
                text-sm
                text-ada-purple
                font-display
                font-bold
                mt-3
              "
            >
              {tituloActividad}
            </p>

          </div>



          {/* =================================================
              ADI + PUNTUACIÓN
          ================================================= */}

          <div
            className="
              grid
              grid-cols-1
              md:grid-cols-[300px_minmax(0,1fr)]
              items-center
              gap-8
              max-w-4xl
              mx-auto
            "
          >


            {/* ADI */}

            <div
              className="
                flex
                justify-center
              "
            >

              <img
                src={adiCelebrando}
                alt="Adi celebrando tu avance"
                className="
                  w-48
                  md:w-64
                  h-auto
                  object-contain
                  drop-shadow-md
                "
              />

            </div>



            {/* PUNTUACIÓN */}

            <div>

              <div
                className="
                  bg-ada-purple-disabled
                  rounded-3xl
                  p-7
                  md:p-9
                "
              >

                <p
                  className="
                    text-ada-purple
                    font-display
                    font-bold
                    mb-5
                  "
                >
                  Puntuación de esta actividad
                </p>


                <div
                  className="
                    flex
                    items-end
                    gap-3
                  "
                >

                  <span
                    className="
                      text-5xl
                      md:text-6xl
                      font-display
                      font-black
                      text-ada-text
                    "
                  >
                    {puntuacion}
                  </span>


                  <span
                    className="
                      text-3xl
                      md:text-4xl
                      font-display
                      font-black
                      text-ada-text
                      pb-1
                    "
                  >
                    / 100
                  </span>

                </div>


                <div
                  className="
                    mt-5
                    flex
                    flex-wrap
                    gap-2
                  "
                >

                  {
                    puntosGanados > 0 && (

                      <span
                        className="
                          inline-flex
                          items-center
                          bg-[#FFF4D6]
                          text-[#8A5A00]
                          px-3
                          py-1.5
                          rounded-full
                          text-xs
                          font-display
                          font-bold
                        "
                      >
                        +{puntosGanados} puntos
                      </span>

                    )
                  }


                  {
                    insigniaNombre && (

                      <span
                        className="
                          inline-flex
                          items-center
                          bg-[#E6F7F5]
                          text-[#087A75]
                          px-3
                          py-1.5
                          rounded-full
                          text-xs
                          font-display
                          font-bold
                        "
                      >
                        Insignia: {insigniaNombre}
                      </span>

                    )
                  }

                </div>

              </div>



              {/* BOTONES */}

              <div
                className="
                  grid
                  grid-cols-1
                  sm:grid-cols-2
                  gap-4
                  mt-7
                "
              >

                <button
                  type="button"

                  onClick={() =>
                    setMostrarExplicacion(
                      (estado) =>
                        !estado
                    )
                  }

                  className="
                    border-2
                    border-ada-purple
                    text-ada-purple
                    hover:bg-ada-purple-disabled
                    rounded-xl
                    py-3.5
                    px-5
                    font-display
                    font-bold
                    transition-all
                  "
                >
                  {
                    mostrarExplicacion
                      ? 'Ocultar explicación'
                      : 'Ver explicación'
                  }
                </button>


                <button
                  type="button"
                  onClick={continuarRuta}
                  className="
                    bg-ada-purple
                    hover:bg-ada-purple-hover
                    active:bg-ada-purple-pressed
                    text-white
                    rounded-xl
                    py-3.5
                    px-5
                    font-display
                    font-bold
                    shadow-sm
                    transition-all
                  "
                >
                  Continuar ruta
                </button>

              </div>

            </div>

          </div>



          {/* =================================================
              EXPLICACIÓN
          ================================================= */}

          {
            mostrarExplicacion && (

              <div
                className="
                  max-w-4xl
                  mx-auto
                  mt-9
                  bg-[#E6F7F5]
                  border
                  border-[#18AFA5]/20
                  rounded-2xl
                  p-6
                  md:p-7
                "
              >

                <div
                  className="
                    flex
                    items-start
                    gap-4
                  "
                >

                  {/* ICONO */}

                  <div
                    className="
                      w-11
                      h-11
                      shrink-0
                      rounded-full
                      bg-white
                      text-[#087A75]
                      flex
                      items-center
                      justify-center
                    "
                  >

                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="
                        w-6
                        h-6
                      "
                      stroke="currentColor"
                    >

                      <path
                        d="M9 18h6M10 22h4M8.5 14.5C6.9 13.4 6 11.7 6 9.5a6 6 0 0112 0c0 2.2-.9 3.9-2.5 5-.9.7-1.5 1.5-1.5 2.5h-4c0-1-.6-1.8-1.5-2.5z"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                    </svg>

                  </div>


                  <div>

                    <h2
                      className="
                        text-lg
                        font-display
                        font-black
                        text-[#075F5A]
                      "
                    >
                      ¿Qué aprendimos?
                    </h2>


                    <p
                      className="
                        text-sm
                        md:text-base
                        text-[#075F5A]
                        leading-relaxed
                        mt-2
                        whitespace-pre-line
                      "
                    >
                      {explicacion}
                    </p>

                  </div>

                </div>



                {/* REINTENTAR */}

                {
                  puntuacion < 80 && (

                    <button
                      type="button"
                      onClick={volverAIntentar}
                      className="
                        mt-6
                        bg-white
                        border
                        border-[#18AFA5]
                        text-[#087A75]
                        hover:bg-[#E6F7F5]
                        rounded-xl
                        px-5
                        py-3
                        font-display
                        font-bold
                        text-sm
                        transition-colors
                      "
                    >
                      Intentar nuevamente
                    </button>

                  )
                }

              </div>

            )
          }

        </section>



        {/* FRASE INFERIOR */}

        <p
          className="
            text-white
            font-display
            font-bold
            text-center
            mt-8
          "
        >
          Aprender también significa intentarlo otra vez.
        </p>

      </main>

    </div>

  );

}