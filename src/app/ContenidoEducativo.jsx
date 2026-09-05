import React, {
  useEffect,
  useMemo,
  useState
} from 'react';

import {
  useNavigate,
  useLocation,
  useParams
} from 'react-router-dom';

import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import adiGuia from '../assets/adi_saludando.svg';

import {
  obtenerPerfilUsuario,
  obtenerUsuarioActual,
  verificarAccesoGrado
} from '../features/auth/authService';

import {
  obtenerCompetenciasPorUnidad,
  obtenerContenidoPorCompetencia,
  obtenerMinijuegosPorCompetencia,
  obtenerUnidadPorId
} from '../features/catalog/catalogoService';

import {
  obtenerProgresoEstudiante
} from '../features/progress/progressService';

import {
  normalizarIdJuego
} from '../features/games/registroJuegos';

import {
  normalizarGrado
} from '../utils/grados';



export default function ContenidoEducativo() {

  const navigate = useNavigate();
  const location = useLocation();

  const {
    grado: gradoParam,
    idUnidad: idUnidadParam
  } = useParams();



  /* ======================================================
     GRADO
  ====================================================== */

  const grado =
    normalizarGrado(
      gradoParam ||
      location.state?.grado ||
      localStorage.getItem('ada_grado')
    ) || '4to';


  const etiquetaGrado = {

    '4to': '4.º grado',
    '5to': '5.º grado',
    '6to': '6.º grado'

  }[grado] || grado;



  /* ======================================================
     CORREGIR URL NORMALIZADA
  ====================================================== */

  useEffect(() => {

    if (
      gradoParam &&
      gradoParam !== grado
    ) {

      const ruta =
        idUnidadParam

          ? `/contenido/${grado}/${idUnidadParam}`

          : `/contenido/${grado}`;


      navigate(
        ruta,
        {
          replace: true,
          state: location.state
        }
      );

    }

  }, [
    gradoParam,
    grado,
    idUnidadParam,
    navigate,
    location.state
  ]);



  /* ======================================================
     ID UNIDAD
  ====================================================== */

  const idUnidad =
    idUnidadParam ||
    location.state?.idUnidad;


  const tituloUnidadNavegacion =
    location.state?.tituloUnidad;



  /* ======================================================
     ESTADOS
  ====================================================== */

  const [usuarioAuth, setUsuarioAuth] =
    useState(null);

  const [perfil, setPerfil] =
    useState(null);

  const [unidad, setUnidad] =
    useState(null);

  const [tituloUnidad, setTituloUnidad] =
    useState(
      tituloUnidadNavegacion ||
      'Unidad seleccionada'
    );

  const [competencias, setCompetencias] =
    useState([]);

  const [
    competenciaSeleccionada,
    setCompetenciaSeleccionada
  ] = useState(null);

  /*
    Estructura:

    {
      "1": {
        contenidos: [],
        minijuegos: []
      },

      "2": {
        contenidos: [],
        minijuegos: []
      }
    }
  */

  const [
    datosCompetencias,
    setDatosCompetencias
  ] = useState({});

  const [progreso, setProgreso] =
    useState([]);

  const [cargando, setCargando] =
    useState(true);

  const [error, setError] =
    useState('');

  const [menuAbierto, setMenuAbierto] =
    useState(false);



  /* ======================================================
     CARGAR DATOS
  ====================================================== */

  useEffect(() => {

    if (!idUnidad) {

      setError(
        'No se seleccionó ninguna unidad. Vuelve a Mi aprendizaje.'
      );

      setCargando(false);

      return;

    }


    const cargarDatos = async () => {

      try {

        setCargando(true);
        setError('');


        /* ==============================================
           1. USUARIO AUTENTICADO
        ============================================== */

        const {
          user,
          error: authError
        } =
          await obtenerUsuarioActual();


        if (authError) {
          throw authError;
        }


        setUsuarioAuth(
          user
        );



        /* ==============================================
           2. PERFIL
        ============================================== */

        if (user) {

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

          } catch (perfilErr) {

            console.error(
              'Error cargando perfil:',
              perfilErr
            );

          }

        }



        /* ==============================================
           UN ESTUDIANTE SOLO PUEDE VER SU PROPIO GRADO
           (bloquea entrar por URL a otro grado que no es el suyo)
        ============================================== */

        const accesoGrado = await verificarAccesoGrado(grado);

        if (!accesoGrado.permitido) {
          navigate(`/ruta-aprendizaje/${accesoGrado.gradoCorrecto}`, { replace: true });
          return;
        }



        /* ==============================================
           3. UNIDAD
        ============================================== */

        const unidadData =
          await obtenerUnidadPorId(
            idUnidad
          );


        setUnidad(
          unidadData || null
        );


        setTituloUnidad(

          unidadData?.titulo ||

          tituloUnidadNavegacion ||

          'Unidad seleccionada'

        );



        /* ==============================================
           4. COMPETENCIAS
        ============================================== */

        const comps =
          await obtenerCompetenciasPorUnidad(
            idUnidad
          );


        const competenciasSeguras =
          Array.isArray(comps)
            ? comps
            : [];


        setCompetencias(
          competenciasSeguras
        );



        /* ==============================================
           5. CONTENIDO + MINIJUEGOS DE CADA COMPETENCIA
        ============================================== */

        const resultados =
          await Promise.all(

            competenciasSeguras.map(
              async (
                competencia
              ) => {

                const [
                  conts,
                  juegos
                ] =
                  await Promise.all([

                    obtenerContenidoPorCompetencia(
                      competencia.idcompetencia
                    ),

                    obtenerMinijuegosPorCompetencia(
                      competencia.idcompetencia
                    )

                  ]);


                return {

                  idcompetencia:
                    String(
                      competencia.idcompetencia
                    ),

                  contenidos:
                    Array.isArray(conts)
                      ? conts
                      : [],

                  minijuegos:
                    Array.isArray(juegos)
                      ? juegos
                      : []

                };

              }
            )

          );



        const mapaCompetencias = {};


        resultados.forEach(
          (resultado) => {

            mapaCompetencias[
              resultado.idcompetencia
            ] = {

              contenidos:
                resultado.contenidos,

              minijuegos:
                resultado.minijuegos

            };

          }
        );


        setDatosCompetencias(
          mapaCompetencias
        );



        /* ==============================================
           6. PRIMERA COMPETENCIA
        ============================================== */

        if (
          competenciasSeguras.length >
          0
        ) {

          setCompetenciaSeleccionada(
            competenciasSeguras[0]
          );

        }



        /* ==============================================
           7. PROGRESO REAL

           RLS restringe automáticamente los registros
           al estudiante autenticado.
        ============================================== */

        const progresoUsuario =
          user
            ? await obtenerProgresoEstudiante()
            : [];


        setProgreso(

          Array.isArray(
            progresoUsuario
          )

            ? progresoUsuario

            : []

        );


      } catch (err) {

        console.error(
          'Error cargando contenido educativo:',
          err
        );


        setError(
          err.message ||
          'Error al cargar el contenido educativo.'
        );


      } finally {

        setCargando(false);

      }

    };


    cargarDatos();

  }, [
    idUnidad,
    tituloUnidadNavegacion,
    grado,
    navigate
  ]);



  /* ======================================================
     DATOS DE LA COMPETENCIA SELECCIONADA
  ====================================================== */

  const datosSeleccionados =
    useMemo(() => {

      if (
        !competenciaSeleccionada
      ) {

        return {

          contenidos: [],
          minijuegos: []

        };

      }


      return (

        datosCompetencias[
          String(
            competenciaSeleccionada
              .idcompetencia
          )
        ] ||

        {
          contenidos: [],
          minijuegos: []
        }

      );

    }, [
      competenciaSeleccionada,
      datosCompetencias
    ]);


  const contenidos =
    datosSeleccionados.contenidos;


  const minijuegos =
    datosSeleccionados.minijuegos;



  /* ======================================================
     TODOS LOS MINIJUEGOS DE LA UNIDAD
  ====================================================== */

  const todosMinijuegos =
    useMemo(() => {

      return Object
        .values(
          datosCompetencias
        )
        .flatMap(
          (datos) =>
            datos.minijuegos || []
        );

    }, [
      datosCompetencias
    ]);



  /* ======================================================
     PROGRESO DE LA UNIDAD
  ====================================================== */

  const resumenProgreso =
    useMemo(() => {

      const idsCompletados =
        new Set(

          progreso
            .filter(
              (registro) =>
                Boolean(
                  registro.fechacompletado
                )
            )
            .map(
              (registro) =>
                String(
                  registro.idminijuego
                )
            )

        );


      const completados =
        todosMinijuegos.filter(
          (juego) =>
            idsCompletados.has(
              String(
                juego.idminijuego
              )
            )
        ).length;


      const total =
        todosMinijuegos.length;


      const porcentaje =
        total > 0

          ? Math.round(
              (
                completados /
                total
              ) * 100
            )

          : 0;


      return {

        idsCompletados,

        completados,

        total,

        porcentaje

      };

    }, [
      progreso,
      todosMinijuegos
    ]);



  /* ======================================================
     PROGRESO DE LA COMPETENCIA ACTUAL
  ====================================================== */

  const progresoCompetencia =
    useMemo(() => {

      const completados =
        minijuegos.filter(
          (juego) =>
            resumenProgreso
              .idsCompletados
              .has(
                String(
                  juego.idminijuego
                )
              )
        ).length;


      return {

        completados,

        total:
          minijuegos.length

      };

    }, [
      minijuegos,
      resumenProgreso
    ]);



  /* ======================================================
     USUARIO
  ====================================================== */

  const nombreMostrado =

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

    'Estudiante';



  const primerNombre =
    String(
      nombreMostrado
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
     NAVEGACIÓN A MINIJUEGO

     CONSERVA TU LÓGICA ORIGINAL
  ====================================================== */

  const handleIrAlMinijuego = (
    minijuego
  ) => {

    const juegoId =
      normalizarIdJuego(

        minijuego.rutajuego ||

        minijuego.titulo

      );


    navigate(
      `/juegos/${grado}/${juegoId}`,
      {

        state: {

          idMinijuego:
            minijuego.idminijuego,

          tituloMinijuego:
            minijuego.titulo,

          tipomecanica:
            minijuego.tipomecanica,

          rutajuego:
            minijuego.rutajuego,

          idGrado:
            localStorage.getItem(
              'ada_idgrado'
            ),

          idUnidad,

          tituloUnidad,

          grado

        }

      }
    );

  };



  /* ======================================================
     NAVEGACIÓN GENERAL
  ====================================================== */

  /*
    Si en tu proyecto el Inicio privado usa otra ruta,
    únicamente cambia '/seleccionGrado'.
  */

  const irAInicio = () => {

    setMenuAbierto(false);

    navigate(
      '/seleccionGrado'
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
     CARGANDO
  ====================================================== */

  if (cargando) {

    return (

      <div
        className="
          min-h-screen
          bg-ada-bg
          flex
          flex-col
          items-center
          justify-center
          font-body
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


        <p
          className="
            mt-4
            text-sm
            text-ada-text-secondary
            font-display
            font-bold
          "
        >
          Cargando contenido...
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
        min-h-screen
        bg-ada-bg
        font-body
        text-ada-text
      "
    >


      {/* ==================================================
          NAVBAR PRIVADO
      ================================================== */}

      <header
        className="
          sticky
          top-0
          z-50
          w-full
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



          {/* =================================================
              NAV DESKTOP
          ================================================= */}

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



          {/* =================================================
              PERFIL
          ================================================= */}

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
                      alt={nombreMostrado}
                      className="
                        w-full
                        h-full
                        object-cover
                      "
                    />

                  )

                  : obtenerIniciales(
                      nombreMostrado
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
                transition-colors
              "
            >
              {primerNombre}
            </span>

          </button>



          {/* =================================================
              HAMBURGUESA
          ================================================= */}

          <button
            type="button"

            onClick={() =>
              setMenuAbierto(
                (actual) =>
                  !actual
              )
            }

            aria-label={
              menuAbierto
                ? 'Cerrar menú'
                : 'Abrir menú'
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



        {/* =================================================
            MENÚ MÓVIL
        ================================================= */}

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
                shadow-md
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
                    text-ada-text-secondary
                    font-display
                    font-bold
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
                    text-ada-text-secondary
                    font-display
                    font-bold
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
                    text-left
                    hover:bg-ada-purple-disabled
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

                        : obtenerIniciales(
                            nombreMostrado
                          )
                    }

                  </div>


                  <div>

                    <p
                      className="
                        text-sm
                        font-display
                        font-bold
                        text-ada-text
                      "
                    >
                      {primerNombre}
                    </p>


                    <p
                      className="
                        text-xs
                        text-ada-purple
                      "
                    >
                      Mi perfil
                    </p>

                  </div>

                </button>

              </nav>

            </div>

          )
        }

      </header>



      {/* ==================================================
          CONTENIDO PRINCIPAL
      ================================================== */}

      <main
        className="
          max-w-7xl
          mx-auto
          w-full
          px-5
          md:px-8
          py-8
          md:py-10
        "
      >


        {/* ==================================================
            ERROR
        ================================================== */}

        {
          error && (

            <div
              className="
                bg-[#FDECEC]
                text-[#9F1F2D]
                px-6
                py-4
                rounded-2xl
                font-bold
                border
                border-[#C9363E]/20
                mb-6
              "
            >
              {error}
            </div>

          )
        }



        {
          !error &&
          competencias.length === 0 && (

            <div
              className="
                bg-white
                border
                border-ada-bg-secondary
                rounded-3xl
                p-10
                text-center
                shadow-sm
              "
            >

              <h2
                className="
                  text-xl
                  font-display
                  font-bold
                  text-ada-text
                "
              >
                Esta unidad aún no tiene competencias registradas.
              </h2>


              <button
                type="button"
                onClick={irAAprendizaje}
                className="
                  mt-6
                  text-ada-purple
                  font-display
                  font-bold
                "
              >
                ← Volver a Mi aprendizaje
              </button>

            </div>

          )
        }



        {
          !error &&
          competenciaSeleccionada && (

            <>


              {/* ==================================================
                  BREADCRUMB
              ================================================== */}

              <div
                className="
                  flex
                  flex-col
                  lg:flex-row
                  lg:items-center
                  lg:justify-between
                  gap-4
                  pb-5
                  mb-7
                  border-b
                  border-ada-bg-secondary
                "
              >

                <button
                  type="button"
                  onClick={irAAprendizaje}
                  className="
                    text-sm
                    font-display
                    font-bold
                    text-ada-text-secondary
                    hover:text-ada-purple
                    transition-colors
                    text-left
                  "
                >
                  ← Volver a Mi aprendizaje
                </button>


                <div
                  className="
                    text-xs
                    md:text-sm
                    text-ada-text-secondary
                    flex
                    flex-wrap
                    items-center
                    gap-2
                  "
                >

                  <span
                    className="
                      text-ada-purple
                      font-bold
                    "
                  >
                    {etiquetaGrado}
                  </span>

                  <span>›</span>

                  <span>
                    Unidad {
                      unidad?.orden ||
                      ''
                    }
                  </span>

                  <span>›</span>

                  <span
                    className="
                      text-ada-text
                      font-medium
                    "
                  >
                    {tituloUnidad}
                  </span>

                </div>

              </div>



              {/* ==================================================
                  TÍTULO UNIDAD
              ================================================== */}

              <section
                className="
                  mb-7
                "
              >

                <span
                  className="
                    inline-flex
                    bg-ada-purple-disabled
                    text-ada-purple
                    font-display
                    font-bold
                    text-xs
                    px-4
                    py-2
                    rounded-full
                    uppercase
                    tracking-wide
                  "
                >
                  Unidad {
                    unidad?.orden ||
                    ''
                  }
                </span>


                <h1
                  className="
                    text-3xl
                    md:text-4xl
                    font-display
                    font-black
                    text-ada-text
                    mt-4
                    leading-tight
                  "
                >
                  {tituloUnidad}
                </h1>


                <p
                  className="
                    text-base
                    text-ada-text-secondary
                    leading-relaxed
                    mt-3
                    max-w-4xl
                  "
                >
                  {
                    competenciaSeleccionada
                      .descripcion
                  }
                </p>

              </section>



              {/* ==================================================
                  SELECTOR DE COMPETENCIAS
              ================================================== */}

              {
                competencias.length > 1 && (

                  <section
                    className="
                      bg-white
                      border
                      border-ada-bg-secondary
                      rounded-2xl
                      p-3
                      mb-7
                      shadow-sm
                      overflow-x-auto
                    "
                  >

                    <div
                      className="
                        flex
                        gap-2
                        min-w-max
                      "
                    >

                      {
                        competencias.map(
                          (
                            competencia,
                            index
                          ) => {

                            const seleccionada =

                              String(
                                competencia
                                  .idcompetencia
                              ) ===

                              String(
                                competenciaSeleccionada
                                  ?.idcompetencia
                              );


                            return (

                              <button
                                key={
                                  competencia.idcompetencia
                                }

                                type="button"

                                onClick={() =>
                                  setCompetenciaSeleccionada(
                                    competencia
                                  )
                                }

                                className={`
                                  px-5
                                  py-3
                                  rounded-xl
                                  text-sm
                                  font-display
                                  font-bold
                                  transition-all

                                  ${
                                    seleccionada

                                      ? `
                                          bg-ada-purple
                                          text-white
                                          shadow-sm
                                        `

                                      : `
                                          bg-ada-bg
                                          text-ada-text-secondary
                                          hover:bg-ada-purple-disabled
                                          hover:text-ada-purple
                                        `
                                  }
                                `}
                              >

                                Competencia {
                                  competencia.orden ||
                                  index + 1
                                }

                              </button>

                            );

                          }
                        )
                      }

                    </div>

                  </section>

                )
              }



              {/* ==================================================
                  LAYOUT PRINCIPAL
              ================================================== */}

              <div
                className="
                  grid
                  grid-cols-1
                  xl:grid-cols-[minmax(0,1fr)_350px]
                  gap-7
                  items-start
                "
              >


                {/* =================================================
                    COLUMNA IZQUIERDA
                ================================================= */}

                <div
                  className="
                    space-y-6
                  "
                >


                  {/* =================================================
                      HERO EDUCATIVO
                  ================================================= */}

                  <section
                    className="
                      bg-gradient-to-br
                      from-[#F1EDFF]
                      to-[#ECEAFD]
                      border
                      border-ada-purple/10
                      rounded-3xl
                      overflow-hidden
                      min-h-[340px]
                      grid
                      grid-cols-1
                      md:grid-cols-[minmax(0,1fr)_310px]
                      items-center
                    "
                  >

                    <div
                      className="
                        p-7
                        md:p-10
                      "
                    >

                      <span
                        className="
                          inline-flex
                          bg-white/80
                          text-ada-purple
                          font-display
                          font-bold
                          text-sm
                          px-4
                          py-2
                          rounded-full
                        "
                      >
                        ¡Hola, {
                          primerNombre
                        }!
                      </span>


                      <h2
                        className="
                          text-3xl
                          md:text-4xl
                          font-display
                          font-black
                          text-ada-text
                          leading-tight
                          mt-5
                        "
                      >
                        Aprendamos
                        <br />

                        <span
                          className="
                            text-ada-purple
                          "
                        >
                          juntas y juntos
                        </span>
                      </h2>


                      <p
                        className="
                          text-ada-text-secondary
                          leading-relaxed
                          mt-5
                          max-w-xl
                        "
                      >
                        Lee el contenido, reflexiona sobre las situaciones y luego pon en práctica lo aprendido mediante las actividades de esta competencia.
                      </p>


                      <div
                        className="
                          flex
                          items-center
                          gap-2
                          mt-6
                          text-sm
                          text-ada-purple
                          font-display
                          font-bold
                        "
                      >

                        <span>
                          {
                            progresoCompetencia
                              .completados
                          } de {
                            progresoCompetencia
                              .total
                          }
                        </span>

                        <span>
                          actividades completadas
                        </span>

                      </div>

                    </div>



                    {/* ADI */}

                    <div
                      className="
                        relative
                        min-h-[280px]
                        md:min-h-[340px]
                        flex
                        items-end
                        justify-center
                        overflow-hidden
                      "
                    >

                      <div
                        className="
                          absolute
                          w-64
                          h-64
                          rounded-full
                          bg-white/35
                          bottom-4
                        "
                      />


                      <img
                        src={adiGuia}
                        alt="Adi acompaña la lección"
                        className="
                          relative
                          z-10
                          w-52
                          md:w-64
                          h-auto
                          object-contain
                          mb-4
                          drop-shadow-md
                        "
                      />

                    </div>

                  </section>



                  {/* =================================================
                      CONTENIDOS
                  ================================================= */}

                  <section
                    className="
                      bg-white
                      rounded-3xl
                      border
                      border-ada-bg-secondary
                      shadow-sm
                      p-7
                      md:p-9
                    "
                  >

                    <div
                      className="
                        mb-7
                      "
                    >

                      <p
                        className="
                          text-xs
                          text-ada-purple
                          font-display
                          font-bold
                          uppercase
                          tracking-widest
                          mb-2
                        "
                      >
                        Contenido educativo
                      </p>


                      <h2
                        className="
                          text-2xl
                          md:text-3xl
                          font-display
                          font-black
                          text-ada-text
                        "
                      >
                        Aprende y reflexiona
                      </h2>


                      <div
                        className="
                          w-16
                          h-1
                          bg-ada-purple
                          rounded-full
                          mt-4
                        "
                      />

                    </div>



                    {/* SIN CONTENIDO */}

                    {
                      contenidos.length === 0 && (

                        <div
                          className="
                            bg-ada-bg
                            rounded-2xl
                            p-6
                            text-center
                          "
                        >

                          <p
                            className="
                              text-sm
                              text-ada-text-secondary
                            "
                          >
                            El contenido para esta competencia aún no está disponible.
                          </p>

                        </div>

                      )
                    }



                    {/* CONTENIDOS REALES */}

                    <div
                      className="
                        space-y-8
                      "
                    >

                      {
                        contenidos.map(
                          (
                            contenido,
                            index
                          ) => (

                            <article
                              key={
                                contenido.idcontenido ||
                                index
                              }
                              className={
                                index > 0
                                  ? `
                                      border-t
                                      border-ada-bg-secondary
                                      pt-8
                                    `
                                  : ''
                              }
                            >

                              <h3
                                className="
                                  text-xl
                                  md:text-2xl
                                  font-display
                                  font-black
                                  text-ada-text
                                  mb-4
                                "
                              >
                                {
                                  contenido.titulo ||
                                  `Tema ${index + 1}`
                                }
                              </h3>


                              <p
                                className="
                                  text-base
                                  text-ada-text
                                  leading-8
                                  whitespace-pre-line
                                "
                              >
                                {
                                  contenido.contenido
                                }
                              </p>

                            </article>

                          )
                        )
                      }

                    </div>



                    {/* =================================================
                        IDEAS DE APRENDIZAJE
                    ================================================= */}

                    <div
                      className="
                        grid
                        grid-cols-1
                        sm:grid-cols-2
                        xl:grid-cols-4
                        gap-4
                        mt-10
                      "
                    >

                      <IdeaAprendizaje
                        titulo="Comprendo"
                        descripcion="Identifico las ideas principales del tema."
                        fondo="#FDECEC"
                        color="#C9363E"
                        icono="corazon"
                      />


                      <IdeaAprendizaje
                        titulo="Reflexiono"
                        descripcion="Pienso cómo estas ideas se viven en mi entorno."
                        fondo="#E6F7F5"
                        color="#087A75"
                        icono="personas"
                      />


                      <IdeaAprendizaje
                        titulo="Actúo"
                        descripcion="Pongo en práctica acciones de respeto."
                        fondo="#FFF4D6"
                        color="#8A5A00"
                        icono="escudo"
                      />


                      <IdeaAprendizaje
                        titulo="Comparto"
                        descripcion="Aprendo junto a otras personas."
                        fondo="#ECEAFD"
                        color="#5B2DBD"
                        icono="brote"
                      />

                    </div>

                  </section>

                </div>



                {/* =================================================
                    COLUMNA DERECHA
                ================================================= */}

                <aside
                  className="
                    space-y-5
                    xl:sticky
                    xl:top-28
                  "
                >


                  {/* =================================================
                      ADI + ACTIVIDADES
                  ================================================= */}

                  <section
                    className="
                      bg-[#E6F7F5]
                      border
                      border-[#18AFA5]/20
                      rounded-3xl
                      p-6
                      shadow-sm
                    "
                  >

                    <div
                      className="
                        flex
                        items-center
                        gap-4
                        mb-5
                      "
                    >

                      <div
                        className="
                          w-16
                          h-16
                          shrink-0
                          rounded-full
                          bg-white
                          flex
                          items-center
                          justify-center
                          shadow-sm
                        "
                      >

                        <img
                          src={adiGuia}
                          alt="Adi"
                          className="
                            w-14
                            h-14
                            object-contain
                          "
                        />

                      </div>


                      <div>

                        <h3
                          className="
                            text-xl
                            font-display
                            font-black
                            text-[#075F5A]
                          "
                        >
                          Adi te acompaña
                        </h3>


                        <p
                          className="
                            text-sm
                            text-[#087A75]
                          "
                        >
                          Tu guía de aprendizaje
                        </p>

                      </div>

                    </div>



                    <div
                      className="
                        bg-white/80
                        border
                        border-white
                        rounded-2xl
                        p-5
                        text-sm
                        text-[#075F5A]
                        leading-relaxed
                      "
                    >
                      «Lee con calma, piensa en lo que aprendiste y después elige una actividad para practicar.»
                    </div>



                    <div
                      className="
                        flex
                        items-center
                        justify-between
                        mt-7
                        mb-4
                      "
                    >

                      <h4
                        className="
                          text-sm
                          font-display
                          font-black
                          text-[#075F5A]
                          uppercase
                          tracking-wide
                        "
                      >
                        Ponlo en práctica
                      </h4>


                      {
                        minijuegos.length >
                        0 && (

                          <span
                            className="
                              text-xs
                              font-display
                              font-bold
                              text-[#087A75]
                            "
                          >
                            {
                              progresoCompetencia
                                .completados
                            } / {
                              progresoCompetencia
                                .total
                            }
                          </span>

                        )
                      }

                    </div>



                    {/* SIN MINIJUEGOS */}

                    {
                      minijuegos.length === 0 && (

                        <div
                          className="
                            bg-white/60
                            rounded-xl
                            p-4
                            text-center
                          "
                        >

                          <p
                            className="
                              text-xs
                              text-[#075F5A]
                              font-medium
                            "
                          >
                            Todavía no hay minijuegos para esta competencia.
                          </p>

                        </div>

                      )
                    }



                    {/* MINIJUEGOS */}

                    <div
                      className="
                        space-y-3
                      "
                    >

                      {
                        minijuegos.map(
                          (
                            minijuego,
                            index
                          ) => {

                            const completado =
                              resumenProgreso
                                .idsCompletados
                                .has(
                                  String(
                                    minijuego.idminijuego
                                  )
                                );


                            return (

                              <button
                                key={
                                  minijuego.idminijuego
                                }

                                type="button"

                                onClick={() =>
                                  handleIrAlMinijuego(
                                    minijuego
                                  )
                                }

                                className="
                                  w-full
                                  bg-ada-purple
                                  hover:bg-ada-purple-hover
                                  active:bg-ada-purple-pressed
                                  text-white
                                  rounded-xl
                                  px-4
                                  py-3.5
                                  font-display
                                  font-bold
                                  text-sm
                                  shadow-sm
                                  transition-all
                                  flex
                                  items-center
                                  gap-3
                                  text-left
                                "
                              >

                                <span
                                  className="
                                    w-9
                                    h-9
                                    shrink-0
                                    bg-white/15
                                    rounded-lg
                                    flex
                                    items-center
                                    justify-center
                                  "
                                >

                                  {
                                    completado

                                      ? (

                                        <svg
                                          viewBox="0 0 24 24"
                                          fill="none"
                                          className="
                                            w-5
                                            h-5
                                          "
                                          stroke="currentColor"
                                        >

                                          <path
                                            d="M5 12l4 4L19 6"
                                            strokeWidth="2.4"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                          />

                                        </svg>

                                      )

                                      : (

                                        <span>
                                          {index + 1}
                                        </span>

                                      )
                                  }

                                </span>


                                <span
                                  className="
                                    flex-1
                                  "
                                >
                                  {
                                    minijuego.titulo
                                  }
                                </span>


                                <span>
                                  →
                                </span>

                              </button>

                            );

                          }
                        )
                      }

                    </div>

                  </section>



                  {/* =================================================
                      PROGRESO UNIDAD
                  ================================================= */}

                  <section
                    className="
                      bg-white
                      border
                      border-ada-bg-secondary
                      rounded-3xl
                      p-6
                      shadow-sm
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
                      Tu progreso en esta unidad
                    </h3>


                    <div
                      className="
                        flex
                        items-center
                        gap-5
                        mt-6
                      "
                    >

                      {/* CÍRCULO */}

                      <div
                        className="
                          relative
                          w-24
                          h-24
                          shrink-0
                          rounded-full
                        "
                        style={{
                          background: `conic-gradient(#5B46E0 ${Math.min(100, Math.max(0, resumenProgreso.porcentaje || 0)) * 3.6}deg, #ECEAFD 0deg)`,
                        }}
                      >

                        <div
                          className="
                            absolute
                            inset-[10px]
                            rounded-full
                            bg-white
                            flex
                            items-center
                            justify-center
                          "
                        >

                          <span
                            className="
                              text-xl
                              font-display
                              font-black
                              text-ada-purple
                            "
                          >
                            {
                              resumenProgreso
                                .porcentaje
                            }%
                          </span>

                        </div>

                      </div>



                      <div
                        className="
                          flex-1
                        "
                      >

                        <p
                          className="
                            font-display
                            font-bold
                            text-ada-text
                          "
                        >
                          {
                            resumenProgreso
                              .completados
                          } de {
                            resumenProgreso
                              .total
                          }
                        </p>


                        <p
                          className="
                            text-sm
                            text-ada-text-secondary
                            mt-1
                          "
                        >
                          actividades completadas
                        </p>


                        <button
                          type="button"
                          onClick={irALogros}
                          className="
                            mt-4
                            border
                            border-ada-purple
                            text-ada-purple
                            hover:bg-ada-purple-disabled
                            rounded-xl
                            px-4
                            py-2.5
                            text-sm
                            font-display
                            font-bold
                            transition-colors
                          "
                        >
                          Ver mi progreso →
                        </button>

                      </div>

                    </div>

                  </section>



                  {/* =================================================
                      MOTIVACIÓN
                  ================================================= */}

                  <section
                    className="
                      bg-ada-purple-disabled
                      rounded-3xl
                      p-6
                    "
                  >

                    <div
                      className="
                        flex
                        gap-4
                        items-start
                      "
                    >

                      <div
                        className="
                          w-12
                          h-12
                          shrink-0
                          rounded-full
                          bg-[#FFF4D6]
                          text-[#8A5A00]
                          flex
                          items-center
                          justify-center
                        "
                      >

                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          className="w-6 h-6"
                          stroke="currentColor"
                        >

                          <path
                            d="M12 3l2.4 5 5.6.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.6-.8L12 3z"
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                          />

                        </svg>

                      </div>


                      <div>

                        <h3
                          className="
                            text-lg
                            font-display
                            font-black
                            text-ada-text
                          "
                        >
                          ¡Tú puedes!
                        </h3>


                        <p
                          className="
                            text-sm
                            text-ada-text-secondary
                            leading-relaxed
                            mt-1
                          "
                        >
                          Cada actividad que completas fortalece lo que aprendiste.
                        </p>

                      </div>

                    </div>

                  </section>

                </aside>

              </div>



              {/* ==================================================
                  PIE COMPETENCIA
              ================================================== */}

              <div
                className="
                  mt-10
                  pt-6
                  border-t
                  border-ada-bg-secondary
                  flex
                  justify-center
                "
              >

                <span
                  className="
                    text-xs
                    font-display
                    font-bold
                    text-ada-text-secondary
                    uppercase
                    tracking-widest
                  "
                >
                  Competencia {
                    competenciaSeleccionada
                      .orden ||
                    1
                  }
                </span>

              </div>

            </>

          )
        }

      </main>

    </div>

  );

}



/* =========================================================
   TARJETA DE IDEA DE APRENDIZAJE
========================================================= */

function IdeaAprendizaje({
  titulo,
  descripcion,
  fondo,
  color,
  icono
}) {

  return (

    <article
      style={{
        backgroundColor: fondo
      }}
      className="
        rounded-2xl
        p-5
        min-h-[165px]
      "
    >

      <div
        style={{
          color
        }}
        className="
          w-11
          h-11
          rounded-full
          bg-white/80
          flex
          items-center
          justify-center
          mb-4
        "
      >

        {
          icono === 'corazon' && (

            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-6 h-6"
              stroke="currentColor"
            >

              <path
                d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.6l-1-1a5.5 5.5 0 00-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 000-7.8z"
                strokeWidth="2"
                strokeLinejoin="round"
              />

            </svg>

          )
        }


        {
          icono === 'personas' && (

            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-6 h-6"
              stroke="currentColor"
            >

              <circle
                cx="9"
                cy="8"
                r="3"
                strokeWidth="2"
              />

              <circle
                cx="17"
                cy="9"
                r="2.5"
                strokeWidth="2"
              />

              <path
                d="M3 19c0-3.3 2.7-6 6-6s6 2.7 6 6M14 14c3 0 5 2 5 5"
                strokeWidth="2"
                strokeLinecap="round"
              />

            </svg>

          )
        }


        {
          icono === 'escudo' && (

            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-6 h-6"
              stroke="currentColor"
            >

              <path
                d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3z"
                strokeWidth="2"
                strokeLinejoin="round"
              />

              <path
                d="M9 12l2 2 4-4"
                strokeWidth="2"
                strokeLinecap="round"
              />

            </svg>

          )
        }


        {
          icono === 'brote' && (

            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-6 h-6"
              stroke="currentColor"
            >

              <path
                d="M12 21V11"
                strokeWidth="2"
                strokeLinecap="round"
              />

              <path
                d="M12 13c-5 0-7-3-7-7 4 0 7 2 7 7z"
                strokeWidth="2"
                strokeLinejoin="round"
              />

              <path
                d="M12 10c5 0 7-3 7-7-4 0-7 2-7 7z"
                strokeWidth="2"
                strokeLinejoin="round"
              />

            </svg>

          )
        }

      </div>


      <h4
        className="
          font-display
          font-black
          text-ada-text
        "
      >
        {titulo}
      </h4>


      <p
        className="
          text-sm
          text-ada-text-secondary
          leading-relaxed
          mt-2
        "
      >
        {descripcion}
      </p>

    </article>

  );

}
