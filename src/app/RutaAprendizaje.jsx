import React, { useEffect, useMemo, useState } from 'react';

import {
  useNavigate,
  useParams
} from 'react-router-dom';

import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import adiSaludando from '../assets/adi_saludando.svg';

import {
  obtenerPerfilUsuario,
  obtenerUsuarioActual,
  verificarAccesoGrado
} from '../features/auth/authService';

import {
  obtenerUnidadesPorGrado,
  obtenerMinijuegosPorUnidad
} from '../features/catalog/catalogoService';

import {
  obtenerProgresoEstudiante
} from '../features/progress/progressService';

import {
  normalizarGrado
} from '../utils/grados';

import {
  normalizarIdJuego
} from '../features/games/registroJuegos';


export default function RutaAprendizaje() {

  const navigate = useNavigate();

  const {
    grado: gradoParam
  } = useParams();


  /* ======================================================
     GRADO
  ====================================================== */

  const grado =
    normalizarGrado(gradoParam) ||
    normalizarGrado(
      localStorage.getItem('ada_grado')
    ) ||
    '4to';


  const etiquetaGrado = {
    '4to': '4.º grado',
    '5to': '5.º grado',
    '6to': '6.º grado'
  }[grado] || grado;



  /* ======================================================
     ESTADOS
  ====================================================== */

  const [perfil, setPerfil] =
    useState(null);

  const [usuarioAuth, setUsuarioAuth] =
    useState(null);

  const [unidades, setUnidades] =
    useState([]);

  const [todosMinijuegos, setTodosMinijuegos] =
    useState([]);

  const [progreso, setProgreso] =
    useState([]);

  const [vista, setVista] =
    useState('general');

  const [cargando, setCargando] =
    useState(true);

  const [error, setError] =
    useState('');

  const [menuAbierto, setMenuAbierto] =
    useState(false);

  const [mostrarAyuda, setMostrarAyuda] =
    useState(false);



  /* ======================================================
     CARGAR TODO
  ====================================================== */

  useEffect(() => {

    const cargar = async () => {

      try {

        setCargando(true);
        setError('');


        /* ==============================================
           SESIÓN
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
           PERFIL
        ============================================== */

        if (user) {

          const {
            data: perfilData,
            error: perfilError
          } =
            await obtenerPerfilUsuario(
              user.id
            );


          if (!perfilError) {
            setPerfil(perfilData);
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
           UNIDADES
        ============================================== */

        const listaUnidades =
          await obtenerUnidadesPorGrado(
            grado
          );


        const unidadesSeguras =
          Array.isArray(listaUnidades)
            ? listaUnidades
            : [];



        /* ==============================================
           MINIJUEGOS DE TODAS LAS UNIDADES
        ============================================== */

        const juegosPorUnidad =
          await Promise.all(

            unidadesSeguras.map(
              async (unidad) => {

                const juegos =
                  await obtenerMinijuegosPorUnidad(
                    unidad.idunidad
                  );


                return {
                  unidad,
                  juegos:
                    Array.isArray(juegos)
                      ? juegos
                      : []
                };

              }
            )

          );



        /* ==============================================
           PROGRESO REAL DEL USUARIO

           RLS filtra automáticamente al estudiante.
        ============================================== */

        const progresoUsuario =
          user
            ? await obtenerProgresoEstudiante()
            : [];


        const progresoSeguro =
          Array.isArray(progresoUsuario)
            ? progresoUsuario
            : [];


        setProgreso(
          progresoSeguro
        );



        /* ==============================================
           IDS COMPLETADOS
        ============================================== */

        const idsCompletados =
          new Set(

            progresoSeguro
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



        /* ==============================================
           UNIR MINIJUEGOS CON UNIDAD
        ============================================== */

        const juegosPlanos = [];


        juegosPorUnidad.forEach(
          ({
            unidad,
            juegos
          }) => {

            juegos.forEach(
              (juego) => {

                juegosPlanos.push({

                  ...juego,

                  idunidad:
                    unidad.idunidad,

                  unidadTitulo:
                    unidad.titulo,

                  unidadOrden:
                    unidad.orden,

                  completado:
                    idsCompletados.has(
                      String(
                        juego.idminijuego
                      )
                    )

                });

              }
            );

          }
        );


        setTodosMinijuegos(
          juegosPlanos
        );



        /* ==============================================
           PROGRESO DE CADA UNIDAD
        ============================================== */

        const unidadesConProgreso =
          juegosPorUnidad.map(
            (
              {
                unidad,
                juegos
              },
              index
            ) => {

              const total =
                juegos.length;


              const completados =
                juegos.filter(
                  (juego) =>
                    idsCompletados.has(
                      String(
                        juego.idminijuego
                      )
                    )
                ).length;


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

                ...unidad,

                totalMinijuegos:
                  total,

                completados,

                porcentaje,

                completada:
                  total > 0 &&
                  completados === total,

                bloqueada:
                  false,

                indice:
                  index

              };

            }
          );



        /* ==============================================
           BLOQUEOS
        ============================================== */

        const unidadesFinales =
          unidadesConProgreso.map(
            (
              unidad,
              index
            ) => {

              if (index === 0) {

                return {
                  ...unidad,
                  bloqueada: false
                };

              }


              return {

                ...unidad,

                bloqueada:
                  !unidadesConProgreso[
                    index - 1
                  ].completada

              };

            }
          );


        setUnidades(
          unidadesFinales
        );


      } catch (err) {

        console.error(err);


        setError(
          err.message ||
          'No se pudo cargar tu aprendizaje.'
        );


      } finally {

        setCargando(false);

      }

    };


    cargar();

  }, [
    grado,
    navigate
  ]);



  /* ======================================================
     DATOS DEL USUARIO
  ====================================================== */

  const nombreMostrado =

    perfil?.nombrecompleto ||

    perfil?.nombreCompleto ||

    perfil?.nombreusuario ||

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
    String(nombreMostrado)
      .trim()
      .split(/\s+/)[0];


  const fotoPerfil =
    perfil?.fotoperfil || '';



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


    if (partes.length === 0) {
      return 'E';
    }


    if (partes.length === 1) {

      return partes[0]
        .charAt(0)
        .toUpperCase();

    }


    return (
      partes[0][0] +
      partes[1][0]
    ).toUpperCase();

  };



  /* ======================================================
     PROGRESO GENERAL
  ====================================================== */

  const resumen =
    useMemo(() => {

      const total =
        unidades.reduce(
          (
            acumulado,
            unidad
          ) =>
            acumulado +
            (
              unidad.totalMinijuegos ||
              0
            ),
          0
        );


      const completados =
        unidades.reduce(
          (
            acumulado,
            unidad
          ) =>
            acumulado +
            (
              unidad.completados ||
              0
            ),
          0
        );


      const porcentaje =
        total > 0
          ? Math.round(
              (
                completados /
                total
              ) * 100
            )
          : 0;


      const unidadesCompletadas =
        unidades.filter(
          (unidad) =>
            unidad.completada
        ).length;


      return {

        total,

        completados,

        porcentaje,

        unidadesCompletadas

      };

    }, [unidades]);



  /* ======================================================
     ACTIVIDADES RECIENTES
  ====================================================== */

  const actividadesRecientes =
    useMemo(() => {

      const mapaJuegos =
        new Map(

          todosMinijuegos.map(
            (juego) => [
              String(
                juego.idminijuego
              ),
              juego
            ]
          )

        );


      return progreso
        .filter(
          (registro) =>
            registro.fechacompletado
        )
        .sort(
          (a, b) =>
            new Date(
              b.fechacompletado
            ) -
            new Date(
              a.fechacompletado
            )
        )
        .slice(0, 3)
        .map(
          (registro) => {

            const juego =
              mapaJuegos.get(
                String(
                  registro.idminijuego
                )
              );


            return {

              ...registro,

              juego

            };

          }
        )
        .filter(
          (item) =>
            item.juego
        );

    }, [
      progreso,
      todosMinijuegos
    ]);



  /* ======================================================
     NAVEGACIÓN
  ====================================================== */

  const irAInicio = () => {

    setMenuAbierto(false);

    navigate(
      '/seleccionAcceso'
    );

  };


  const irAMiAprendizaje = () => {

    setMenuAbierto(false);

    setVista('general');

  };


  const irALogros = () => {

    setMenuAbierto(false);

    navigate('/logros');

  };


  const irAPerfil = () => {

    setMenuAbierto(false);

    navigate('/perfil');

  };


  const cambiarGrado = () => {

    navigate(
      '/seleccionGrado'
    );

  };


  const entrarUnidad = (
    unidad
  ) => {

    if (unidad.bloqueada) {
      return;
    }


    navigate(
      `/contenido/${grado}/${unidad.idunidad}`,
      {
        state: {
          tituloUnidad:
            unidad.titulo,

          grado
        }
      }
    );

  };


  const abrirMinijuego = (
    juego
  ) => {

    const juegoId =
      normalizarIdJuego(
        juego.rutajuego ||
        juego.ruta ||
        juego.titulo ||
        String(juego.idminijuego)
      );

    navigate(
      `/juegos/${grado}/${juegoId}`,
      {
        state: {
          idMinijuego:
            juego.idminijuego,

          tipomecanica:
            juego.tipomecanica,

          tituloMinijuego:
            juego.titulo ||
            juego.nombre,

          puntosRecompensa:
            juego.puntosrecompensa,

          idUnidad:
            juego.idunidad,

          grado,

          juego
        }
      }
    );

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
          font-body
        "
      >

        <div
          className="
            flex
            flex-col
            items-center
            gap-3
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
              text-sm
              text-ada-text-secondary
              font-display
              font-bold
            "
          >
            Cargando tu aprendizaje...
          </p>

        </div>

      </div>

    );

  }



  return (

    <div
      className="
        min-h-screen
        bg-ada-bg
        font-body
      "
    >


      {/* ==================================================
          NAVBAR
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
            max-w-[1500px]
            mx-auto
            px-6
            md:px-10
            h-20
            flex
            items-center
            justify-between
          "
        >

          <button
            type="button"
            onClick={irAInicio}
          >

            <img
              src={logoHorizontal}
              alt="ADA"
              className="
                h-9
                md:h-10
                w-auto
              "
            />

          </button>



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
              onClick={irAInicio}
              className="
                px-5
                py-2.5
                rounded-full
                font-display
                font-bold
                text-sm
                text-ada-text-secondary
                hover:bg-ada-purple-disabled
                hover:text-ada-purple
              "
            >
              Inicio
            </button>


            <button
              onClick={irAMiAprendizaje}
              className="
                px-6
                py-2.5
                rounded-full
                bg-ada-purple-disabled
                text-ada-purple
                font-display
                font-bold
                text-sm
              "
            >
              Mi aprendizaje
            </button>


            <button
              onClick={irALogros}
              className="
                px-5
                py-2.5
                rounded-full
                font-display
                font-bold
                text-sm
                text-ada-text-secondary
                hover:bg-ada-purple-disabled
                hover:text-ada-purple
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
                (estado) => !estado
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
            "
          >

            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-6 h-6"
              stroke="currentColor"
            >

              {
                menuAbierto
                  ? (

                    <path
                      d="M6 6L18 18M18 6L6 18"
                      strokeWidth="2.2"
                    />

                  )
                  : (

                    <path
                      d="M4 7H20M4 12H20M4 17H20"
                      strokeWidth="2.2"
                    />

                  )
              }

            </svg>

          </button>

        </div>



        {/* MOBILE */}

        {
          menuAbierto && (

            <div
              className="
                md:hidden
                bg-white
                border-t
                border-ada-bg-secondary
                px-6
                py-4
              "
            >

              <div
                className="
                  flex
                  flex-col
                  gap-2
                "
              >

                <button
                  onClick={irAInicio}
                  className="
                    text-left
                    px-4
                    py-3
                    font-display
                    font-bold
                  "
                >
                  Inicio
                </button>

                <button
                  onClick={irAMiAprendizaje}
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
                  onClick={irALogros}
                  className="
                    text-left
                    px-4
                    py-3
                    font-display
                    font-bold
                  "
                >
                  Mis logros
                </button>

                <button
                  onClick={irAPerfil}
                  className="
                    text-left
                    px-4
                    py-3
                    font-display
                    font-bold
                  "
                >
                  Mi perfil
                </button>

              </div>

            </div>

          )
        }

      </header>



      {/* ==================================================
          LAYOUT
      ================================================== */}

      <div
        className="
          max-w-[1500px]
          mx-auto
          flex
          w-full
        "
      >


        {/* =================================================
            SIDEBAR DESKTOP
        ================================================= */}

        <aside
          className="
            hidden
            lg:block
            w-[230px]
            shrink-0
            px-4
            py-8
          "
        >

          {/* GRADO */}

          <div
            className="
              bg-white
              border
              border-ada-bg-secondary
              rounded-2xl
              p-4
              shadow-sm
              mb-7
            "
          >

            <div
              className="
                flex
                items-center
                gap-3
              "
            >

              <div
                className="
                  w-11
                  h-11
                  rounded-xl
                  bg-ada-purple-disabled
                  text-ada-purple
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
                    d="M4 5.5C6.5 4.5 9.5 4.5 12 6v13c-2.5-1.5-5.5-1.5-8-.5v-13z"
                    strokeWidth="2"
                  />

                  <path
                    d="M20 5.5C17.5 4.5 14.5 4.5 12 6v13c2.5-1.5 5.5-1.5 8-.5v-13z"
                    strokeWidth="2"
                  />
                </svg>

              </div>


              <div>

                <p
                  className="
                    font-display
                    font-black
                    text-ada-text
                  "
                >
                  {etiquetaGrado}
                </p>


                <button
                  onClick={cambiarGrado}
                  className="
                    text-xs
                    text-ada-purple
                    font-bold
                    mt-1
                  "
                >
                  Cambiar grado
                </button>

              </div>

            </div>

          </div>



          <MenuLateral
            vista={vista}
            setVista={setVista}
          />

        </aside>



        {/* =================================================
            CONTENIDO PRINCIPAL
        ================================================= */}

        <main
          className="
            flex-1
            min-w-0
            px-5
            md:px-8
            py-8
          "
        >


          {/* MOBILE TABS */}

          <div
            className="
              lg:hidden
              overflow-x-auto
              flex
              gap-2
              pb-4
              mb-4
            "
          >

            {
              [
                ['general', 'Vista general'],
                ['unidades', 'Unidades'],
                ['actividades', 'Actividades'],
                ['minijuegos', 'Minijuegos'],
                ['recursos', 'Recursos']
              ].map(
                ([clave, texto]) => (

                  <button
                    key={clave}
                    onClick={() =>
                      setVista(clave)
                    }
                    className={`
                      whitespace-nowrap
                      px-4
                      py-2.5
                      rounded-full
                      font-display
                      font-bold
                      text-sm

                      ${
                        vista === clave
                          ? `
                              bg-ada-purple
                              text-white
                            `
                          : `
                              bg-white
                              text-ada-text-secondary
                              border
                              border-ada-bg-secondary
                            `
                      }
                    `}
                  >
                    {texto}
                  </button>

                )
              )
            }

          </div>



          {
            error && (

              <div
                className="
                  bg-[#FDECEC]
                  text-[#9F1F2D]
                  p-4
                  rounded-xl
                  mb-6
                  font-bold
                "
              >
                {error}
              </div>

            )
          }



          {/* =================================================
              VISTA GENERAL
          ================================================= */}

          {
            vista === 'general' && (

              <VistaGeneral
                primerNombre={primerNombre}
                resumen={resumen}
                unidades={unidades}
                entrarUnidad={entrarUnidad}
                actividadesRecientes={
                  actividadesRecientes
                }
                adiSaludando={
                  adiSaludando
                }
                setVista={setVista}
                mostrarAyuda={
                  mostrarAyuda
                }
                setMostrarAyuda={
                  setMostrarAyuda
                }
              />

            )
          }



          {/* =================================================
              UNIDADES
          ================================================= */}

          {
            vista === 'unidades' && (

              <VistaUnidades
                unidades={unidades}
                entrarUnidad={entrarUnidad}
              />

            )
          }



          {/* =================================================
              ACTIVIDADES
          ================================================= */}

          {
            vista === 'actividades' && (

              <VistaActividades
                juegos={todosMinijuegos}
                abrirMinijuego={
                  abrirMinijuego
                }
              />

            )
          }



          {/* =================================================
              MINIJUEGOS
          ================================================= */}

          {
            vista === 'minijuegos' && (

              <VistaMinijuegos
                juegos={todosMinijuegos}
                abrirMinijuego={
                  abrirMinijuego
                }
              />

            )
          }



          {/* =================================================
              RECURSOS
          ================================================= */}

          {
            vista === 'recursos' && (

              <VistaRecursos />

            )
          }

        </main>

      </div>

    </div>

  );

}



/* ========================================================
   MENÚ LATERAL
======================================================== */

function MenuLateral({
  vista,
  setVista
}) {

  const opciones = [

    ['general', 'Vista general'],

    ['unidades', 'Unidades'],

    ['actividades', 'Actividades'],

    ['minijuegos', 'Minijuegos'],

    ['recursos', 'Recursos']

  ];


  return (

    <nav
      className="
        space-y-2
      "
    >

      {
        opciones.map(
          ([clave, texto]) => (

            <button
              key={clave}
              onClick={() =>
                setVista(clave)
              }
              className={`
                w-full
                text-left
                px-4
                py-3
                rounded-xl
                font-display
                font-bold
                text-sm
                transition-all

                ${
                  vista === clave
                    ? `
                        bg-ada-purple-disabled
                        text-ada-purple
                      `
                    : `
                        text-ada-text-secondary
                        hover:bg-white
                        hover:text-ada-purple
                      `
                }
              `}
            >
              {texto}
            </button>

          )
        )
      }

    </nav>

  );

}



/* ========================================================
   VISTA GENERAL
======================================================== */

function VistaGeneral({
  primerNombre,
  resumen,
  unidades,
  entrarUnidad,
  actividadesRecientes,
  adiSaludando,
  setVista,
  mostrarAyuda,
  setMostrarAyuda
}) {

  return (

    <>


      {/* HERO */}

      <section
        className="
          grid
          grid-cols-1
          xl:grid-cols-[minmax(0,1fr)_300px]
          gap-6
          mb-7
        "
      >

        <div>

          <p
            className="
              text-ada-purple
              font-display
              font-bold
              mb-2
            "
          >
            Mi aprendizaje
          </p>


          <h1
            className="
              text-3xl
              md:text-4xl
              font-display
              font-black
              text-ada-text
            "
          >
            Explora tu contenido
          </h1>


          <p
            className="
              text-ada-text-secondary
              mt-2
            "
          >
            Aprende, juega y construye un mundo más justo.
          </p>

        </div>


        <div
          className="
            bg-ada-purple-disabled
            rounded-3xl
            p-5
            flex
            items-center
            gap-4
          "
        >

          <div className="flex-1">

            <p
              className="
                font-display
                font-black
                text-ada-text
              "
            >
              ¡Hola, {primerNombre}!
            </p>


            <p
              className="
                text-sm
                text-ada-text-secondary
                mt-1
              "
            >
              Aquí encontrarás todos los contenidos de tu grado.
            </p>


            <p
              className="
                text-ada-purple
                font-display
                font-bold
                mt-2
              "
            >
              ¡Tú puedes!
            </p>

          </div>


          <img
            src={adiSaludando}
            alt="Adi"
            className="
              w-24
              h-auto
            "
          />

        </div>

      </section>



      {/* PROGRESO */}

      <section
        className="
          bg-white
          rounded-3xl
          border
          border-ada-bg-secondary
          shadow-sm
          p-6
          mb-8
        "
      >

        <div
          className="
            flex
            flex-col
            md:flex-row
            md:items-center
            gap-6
          "
        >

          <div
  className="
    relative
    w-24
    h-24
    shrink-0
    rounded-full
  "
  style={{
    background: `conic-gradient(#5B46E0 ${Math.min(100, Math.max(0, resumen.porcentaje || 0)) * 3.6}deg, #ECEAFD 0deg)`,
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
    <span className="text-xl font-display font-black text-ada-purple">
      {resumen.porcentaje}%
    </span>
  </div>
</div>


          <div className="flex-1">

            <h2
              className="
                text-xl
                font-display
                font-black
                text-ada-text
                mb-4
              "
            >
              Tu progreso en el grado
            </h2>


            <div
              className="
                w-full
                h-3
                rounded-full
                bg-ada-bg-secondary
                overflow-hidden
              "
            >

              <div
                style={{
                  width:
                    `${resumen.porcentaje}%`
                }}
                className="
                  h-full
                  bg-ada-purple
                  rounded-full
                "
              />

            </div>


            <p
              className="
                text-sm
                text-ada-text-secondary
                mt-3
              "
            >
              {
                resumen.unidadesCompletadas
              } de {
                unidades.length
              } unidades completadas
            </p>

          </div>

        </div>

      </section>



      <div
        className="
          grid
          grid-cols-1
          xl:grid-cols-[minmax(0,1fr)_280px]
          gap-7
        "
      >

        <div>


          {/* UNIDADES */}

          <div
            className="
              flex
              items-end
              justify-between
              mb-5
            "
          >

            <div>

              <h2
                className="
                  text-2xl
                  font-display
                  font-black
                  text-ada-text
                "
              >
                Unidades de aprendizaje
              </h2>


              <p
                className="
                  text-sm
                  text-ada-text-secondary
                "
              >
                Explora las unidades de tu grado y avanza a tu ritmo.
              </p>

            </div>


            <button
              onClick={() =>
                setVista('unidades')
              }
              className="
                text-sm
                text-ada-purple
                font-display
                font-bold
              "
            >
              Ver todas →
            </button>

          </div>


          <div
            className="
              grid
              grid-cols-1
              sm:grid-cols-2
              lg:grid-cols-3
              gap-4
            "
          >

            {
              unidades.slice(0, 5).map(
                (
                  unidad,
                  index
                ) => (

                  <TarjetaUnidad
                    key={
                      unidad.idunidad
                    }
                    unidad={unidad}
                    numero={
                      unidad.orden ||
                      index + 1
                    }
                    entrarUnidad={
                      entrarUnidad
                    }
                  />

                )
              )
            }

          </div>



          {/* ACTIVIDADES RECIENTES */}

          <section
            className="
              bg-white
              border
              border-ada-bg-secondary
              rounded-3xl
              p-6
              mt-8
            "
          >

            <h2
              className="
                text-xl
                font-display
                font-black
                text-ada-text
              "
            >
              Actividades recientes
            </h2>


            <p
              className="
                text-sm
                text-ada-text-secondary
                mb-5
              "
            >
              Tus últimas actividades completadas.
            </p>


            {
              actividadesRecientes.length === 0
                ? (

                  <div
                    className="
                      bg-ada-bg
                      rounded-xl
                      p-5
                    "
                  >
                    <p
                      className="
                        text-sm
                        text-ada-text-secondary
                      "
                    >
                      Cuando completes actividades aparecerán aquí.
                    </p>
                  </div>

                )
                : (

                  <div
                    className="
                      grid
                      grid-cols-1
                      md:grid-cols-3
                      gap-4
                    "
                  >

                    {
                      actividadesRecientes.map(
                        (
                          item,
                          index
                        ) => (

                          <div
                            key={
                              `${item.idminijuego}-${index}`
                            }
                            className="
                              border
                              border-ada-bg-secondary
                              rounded-2xl
                              p-4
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
                                item.juego
                                  ?.nombre ||
                                item.juego
                                  ?.titulo ||
                                item.juego
                                  ?.nombreminijuego ||
                                'Actividad'
                              }
                            </p>


                            <p
                              className="
                                text-xs
                                text-ada-text-secondary
                                mt-1
                              "
                            >
                              {
                                item.juego
                                  ?.unidadTitulo
                              }
                            </p>


                            <span
                              className="
                                inline-flex
                                mt-3
                                bg-[#E8F7EE]
                                text-[#176B3A]
                                rounded-full
                                px-3
                                py-1
                                text-xs
                                font-bold
                              "
                            >
                              Completada
                            </span>

                          </div>

                        )
                      )
                    }

                  </div>

                )
            }

          </section>

        </div>



        {/* =================================================
            COLUMNA DERECHA
        ================================================= */}

        <aside
          className="
            space-y-5
          "
        >

          <div
            className="
              bg-white
              border
              border-ada-bg-secondary
              rounded-3xl
              p-6
            "
          >

            <h3
              className="
                font-display
                font-black
                text-ada-text
              "
            >
              Tu compañera de aprendizaje
            </h3>


            <div
              className="
                flex
                items-center
                gap-4
                mt-5
              "
            >

              <img
                src={adiSaludando}
                alt="Adi"
                className="
                  w-20
                  h-auto
                "
              />


              <p
                className="
                  text-sm
                  text-ada-text-secondary
                "
              >
                Adi te acompaña en cada unidad con consejos y motivación.
              </p>

            </div>


            <div
              className="
                mt-5
                bg-ada-purple-disabled
                text-ada-purple
                rounded-2xl
                p-4
                text-sm
                font-display
                font-bold
              "
            >
              Recuerda: aprender también es cuidarte.
            </div>

          </div>



          <div
            className="
              bg-ada-purple-disabled
              rounded-3xl
              p-6
            "
          >

            <h3
              className="
                text-lg
                font-display
                font-black
                text-ada-purple
              "
            >
              Recursos destacados
            </h3>


            <p
              className="
                text-sm
                text-ada-text-secondary
                mt-2
              "
            >
              Materiales y recursos para reforzar tu aprendizaje.
            </p>


            <button
              onClick={() =>
                setVista('recursos')
              }
              className="
                mt-5
                border
                border-ada-purple
                text-ada-purple
                rounded-xl
                px-4
                py-2.5
                font-display
                font-bold
                text-sm
              "
            >
              Explorar recursos →
            </button>

          </div>



          <div
            className="
              bg-[#E6F7F5]
              rounded-3xl
              p-6
            "
          >

            <h3
              className="
                text-lg
                font-display
                font-black
                text-[#087A75]
              "
            >
              ¿Necesitas ayuda?
            </h3>


            <p
              className="
                text-sm
                text-[#075F5A]
                mt-2
              "
            >
              Adi puede darte una pista para continuar.
            </p>


            <button
              onClick={() =>
                setMostrarAyuda(
                  !mostrarAyuda
                )
              }
              className="
                mt-5
                border
                border-[#18AFA5]
                text-[#087A75]
                rounded-xl
                px-4
                py-2.5
                font-display
                font-bold
                text-sm
              "
            >
              {
                mostrarAyuda
                  ? 'Ocultar ayuda'
                  : 'Ver ayuda →'
              }
            </button>


            {
              mostrarAyuda && (

                <div
                  className="
                    bg-white/70
                    rounded-xl
                    p-4
                    mt-4
                    text-sm
                    text-[#075F5A]
                  "
                >
                  Comienza por la primera unidad disponible y avanza actividad por actividad.
                </div>

              )
            }

          </div>

        </aside>

      </div>

    </>

  );

}



/* ========================================================
   TARJETA UNIDAD
======================================================== */

function TarjetaUnidad({
  unidad,
  numero,
  entrarUnidad
}) {

  return (

    <article
      className={`
        rounded-3xl
        border
        p-5
        min-h-[260px]
        flex
        flex-col

        ${
          unidad.completada
            ? `
                bg-[#E8F7EE]
                border-[#237A45]/20
              `
            : unidad.bloqueada
              ? `
                  bg-gray-50
                  border-gray-200
                  opacity-70
                `
              : `
                  bg-ada-purple-disabled
                  border-ada-purple/20
                `
        }
      `}
    >

      <div
        className="
          flex
          justify-between
          items-center
          mb-4
        "
      >

        <span
          className="
            text-xs
            font-display
            font-bold
            text-ada-text-secondary
          "
        >
          Unidad {numero}
        </span>


        {
          unidad.completada
            ? (

              <span
                className="
                  bg-[#E8F7EE]
                  text-[#176B3A]
                  border
                  border-[#237A45]/20
                  px-2.5
                  py-1
                  rounded-full
                  text-[10px]
                  font-bold
                "
              >
                Completada
              </span>

            )
            : unidad.bloqueada
              ? (

                <span
                  className="
                    text-xs
                    text-ada-text-secondary
                  "
                >
                  Bloqueada
                </span>

              )
              : (

                <span
                  className="
                    bg-ada-purple-disabled
                    text-ada-purple
                    px-2.5
                    py-1
                    rounded-full
                    text-[10px]
                    font-bold
                  "
                >
                  En progreso
                </span>

              )
        }

      </div>


      <h3
        className="
          text-lg
          font-display
          font-black
          text-ada-text
          leading-snug
        "
      >
        {unidad.titulo}
      </h3>


      <div className="mt-auto">

        <p
          className="
            text-xs
            text-ada-text-secondary
            mb-2
          "
        >
          {
            unidad.completados
          } de {
            unidad.totalMinijuegos
          } actividades
        </p>


        <div
          className="
            h-2
            bg-white
            rounded-full
            overflow-hidden
            mb-4
          "
        >

          <div
            style={{
              width:
                `${unidad.porcentaje}%`
            }}
            className="
              h-full
              bg-ada-purple
              rounded-full
            "
          />

        </div>


        <button
          disabled={
            unidad.bloqueada
          }
          onClick={() =>
            entrarUnidad(unidad)
          }
          className={`
            w-full
            rounded-xl
            py-2.5
            font-display
            font-bold
            text-sm

            ${
              unidad.bloqueada
                ? `
                    bg-white
                    text-ada-text-secondary
                    cursor-not-allowed
                  `
                : `
                    bg-ada-purple
                    text-white
                    hover:bg-ada-purple-hover
                  `
            }
          `}
        >

          {
            unidad.bloqueada
              ? 'Ver requisitos'
              : unidad.completada
                ? 'Ver unidad'
                : unidad.completados > 0
                  ? 'Continuar'
                  : 'Comenzar'
          }

        </button>

      </div>

    </article>

  );

}



/* ========================================================
   VISTA UNIDADES
======================================================== */

function VistaUnidades({
  unidades,
  entrarUnidad
}) {

  return (

    <>

      <h1
        className="
          text-3xl
          font-display
          font-black
          text-ada-text
        "
      >
        Mis unidades
      </h1>


      <p
        className="
          text-ada-text-secondary
          mt-2
          mb-8
        "
      >
        Explora las unidades disponibles en tu grado.
      </p>


      <div
        className="
          grid
          grid-cols-1
          sm:grid-cols-2
          xl:grid-cols-3
          gap-5
        "
      >

        {
          unidades.map(
            (
              unidad,
              index
            ) => (

              <TarjetaUnidad
                key={
                  unidad.idunidad
                }
                unidad={unidad}
                numero={
                  unidad.orden ||
                  index + 1
                }
                entrarUnidad={
                  entrarUnidad
                }
              />

            )
          )
        }

      </div>

    </>

  );

}



/* ========================================================
   ACTIVIDADES
======================================================== */

function VistaActividades({
  juegos,
  abrirMinijuego
}) {

  return (

    <>

      <h1
        className="
          text-3xl
          font-display
          font-black
          text-ada-text
        "
      >
        Mis actividades
      </h1>


      <p
        className="
          text-ada-text-secondary
          mt-2
          mb-8
        "
      >
        Revisa las actividades disponibles en tus unidades.
      </p>


      <div
        className="
          space-y-4
        "
      >

        {
          juegos.map(
            (juego) => (

              <div
                key={
                  juego.idminijuego
                }
                className="
                  bg-white
                  border
                  border-ada-bg-secondary
                  rounded-2xl
                  p-5
                  flex
                  flex-col
                  md:flex-row
                  md:items-center
                  gap-5
                "
              >

                <div className="flex-1">

                  <p
                    className="
                      text-xs
                      text-ada-purple
                      font-display
                      font-bold
                      mb-1
                    "
                  >
                    {juego.unidadTitulo}
                  </p>


                  <h3
                    className="
                      font-display
                      font-black
                      text-ada-text
                    "
                  >
                    {
                      juego.nombre ||
                      juego.titulo ||
                      juego.nombreminijuego ||
                      'Actividad'
                    }
                  </h3>


                  <p
                    className="
                      text-sm
                      mt-2
                    "
                  >

                    {
                      juego.completado
                        ? (
                          <span
                            className="
                              text-[#176B3A]
                              font-bold
                            "
                          >
                            Completada
                          </span>
                        )
                        : (
                          <span
                            className="
                              text-ada-text-secondary
                            "
                          >
                            Pendiente
                          </span>
                        )
                    }

                  </p>

                </div>


                <button
                  onClick={() =>
                    abrirMinijuego(juego)
                  }
                  className="
                    bg-ada-purple
                    text-white
                    rounded-xl
                    px-5
                    py-2.5
                    font-display
                    font-bold
                    text-sm
                  "
                >
                  {
                    juego.completado
                      ? 'Volver a jugar'
                      : 'Comenzar'
                  }
                </button>

              </div>

            )
          )
        }

      </div>

    </>

  );

}



/* ========================================================
   MINIJUEGOS
======================================================== */

function VistaMinijuegos({
  juegos,
  abrirMinijuego
}) {

  return (

    <>

      <h1
        className="
          text-3xl
          font-display
          font-black
          text-ada-text
        "
      >
        Minijuegos
      </h1>


      <p
        className="
          text-ada-text-secondary
          mt-2
          mb-8
        "
      >
        Aprende y practica jugando.
      </p>


      <div
        className="
          grid
          grid-cols-1
          sm:grid-cols-2
          xl:grid-cols-3
          gap-5
        "
      >

        {
          juegos.map(
            (juego) => (

              <article
                key={
                  juego.idminijuego
                }
                className="
                  bg-white
                  rounded-3xl
                  border
                  border-ada-bg-secondary
                  p-6
                  shadow-sm
                "
              >

                <div
                  className="
                    w-12
                    h-12
                    rounded-2xl
                    bg-ada-purple-disabled
                    text-ada-purple
                    flex
                    items-center
                    justify-center
                    mb-5
                  "
                >

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="w-6 h-6"
                    stroke="currentColor"
                  >
                    <path
                      d="M8 9h8M9 12h.01M15 12h.01M7 5h10a4 4 0 014 4v6a4 4 0 01-4 4H7a4 4 0 01-4-4V9a4 4 0 014-4z"
                      strokeWidth="2"
                    />
                  </svg>

                </div>


                <p
                  className="
                    text-xs
                    text-ada-purple
                    font-bold
                  "
                >
                  {juego.unidadTitulo}
                </p>


                <h3
                  className="
                    font-display
                    font-black
                    text-ada-text
                    text-lg
                    mt-2
                  "
                >
                  {
                    juego.nombre ||
                    juego.titulo ||
                    juego.nombreminijuego ||
                    'Minijuego'
                  }
                </h3>


                <button
                  onClick={() =>
                    abrirMinijuego(juego)
                  }
                  className="
                    mt-6
                    w-full
                    bg-ada-purple
                    text-white
                    py-3
                    rounded-xl
                    font-display
                    font-bold
                  "
                >
                  {
                    juego.completado
                      ? 'Jugar otra vez'
                      : 'Jugar'
                  }
                </button>

              </article>

            )
          )
        }

      </div>

    </>

  );

}



/* ========================================================
   RECURSOS
======================================================== */

function VistaRecursos() {

  return (

    <>

      <h1
        className="
          text-3xl
          font-display
          font-black
          text-ada-text
        "
      >
        Recursos
      </h1>


      <p
        className="
          text-ada-text-secondary
          mt-2
          mb-8
        "
      >
        Material de apoyo para reforzar lo aprendido.
      </p>


      <div
        className="
          grid
          grid-cols-1
          md:grid-cols-3
          gap-5
        "
      >

        <Recurso
          titulo="Guías de aprendizaje"
          texto="Material de apoyo relacionado con las unidades."
        />

        <Recurso
          titulo="Consejos de Adi"
          texto="Recomendaciones para aprender y reflexionar."
        />

        <Recurso
          titulo="Material complementario"
          texto="Recursos que te ayudarán a reforzar los temas."
        />

      </div>

    </>

  );

}



function Recurso({
  titulo,
  texto
}) {

  return (

    <div
      className="
        bg-white
        rounded-3xl
        border
        border-ada-bg-secondary
        p-6
      "
    >

      <div
        className="
          w-12
          h-12
          rounded-xl
          bg-ada-purple-disabled
          text-ada-purple
          flex
          items-center
          justify-center
          mb-5
        "
      >

        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="w-6 h-6"
          stroke="currentColor"
        >
          <path
            d="M7 3h7l4 4v14H7V3z"
            strokeWidth="2"
          />

          <path
            d="M14 3v5h5"
            strokeWidth="2"
          />

        </svg>

      </div>


      <h3
        className="
          font-display
          font-black
          text-ada-text
        "
      >
        {titulo}
      </h3>


      <p
        className="
          text-sm
          text-ada-text-secondary
          mt-2
        "
      >
        {texto}
      </p>

    </div>

  );

}
