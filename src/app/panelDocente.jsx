import React, {
  useCallback,
  useEffect,
  useMemo,
  useState
} from 'react';

import { useNavigate } from 'react-router-dom';

import logoHorizontal from '../assets/logo-ada-horizontal.svg';

import { supabase } from '../lib/supabaseClient';

import {
  obtenerEstudiantesGrupoDocente
} from '../features/teacher/docenteService';

import {
  obtenerMinijuegosAdmin,
  obtenerContenidosCurricularesAdmin
} from '../features/admin/adminService';

import {
  obtenerUsuarioActual
} from '../features/auth/authService';

import {
  limpiarBusqueda,
  traducirError
} from '../utils/sanitizacion';

import {
  normalizarGrado
} from '../utils/grados';



export default function PanelDocente() {

  const navigate = useNavigate();

  /* ======================================================
     ESTADOS
  ====================================================== */

  const [usuario, setUsuario] = useState(null);

  const [estudiantes, setEstudiantes] = useState([]);

  const [cargando, setCargando] = useState(true);

  const [error, setError] = useState('');

  const [busqueda, setBusqueda] = useState('');

  const [filtroGrupo, setFiltroGrupo] = useState('Todos');

  const [seccionActiva, setSeccionActiva] = useState('resumen');

  const [menuAbierto, setMenuAbierto] = useState(false);

  const [perfilAbierto, setPerfilAbierto] = useState(false);



  /* ======================================================
     CARGAR USUARIO
  ====================================================== */

  const cargarUsuario = useCallback(async () => {

    try {

      const {
        user,
        error: errorUsuario
      } = await obtenerUsuarioActual();

      if (errorUsuario) {
        throw errorUsuario;
      }

      if (!user) {

        navigate('/seleccionAcceso', {
          replace: true
        });

        return null;
      }

      setUsuario(user);

      return user;

    } catch (err) {

      console.error(
        'Error obteniendo docente:',
        err
      );

      setError(
        'No se pudo obtener la información del docente.'
      );

      return null;
    }
  }, [navigate]);



  /* ======================================================
     CARGAR ESTUDIANTES REALES
  ====================================================== */

  const cargarEstudiantes = useCallback(async () => {

    try {

      const data =
        await obtenerEstudiantesGrupoDocente();

      console.log(
        'ESTUDIANTES DEL DOCENTE:',
        data
      );

      const lista =
        Array.isArray(data)
          ? data
          : [];

      const normalizados =
        lista.map((item, index) => {

          const ultimaRaw =
            item.ultima_actividad ??
            item.ultimaActividad ??
            null;

          let ultimaTexto =
            'Sin actividad';

          if (ultimaRaw) {

            const fecha =
              new Date(ultimaRaw);

            if (
              !Number.isNaN(
                fecha.getTime()
              )
            ) {

              ultimaTexto =
                fecha.toLocaleDateString(
                  'es-NI'
                );
            }
          }

          return {

            id:
              item.idestudiante ??
              item.id_estudiante ??
              item.idusuario ??
              item.id ??
              index,

            nombre:
              item.nombre ??
              item.nombreestudiante ??
              item.nombre_estudiante ??
              'Estudiante',

            correo:
              item.correo ??
              item.email ??
              '',

            grupo:
              item.nombregrupo ??
              item.nombre_grupo ??
              item.grupo ??
              'Sin grupo',

            completados:
              Number(
                item.minijuegos_completados ??
                item.actividades_completadas ??
                item.completados ??
                0
              ),

            totales:
              Number(
                item.minijuegos_totales ??
                item.actividades_totales ??
                item.totales ??
                0
              ),

            puntaje:
              Number(
                item.puntaje_total ??
                item.puntaje ??
                0
              ),

            activo:
              item.activo ?? true,

            ultimaActividad:
              ultimaTexto
          };

        });

      console.log(
        'ESTUDIANTES NORMALIZADOS:',
        normalizados
      );

      setEstudiantes(
        normalizados
      );

    } catch (err) {

      console.error(
        'Error cargando estudiantes:',
        err
      );

      setError(
        err?.message ||
        'No se pudieron cargar los estudiantes.'
      );

      setEstudiantes([]);
    }
  }, []);



  /* ======================================================
     CARGA INICIAL
  ====================================================== */

  useEffect(() => {

    const iniciar = async () => {

      setCargando(true);
      setError('');

      try {

        const user =
          await cargarUsuario();

        if (!user) {
          return;
        }

        await cargarEstudiantes();

      } finally {

        setCargando(false);
      }

    };

    iniciar();

  }, [cargarUsuario, cargarEstudiantes]);



  /* ======================================================
     DATOS DEL DOCENTE
  ====================================================== */

  const nombreDocente =

    usuario?.user_metadata?.nombrecompleto ||

    usuario?.user_metadata?.nombreCompleto ||

    usuario?.user_metadata?.nombre ||

    usuario?.user_metadata?.full_name ||

    usuario?.email?.split('@')[0] ||

    'Docente';


  const primerNombre =
    String(nombreDocente)
      .trim()
      .split(/\s+/)[0];


  const inicialDocente =
    primerNombre
      .charAt(0)
      .toUpperCase() ||
    'D';



  /* ======================================================
     PROGRESO
  ====================================================== */

  const calcularProgreso = (estudiante) => {

    const total =
      Number(
        estudiante?.totales
      ) || 0;

    const completados =
      Number(
        estudiante?.completados
      ) || 0;

    if (total <= 0) {
      return 0;
    }

    return Math.min(
      100,
      Math.round(
        (completados / total) *
        100
      )
    );
  };



  /* ======================================================
     GRUPOS
  ====================================================== */

  const grupos = useMemo(() => {

    return [
      ...new Set(
        estudiantes
          .map(
            (est) =>
              est.grupo
          )
          .filter(Boolean)
      )
    ];

  }, [estudiantes]);



  /* ======================================================
     FILTROS
  ====================================================== */

  const estudiantesFiltrados =
    useMemo(() => {

      const texto =
        limpiarBusqueda(busqueda)
          .toLowerCase();

      return estudiantes.filter(
        (est) => {

          const coincideBusqueda =

            !texto ||

            String(est.nombre)
              .toLowerCase()
              .includes(texto) ||

            String(est.correo)
              .toLowerCase()
              .includes(texto);

          const coincideGrupo =

            filtroGrupo === 'Todos' ||

            est.grupo === filtroGrupo;

          return (
            coincideBusqueda &&
            coincideGrupo
          );
        }
      );

    }, [
      estudiantes,
      busqueda,
      filtroGrupo
    ]);



  /* ======================================================
     MÉTRICAS
  ====================================================== */

  const estudiantesActivos =
    estudiantes.filter(
      (est) =>
        est.activo
    ).length;


  const promedioGrupo =
    estudiantes.length > 0
      ? Math.round(
          estudiantes.reduce(
            (total, est) =>
              total +
              calcularProgreso(est),
            0
          ) /
          estudiantes.length
        )
      : 0;


  const actividadesPendientes =
    estudiantes.reduce(
      (total, est) => {

        const pendientes =
          Math.max(
            Number(est.totales) -
            Number(est.completados),
            0
          );

        return (
          total +
          pendientes
        );
      },
      0
    );


  const estudiantesFinalizados =
    estudiantes.filter(
      (est) =>
        est.totales > 0 &&
        est.completados >= est.totales
    ).length;



  /* ======================================================
     PROGRESO POR GRUPO
  ====================================================== */

  const progresoPorGrupo =
    useMemo(() => {

      const mapa = {};

      estudiantes.forEach(
        (est) => {

          const nombreGrupo =
            est.grupo ||
            'Sin grupo';

          if (!mapa[nombreGrupo]) {

            mapa[nombreGrupo] = {
              nombre: nombreGrupo,
              cantidad: 0,
              suma: 0
            };
          }

          mapa[nombreGrupo].cantidad += 1;

          mapa[nombreGrupo].suma +=
            calcularProgreso(est);
        }
      );

      return Object
        .values(mapa)
        .map(
          (grupo) => ({
            ...grupo,

            promedio:
              grupo.cantidad > 0
                ? Math.round(
                    grupo.suma /
                    grupo.cantidad
                  )
                : 0
          })
        );

    }, [estudiantes]);



  const grupoMenorProgreso =
    useMemo(() => {

      if (
        progresoPorGrupo.length === 0
      ) {
        return null;
      }

      return [
        ...progresoPorGrupo
      ].sort(
        (a, b) =>
          a.promedio -
          b.promedio
      )[0];

    }, [progresoPorGrupo]);



  /* ======================================================
     NAVEGACIÓN INTERNA
  ====================================================== */

  const cambiarSeccion = (
    seccion
  ) => {

    setSeccionActiva(seccion);

    setMenuAbierto(false);
  };



  const verGrupo = (
    nombreGrupo
  ) => {

    setFiltroGrupo(
      nombreGrupo
    );

    setSeccionActiva(
      'grupos'
    );
  };



  /* ======================================================
     ACTUALIZAR
  ====================================================== */

  const actualizarDatos =
    async () => {

      setPerfilAbierto(false);

      setCargando(true);

      setError('');

      try {

        await cargarEstudiantes();

      } finally {

        setCargando(false);
      }
    };



  /* ======================================================
     CERRAR SESIÓN
  ====================================================== */

  const cerrarSesion =
    async () => {

      await supabase.auth.signOut();

      navigate(
        '/seleccionAcceso'
      );
    };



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
            max-w-7xl
            mx-auto
            h-20
            px-6
            md:px-10
            flex
            items-center
            justify-between
          "
        >


          {/* LOGO */}

          <img
            src={logoHorizontal}
            alt="ADA Logo"
            className="
              h-9
              md:h-10
              w-auto
              object-contain
              shrink-0
            "
          />



          {/* NAV DESKTOP */}

          <nav
            className="
              hidden
              md:flex
              items-center
              gap-2
              ml-12
              mr-auto
            "
          >

            <NavButton
              activo={
                seccionActiva ===
                'resumen'
              }
              onClick={() =>
                cambiarSeccion(
                  'resumen'
                )
              }
            >
              Resumen
            </NavButton>


            <NavButton
              activo={
                seccionActiva ===
                'recursos'
              }
              onClick={() =>
                cambiarSeccion(
                  'recursos'
                )
              }
            >
              Recursos
            </NavButton>


            <NavButton
              activo={
                seccionActiva ===
                'grupos'
              }
              onClick={() =>
                cambiarSeccion(
                  'grupos'
                )
              }
            >
              Grupos
            </NavButton>


            <NavButton
              activo={
                seccionActiva ===
                'progreso'
              }
              onClick={() =>
                cambiarSeccion(
                  'progreso'
                )
              }
            >
              Progreso
            </NavButton>

          </nav>



          {/* PERFIL DOCENTE */}

          <div
            className="
              hidden
              md:block
              relative
            "
          >

            <button
              type="button"

              onClick={() =>
                setPerfilAbierto(
                  (actual) =>
                    !actual
                )
              }

              className="
                flex
                items-center
                gap-3
              "
            >

              <div
                className="
                  w-10
                  h-10
                  rounded-full
                  bg-[#E6F7F5]
                  text-[#087A75]
                  flex
                  items-center
                  justify-center
                  font-display
                  font-black
                "
              >
                {inicialDocente}
              </div>


              <span
                className="
                  text-sm
                  font-display
                  font-bold
                  text-ada-text
                "
              >
                Profe. {primerNombre}
              </span>

            </button>



            {perfilAbierto && (

              <div
                className="
                  absolute
                  right-0
                  top-14
                  w-56
                  bg-white
                  border
                  border-ada-bg-secondary
                  rounded-2xl
                  shadow-lg
                  p-2
                "
              >

                <button
                  type="button"
                  onClick={
                    actualizarDatos
                  }
                  className="
                    w-full
                    text-left
                    px-4
                    py-3
                    rounded-xl
                    text-sm
                    font-display
                    font-bold
                    text-ada-text-secondary
                    hover:bg-ada-bg
                    hover:text-ada-purple
                  "
                >
                  Actualizar datos
                </button>


                <button
                  type="button"
                  onClick={
                    cerrarSesion
                  }
                  className="
                    w-full
                    text-left
                    px-4
                    py-3
                    rounded-xl
                    text-sm
                    font-display
                    font-bold
                    text-[#9F1F2D]
                    hover:bg-[#FDECEC]
                  "
                >
                  Cerrar sesión
                </button>

              </div>

            )}

          </div>



          {/* HAMBURGUESA */}

          <button
            type="button"

            onClick={() =>
              setMenuAbierto(
                (actual) =>
                  !actual
              )
            }

            className="
              md:hidden
              w-11
              h-11
              flex
              items-center
              justify-center
              rounded-xl
              hover:bg-ada-purple-disabled
            "
          >

            {menuAbierto ? (

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                className="
                  w-6
                  h-6
                "
              >

                <path
                  d="M6 6L18 18M18 6L6 18"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />

              </svg>

            ) : (

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                className="
                  w-6
                  h-6
                "
              >

                <path
                  d="M4 7H20M4 12H20M4 17H20"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />

              </svg>

            )}

          </button>

        </div>



        {/* MENU MOBILE */}

        {menuAbierto && (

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

            <div
              className="
                flex
                flex-col
                gap-2
              "
            >

              <MobileNavButton
                onClick={() =>
                  cambiarSeccion(
                    'resumen'
                  )
                }
              >
                Resumen
              </MobileNavButton>


              <MobileNavButton
                onClick={() =>
                  cambiarSeccion(
                    'recursos'
                  )
                }
              >
                Recursos
              </MobileNavButton>


              <MobileNavButton
                onClick={() =>
                  cambiarSeccion(
                    'grupos'
                  )
                }
              >
                Grupos
              </MobileNavButton>


              <MobileNavButton
                onClick={() =>
                  cambiarSeccion(
                    'progreso'
                  )
                }
              >
                Progreso
              </MobileNavButton>


              <div
                className="
                  border-t
                  border-ada-bg-secondary
                  my-2
                "
              />


              <div
                className="
                  flex
                  items-center
                  gap-3
                  px-4
                  py-3
                "
              >

                <div
                  className="
                    w-10
                    h-10
                    rounded-full
                    bg-[#E6F7F5]
                    text-[#087A75]
                    flex
                    items-center
                    justify-center
                    font-display
                    font-black
                  "
                >
                  {inicialDocente}
                </div>


                <span
                  className="
                    font-display
                    font-bold
                  "
                >
                  Profe. {primerNombre}
                </span>

              </div>


              <button
                type="button"
                onClick={
                  actualizarDatos
                }
                className="
                  text-left
                  px-4
                  py-3
                  font-display
                  font-bold
                  text-ada-text-secondary
                "
              >
                Actualizar datos
              </button>


              <button
                type="button"
                onClick={
                  cerrarSesion
                }
                className="
                  text-left
                  px-4
                  py-3
                  font-display
                  font-bold
                  text-[#9F1F2D]
                "
              >
                Cerrar sesión
              </button>

            </div>

          </div>

        )}

      </header>



      {/* ==================================================
          CONTENIDO
      ================================================== */}

      <main
        className="
          w-full
          max-w-7xl
          mx-auto
          px-6
          md:px-10
          py-10
        "
      >


        {/* ERROR */}

        {error && (

          <div
            className="
              mb-7
              bg-[#FDECEC]
              border
              border-[#C9363E]/20
              text-[#9F1F2D]
              rounded-2xl
              px-5
              py-4
              text-sm
              font-bold
            "
          >
            {error}
          </div>

        )}



        {/* =================================================
            RESUMEN
        ================================================= */}

        {seccionActiva === 'resumen' && (

          <>

            <section className="mb-10">

              <p
                className="
                  text-ada-purple
                  font-display
                  font-bold
                "
              >
                Panel docente
              </p>


              <h1
                className="
                  text-3xl
                  md:text-4xl
                  font-display
                  font-black
                  mt-2
                "
              >
                Hola, profe. {primerNombre}
              </h1>


              <p
                className="
                  text-ada-text-secondary
                  mt-2
                "
              >
                Aquí tienes una vista general de tus estudiantes.
              </p>

            </section>



            {/* METRICAS */}

            <section
              className="
                grid
                grid-cols-1
                md:grid-cols-3
                gap-6
                mb-8
              "
            >

              <Metrica
                titulo="Estudiantes activos"
                valor={
                  cargando
                    ? '...'
                    : estudiantesActivos
                }
                color="purple"
              />


              <Metrica
                titulo="Promedio del grupo"
                valor={
                  cargando
                    ? '...'
                    : `${promedioGrupo} / 100`
                }
                color="teal"
              />


              <Metrica
                titulo="Actividades pendientes"
                valor={
                  cargando
                    ? '...'
                    : actividadesPendientes
                }
                color="red"
              />

            </section>



            {/* ESTUDIANTES */}

            <section
              className="
                bg-white
                border
                border-ada-bg-secondary
                rounded-3xl
                p-6
                md:p-8
                shadow-sm
                mb-8
              "
            >

              <div
                className="
                  flex
                  justify-between
                  items-center
                  gap-4
                  mb-7
                "
              >

                <div>

                  <h2
                    className="
                      text-xl
                      md:text-2xl
                      font-display
                      font-black
                    "
                  >
                    Estudiantes de mis grupos
                  </h2>


                  <p
                    className="
                      text-sm
                      text-ada-text-secondary
                      mt-1
                    "
                  >
                    Seguimiento rápido del avance.
                  </p>

                </div>


                {estudiantes.length > 0 && (

                  <button
                    type="button"

                    onClick={() =>
                      cambiarSeccion(
                        'grupos'
                      )
                    }

                    className="
                      text-sm
                      font-display
                      font-bold
                      text-ada-purple
                    "
                  >
                    Ver todos →
                  </button>

                )}

              </div>



              {cargando ? (

                <div
                  className="
                    py-12
                    flex
                    justify-center
                  "
                >

                  <div
                    className="
                      w-8
                      h-8
                      border-4
                      border-ada-purple
                      border-t-transparent
                      rounded-full
                      animate-spin
                    "
                  />

                </div>

              ) : estudiantes.length === 0 ? (

                <div
                  className="
                    py-12
                    text-center
                    text-ada-text-secondary
                  "
                >
                  Aún no tienes estudiantes asignados a tus grupos.
                </div>

              ) : (

                <div
                  className="
                    grid
                    grid-cols-1
                    md:grid-cols-2
                    xl:grid-cols-3
                    gap-4
                  "
                >

                  {estudiantes
                    .slice(0, 6)
                    .map((est) => (

                      <TarjetaEstudiante
                        key={est.id}
                        estudiante={est}
                        progreso={
                          calcularProgreso(
                            est
                          )
                        }
                      />

                    ))}

                </div>

              )}

            </section>



            {/* PROGRESO Y SUGERENCIA */}

            <section
              className="
                grid
                grid-cols-1
                lg:grid-cols-2
                gap-7
              "
            >

              <div
                className="
                  bg-white
                  border
                  border-ada-bg-secondary
                  rounded-3xl
                  p-7
                  shadow-sm
                "
              >

                <h2
                  className="
                    text-xl
                    font-display
                    font-black
                  "
                >
                  Progreso por grupo
                </h2>


                <p
                  className="
                    text-sm
                    text-ada-text-secondary
                    mt-1
                  "
                >
                  Avance promedio de cada grupo.
                </p>


                {progresoPorGrupo.length === 0 ? (

                  <p
                    className="
                      py-14
                      text-center
                      text-ada-text-secondary
                    "
                  >
                    Aún no hay datos de progreso.
                  </p>

                ) : (

                  <div
                    className="
                      mt-8
                      space-y-6
                    "
                  >

                    {progresoPorGrupo.map(
                      (grupo) => (

                        <BarraGrupo
                          key={
                            grupo.nombre
                          }
                          grupo={
                            grupo
                          }
                        />

                      )
                    )}

                  </div>

                )}

              </div>



              <div
                className="
                  bg-white
                  border
                  border-ada-bg-secondary
                  rounded-3xl
                  p-7
                  shadow-sm
                "
              >

                <span
                  className="
                    inline-flex
                    bg-ada-purple-disabled
                    text-ada-purple
                    px-4
                    py-2
                    rounded-full
                    text-xs
                    font-display
                    font-bold
                    uppercase
                  "
                >
                  Sugerencia de acompañamiento
                </span>


                {grupoMenorProgreso ? (

                  <>

                    <h2
                      className="
                        text-2xl
                        font-display
                        font-black
                        mt-6
                      "
                    >
                      Grupo que necesita refuerzo
                    </h2>


                    <p
                      className="
                        text-ada-text-secondary
                        mt-3
                        leading-relaxed
                      "
                    >
                      El grupo{' '}

                      <strong>
                        {grupoMenorProgreso.nombre}
                      </strong>{' '}

                      presenta actualmente un avance promedio del{' '}

                      <strong
                        className="
                          text-ada-purple
                        "
                      >
                        {grupoMenorProgreso.promedio}%
                      </strong>.
                    </p>


                    <div
                      className="
                        bg-[#E6F7F5]
                        rounded-2xl
                        p-5
                        mt-6
                      "
                    >

                      <p
                        className="
                          text-[#075F5A]
                          text-sm
                          font-display
                          font-bold
                        "
                      >
                        Revisa sus actividades pendientes para identificar dónde necesitan mayor acompañamiento.
                      </p>

                    </div>


                    <button
                      type="button"

                      onClick={() =>
                        verGrupo(
                          grupoMenorProgreso.nombre
                        )
                      }

                      className="
                        mt-6
                        bg-ada-purple
                        hover:bg-ada-purple-hover
                        text-white
                        px-6
                        py-3
                        rounded-xl
                        font-display
                        font-bold
                      "
                    >
                      Ver detalle
                    </button>

                  </>

                ) : (

                  <p
                    className="
                      text-ada-text-secondary
                      mt-8
                    "
                  >
                    Cuando los estudiantes comiencen a trabajar, aquí aparecerán recomendaciones.
                  </p>

                )}

              </div>

            </section>

          </>

        )}



        {/* =================================================
            GRUPOS
        ================================================= */}

        {seccionActiva === 'grupos' && (

          <>

            <section className="mb-8">

              <p
                className="
                  text-ada-purple
                  font-display
                  font-bold
                "
              >
                Mis grupos
              </p>


              <h1
                className="
                  text-3xl
                  md:text-4xl
                  font-display
                  font-black
                  mt-2
                "
              >
                Seguimiento de estudiantes
              </h1>


              <p
                className="
                  text-ada-text-secondary
                  mt-2
                "
              >
                Consulta el progreso de cada estudiante.
              </p>

            </section>



            <section
              className="
                bg-white
                rounded-3xl
                border
                border-ada-bg-secondary
                shadow-sm
                p-6
                md:p-8
              "
            >

              <div
                className="
                  flex
                  flex-col
                  lg:flex-row
                  lg:items-center
                  lg:justify-between
                  gap-4
                  mb-7
                "
              >

                <div>

                  <h2
                    className="
                      text-xl
                      font-display
                      font-black
                    "
                  >
                    Estudiantes
                  </h2>


                  <p
                    className="
                      text-sm
                      text-ada-text-secondary
                    "
                  >
                    {estudiantesFiltrados.length} registrados
                  </p>

                </div>



                <div
                  className="
                    flex
                    flex-col
                    sm:flex-row
                    gap-3
                  "
                >

                  <input
                    type="text"
                    value={busqueda}

                    onChange={(e) =>
                      setBusqueda(
                        e.target.value
                      )
                    }

                    placeholder="Buscar por nombre o correo..."

                    className="
                      sm:w-72
                      bg-ada-bg
                      border
                      border-ada-bg-secondary
                      rounded-xl
                      px-4
                      py-3
                      text-sm
                      focus:outline-none
                      focus:border-ada-purple
                    "
                  />


                  <select
                    value={filtroGrupo}

                    onChange={(e) =>
                      setFiltroGrupo(
                        e.target.value
                      )
                    }

                    className="
                      bg-white
                      border
                      border-ada-bg-secondary
                      rounded-xl
                      px-4
                      py-3
                      text-sm
                      font-display
                      font-bold
                    "
                  >

                    <option value="Todos">
                      Todos los grupos
                    </option>


                    {grupos.map(
                      (grupo) => (

                        <option
                          key={grupo}
                          value={grupo}
                        >
                          {grupo}
                        </option>

                      )
                    )}

                  </select>

                </div>

              </div>



              <div className="overflow-x-auto">

                <table
                  className="
                    w-full
                    min-w-[850px]
                    text-left
                    text-sm
                  "
                >

                  <thead>

                    <tr
                      className="
                        bg-ada-bg
                        text-ada-text-secondary
                        text-xs
                        font-display
                        uppercase
                        tracking-wider
                      "
                    >

                      <th className="p-4">
                        Estudiante
                      </th>

                      <th className="p-4">
                        Grupo
                      </th>

                      <th className="p-4">
                        Progreso
                      </th>

                      <th className="p-4">
                        Minijuegos
                      </th>

                      <th className="p-4">
                        Puntaje
                      </th>

                      <th className="p-4">
                        Última actividad
                      </th>

                      <th className="p-4">
                        Estado
                      </th>

                    </tr>

                  </thead>


                  <tbody>

                    {cargando ? (

                      <tr>

                        <td
                          colSpan="7"
                          className="
                            p-12
                            text-center
                            text-ada-text-secondary
                          "
                        >
                          Cargando estudiantes...
                        </td>

                      </tr>

                    ) : estudiantesFiltrados.length === 0 ? (

                      <tr>

                        <td
                          colSpan="7"
                          className="
                            p-12
                            text-center
                            text-ada-text-secondary
                          "
                        >
                          No se encontraron estudiantes.
                        </td>

                      </tr>

                    ) : (

                      estudiantesFiltrados.map(
                        (est) => (

                          <FilaEstudiante
                            key={est.id}
                            estudiante={est}
                            progreso={
                              calcularProgreso(
                                est
                              )
                            }
                          />

                        )
                      )

                    )}

                  </tbody>

                </table>

              </div>

            </section>

          </>

        )}



        {/* =================================================
            PROGRESO
        ================================================= */}

        {seccionActiva === 'progreso' && (

          <>

            <section className="mb-8">

              <p
                className="
                  text-ada-purple
                  font-display
                  font-bold
                "
              >
                Seguimiento
              </p>


              <h1
                className="
                  text-3xl
                  md:text-4xl
                  font-display
                  font-black
                  mt-2
                "
              >
                Progreso de mis grupos
              </h1>

            </section>



            <section
              className="
                grid
                grid-cols-1
                md:grid-cols-3
                gap-6
                mb-8
              "
            >

              <Metrica
                titulo="Promedio global"
                valor={`${promedioGrupo}%`}
                color="purple"
              />

              <Metrica
                titulo="Estudiantes activos"
                valor={estudiantesActivos}
                color="teal"
              />

              <Metrica
                titulo="Rutas finalizadas"
                valor={estudiantesFinalizados}
                color="yellow"
              />

            </section>



            <section
              className="
                bg-white
                border
                border-ada-bg-secondary
                rounded-3xl
                p-7
                shadow-sm
              "
            >

              <h2
                className="
                  text-2xl
                  font-display
                  font-black
                "
              >
                Avance por grupo
              </h2>


              <div
                className="
                  mt-8
                  space-y-7
                "
              >

                {progresoPorGrupo.length === 0 ? (

                  <p
                    className="
                      py-10
                      text-center
                      text-ada-text-secondary
                    "
                  >
                    Aún no hay información disponible.
                  </p>

                ) : (

                  progresoPorGrupo.map(
                    (grupo) => (

                      <BarraGrupo
                        key={grupo.nombre}
                        grupo={grupo}
                      />

                    )
                  )

                )}

              </div>

            </section>

          </>

        )}



        {/* =================================================
            RECURSOS
        ================================================= */}

        {seccionActiva === 'recursos' && (
          <SeccionRecursosDocente />
        )}

      </main>

    </div>
  );
}



/* =========================================================
   NAV BUTTON DESKTOP
========================================================= */

function NavButton({
  activo,
  onClick,
  children
}) {

  return (

    <button
      type="button"
      onClick={onClick}

      className={`
        px-5
        py-2.5
        rounded-full
        text-sm
        font-display
        font-bold
        transition-all

        ${
          activo
            ? `
                bg-ada-purple-disabled
                text-ada-purple
              `
            : `
                text-ada-text-secondary
                hover:bg-ada-bg
                hover:text-ada-purple
              `
        }
      `}
    >
      {children}
    </button>

  );
}



/* =========================================================
   NAV MOBILE
========================================================= */

function MobileNavButton({
  onClick,
  children
}) {

  return (

    <button
      type="button"
      onClick={onClick}

      className="
        text-left
        px-4
        py-3
        rounded-xl
        font-display
        font-bold
        text-ada-text-secondary
        hover:bg-ada-purple-disabled
        hover:text-ada-purple
      "
    >
      {children}
    </button>

  );
}



/* =========================================================
   METRICA
========================================================= */

function Metrica({
  titulo,
  valor,
  color
}) {

  const configuracion = {

    purple: {
      fondo: '#ECEAFD',
      texto: '#5B2DBD'
    },

    teal: {
      fondo: '#E6F7F5',
      texto: '#087A75'
    },

    red: {
      fondo: '#FDECEC',
      texto: '#C9363E'
    },

    yellow: {
      fondo: '#FFF4D6',
      texto: '#8A5A00'
    }

  };


  const estilo =
    configuracion[color] ||
    configuracion.purple;


  return (

    <article
      className="
        bg-white
        border
        border-ada-bg-secondary
        rounded-3xl
        p-6
        shadow-sm
      "
    >

      <p
        className="
          text-sm
          font-display
          font-bold
          text-ada-text-secondary
        "
      >
        {titulo}
      </p>


      <p
        style={{
          color: estilo.texto
        }}
        className="
          text-3xl
          font-display
          font-black
          mt-4
        "
      >
        {valor}
      </p>

    </article>

  );
}



/* =========================================================
   TARJETA ESTUDIANTE
========================================================= */

function TarjetaEstudiante({
  estudiante,
  progreso
}) {

  const inicial =
    String(
      estudiante.nombre ||
      'E'
    )
      .trim()
      .charAt(0)
      .toUpperCase();


  return (

    <article
      className="
        border
        border-ada-bg-secondary
        rounded-2xl
        p-5
        hover:shadow-sm
        transition-all
      "
    >

      <div
        className="
          flex
          items-center
          gap-4
        "
      >

        <div
          className="
            w-11
            h-11
            shrink-0
            rounded-full
            bg-ada-purple-disabled
            text-ada-purple
            flex
            items-center
            justify-center
            font-display
            font-black
          "
        >
          {inicial}
        </div>


        <div
          className="
            flex-1
            min-w-0
          "
        >

          <h3
            className="
              font-display
              font-bold
              truncate
            "
          >
            {estudiante.nombre}
          </h3>


          <p
            className="
              text-xs
              text-ada-text-secondary
            "
          >
            {estudiante.grupo}
          </p>

        </div>


        <span
          className="
            text-ada-purple
            font-display
            font-black
          "
        >
          {progreso}%
        </span>

      </div>


      <div
        className="
          mt-5
          h-2
          bg-ada-bg-secondary
          rounded-full
          overflow-hidden
        "
      >

        <div
          style={{
            width:
              `${progreso}%`
          }}
          className="
            h-full
            bg-ada-teal
            rounded-full
          "
        />

      </div>


      <div
        className="
          flex
          justify-between
          gap-3
          mt-3
          text-xs
          text-ada-text-secondary
        "
      >

        <span>
          {estudiante.completados} de {estudiante.totales}
        </span>

        <span>
          {estudiante.puntaje} pts
        </span>

      </div>

    </article>

  );
}



/* =========================================================
   FILA ESTUDIANTE
========================================================= */

function FilaEstudiante({
  estudiante,
  progreso
}) {

  const inicial =
    String(
      estudiante.nombre ||
      'E'
    )
      .trim()
      .charAt(0)
      .toUpperCase();


  return (

    <tr
      className="
        border-t
        border-ada-bg-secondary
        hover:bg-ada-bg
      "
    >

      <td className="p-4">

        <div
          className="
            flex
            items-center
            gap-3
          "
        >

          <div
            className="
              w-10
              h-10
              rounded-full
              bg-ada-purple-disabled
              text-ada-purple
              flex
              items-center
              justify-center
              font-display
              font-black
            "
          >
            {inicial}
          </div>


          <div>

            <p
              className="
                font-display
                font-bold
              "
            >
              {estudiante.nombre}
            </p>


            <p
              className="
                text-xs
                text-ada-text-secondary
              "
            >
              {estudiante.correo}
            </p>

          </div>

        </div>

      </td>


      <td className="p-4">
        {estudiante.grupo}
      </td>


      <td className="p-4">

        <div
          className="
            flex
            items-center
            gap-3
          "
        >

          <div
            className="
              w-28
              h-2
              bg-ada-bg-secondary
              rounded-full
              overflow-hidden
            "
          >

            <div
              style={{
                width:
                  `${progreso}%`
              }}
              className="
                h-full
                bg-ada-teal
                rounded-full
              "
            />

          </div>


          <span
            className="
              text-xs
              font-display
              font-bold
            "
          >
            {progreso}%
          </span>

        </div>

      </td>


      <td className="p-4">
        {estudiante.completados} / {estudiante.totales}
      </td>


      <td
        className="
          p-4
          text-ada-purple
          font-display
          font-bold
        "
      >
        {estudiante.puntaje}
      </td>


      <td
        className="
          p-4
          text-ada-text-secondary
        "
      >
        {estudiante.ultimaActividad}
      </td>


      <td className="p-4">

        <span
          className={`
            px-3
            py-1
            rounded-full
            text-xs
            font-display
            font-bold

            ${
              estudiante.activo
                ? `
                    bg-[#E8F7EE]
                    text-[#176B3A]
                  `
                : `
                    bg-[#FDECEC]
                    text-[#9F1F2D]
                  `
            }
          `}
        >
          {estudiante.activo
            ? 'Activo'
            : 'Inactivo'}
        </span>

      </td>

    </tr>

  );
}



/* =========================================================
   BARRA GRUPO
========================================================= */

function BarraGrupo({
  grupo
}) {

  return (

    <div>

      <div
        className="
          flex
          justify-between
          gap-5
          mb-2
        "
      >

        <span
          className="
            font-display
            font-bold
          "
        >
          {grupo.nombre}
        </span>


        <span
          className="
            font-display
            font-black
            text-ada-purple
          "
        >
          {grupo.promedio}%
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
          style={{
            width:
              `${grupo.promedio}%`
          }}
          className="
            h-full
            bg-ada-purple
            rounded-full
          "
        />

      </div>

    </div>

  );
}



/* =========================================================
   SECCIÓN RECURSOS DOCENTE
========================================================= */

function SeccionRecursosDocente() {
  const [contenidos, setContenidos] = useState([]);
  const [minijuegos, setMinijuegos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [categoria, setCategoria] = useState('todos');
  const [filtroGrado, setFiltroGrado] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');

  const [recursoModal, setRecursoModal] = useState(null);

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setError('');

    try {
      const [dataContenidos, dataMinijuegos] = await Promise.all([
        obtenerContenidosCurricularesAdmin(),
        obtenerMinijuegosAdmin()
      ]);

      setContenidos(Array.isArray(dataContenidos) ? dataContenidos : []);
      setMinijuegos(Array.isArray(dataMinijuegos) ? dataMinijuegos : []);
    } catch (err) {
      console.error('Error cargando recursos docentes:', err);
      setError(traducirError(err) || 'No se pudieron cargar los recursos pedagógicos.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const listaRecursos = useMemo(() => {
    const items = [];

    contenidos.forEach((c) => {
      items.push({
        id: `c_${c.id || c.idcontenido}`,
        tipo: 'contenido',
        tipoEtiqueta: 'Contenido Teórico',
        titulo: c.titulo || 'Sin título',
        descripcion: c.contenido || 'Sin descripción disponible.',
        competencia: c.competencia_descripcion || 'Sin competencia',
        unidad: c.unidad_titulo || 'Unidad general',
        grado: c.nombregrado || 'Grado no especificado',
        idgrado: c.idgrado,
        raw: c
      });
    });

    minijuegos.forEach((m) => {
      items.push({
        id: `m_${m.id || m.idminijuego}`,
        tipo: 'minijuego',
        tipoEtiqueta: 'Minijuego Educativo',
        titulo: m.titulo || 'Sin título',
        descripcion: `Mecánica: ${m.tipomecanica || 'Trivia'}. Recompensa: ${m.puntosrecompensa || 100} pts.`,
        competencia: m.competencia_descripcion || 'Sin competencia',
        unidad: m.unidad_titulo || 'Unidad general',
        grado: m.nombregrado || 'Grado no especificado',
        idgrado: m.idgrado,
        puntos: m.puntosrecompensa || 100,
        mecanica: m.tipomecanica || 'Trivia',
        rutajuego: m.rutajuego,
        raw: m
      });
    });

    return items;
  }, [contenidos, minijuegos]);

  const recursosFiltrados = useMemo(() => {
    const q = limpiarBusqueda(busqueda).toLowerCase();

    return listaRecursos.filter((item) => {
      if (categoria === 'contenidos' && item.tipo !== 'contenido') return false;
      if (categoria === 'minijuegos' && item.tipo !== 'minijuego') return false;

      if (filtroGrado !== 'Todos') {
        const normItem = normalizarGrado(item.grado);
        const normFiltro = normalizarGrado(filtroGrado);
        const gStr = String(item.grado || '').toLowerCase();
        const matchNorm = Boolean(normItem && normFiltro && normItem === normFiltro);
        const matchSub = gStr.includes(filtroGrado.toLowerCase());

        if (!matchNorm && !matchSub) return false;
      }

      if (q) {
        const matchTitulo = String(item.titulo).toLowerCase().includes(q);
        const matchComp = String(item.competencia).toLowerCase().includes(q);
        const matchUnidad = String(item.unidad).toLowerCase().includes(q);
        const matchGrado = String(item.grado).toLowerCase().includes(q);
        const matchDesc = String(item.descripcion).toLowerCase().includes(q);

        if (!matchTitulo && !matchComp && !matchUnidad && !matchGrado && !matchDesc) {
          return false;
        }
      }

      return true;
    });
  }, [listaRecursos, categoria, filtroGrado, busqueda]);

  const cantContenidos = contenidos.length;
  const cantMinijuegos = minijuegos.length;
  const cantTotal = listaRecursos.length;

  const restablecerFiltros = () => {
    setCategoria('todos');
    setFiltroGrado('Todos');
    setBusqueda('');
  };

  return (
    <section className="space-y-8">
      {/* Encabezado */}
      <div>
        <h1 className="text-3xl font-display font-black text-ada-text">
          Recursos para tus clases
        </h1>
        <p className="text-ada-text-secondary mt-1">
          Explora los contenidos teóricos y minijuegos registrados en ADA para planificar tus lecciones.
        </p>
      </div>

      {/* Tarjetas de Resumen / Filtros de Categoría */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <button
          type="button"
          onClick={() => setCategoria('todos')}
          className={`text-left p-6 rounded-3xl border transition-all ${
            categoria === 'todos'
              ? 'bg-white border-ada-purple shadow-md ring-2 ring-ada-purple/20'
              : 'bg-white border-ada-bg-secondary hover:border-ada-purple/40 shadow-sm'
          }`}
        >
          <p className="text-xs font-display font-bold text-ada-text-secondary uppercase tracking-wider">
            Todos los Recursos
          </p>
          <p className="text-3xl font-display font-black text-ada-purple mt-2">
            {cantTotal}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setCategoria('contenidos')}
          className={`text-left p-6 rounded-3xl border transition-all ${
            categoria === 'contenidos'
              ? 'bg-white border-[#5B2DBD] shadow-md ring-2 ring-[#5B2DBD]/20'
              : 'bg-white border-ada-bg-secondary hover:border-[#5B2DBD]/40 shadow-sm'
          }`}
        >
          <p className="text-xs font-display font-bold text-ada-text-secondary uppercase tracking-wider">
            Contenidos Teóricos
          </p>
          <p className="text-3xl font-display font-black text-[#5B2DBD] mt-2">
            {cantContenidos}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setCategoria('minijuegos')}
          className={`text-left p-6 rounded-3xl border transition-all ${
            categoria === 'minijuegos'
              ? 'bg-white border-[#8A5A00] shadow-md ring-2 ring-[#8A5A00]/20'
              : 'bg-white border-ada-bg-secondary hover:border-[#8A5A00]/40 shadow-sm'
          }`}
        >
          <p className="text-xs font-display font-bold text-ada-text-secondary uppercase tracking-wider">
            Minijuegos Educativos
          </p>
          <p className="text-3xl font-display font-black text-[#8A5A00] mt-2">
            {cantMinijuegos}
          </p>
        </button>
      </div>

      {/* Barra de Filtros por Grado y Búsqueda */}
      <div className="bg-white border border-ada-bg-secondary rounded-3xl p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Selector de Grados */}
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
          <span className="text-sm font-display font-bold text-ada-text-secondary mr-2 shrink-0">
            Grado:
          </span>
          {[
            { id: 'Todos', label: 'Todos' },
            { id: '4', label: '4.º Grado' },
            { id: '5', label: '5.º Grado' },
            { id: '6', label: '6.º Grado' }
          ].map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setFiltroGrado(g.id)}
              className={`px-4 py-2 rounded-full text-xs font-display font-bold transition-all shrink-0 ${
                filtroGrado === g.id
                  ? 'bg-ada-purple text-white shadow-sm'
                  : 'bg-ada-bg text-ada-text-secondary hover:bg-ada-purple-disabled hover:text-ada-purple'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        {/* Input de Búsqueda */}
        <div className="w-full md:w-80">
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por tema, competencia o unidad..."
            className="w-full px-4 py-2.5 rounded-2xl border border-ada-bg-secondary text-sm focus:outline-none focus:border-ada-purple transition-all"
          />
        </div>
      </div>

      {/* Mensaje de Error */}
      {error && (
        <div className="p-4 bg-[#FDECEC] border border-[#F5C2C2] text-[#9F1F2D] rounded-2xl text-sm font-display font-bold">
          {error}
        </div>
      )}

      {/* Estado de Carga */}
      {cargando ? (
        <div className="py-16 text-center text-ada-text-secondary font-display font-bold">
          Cargando catálogo de recursos pedagógicos...
        </div>
      ) : recursosFiltrados.length === 0 ? (
        <div className="py-16 text-center bg-white border border-ada-bg-secondary rounded-3xl p-8 space-y-4">
          <div>
            <p className="text-lg font-display font-bold text-ada-text">
              No se encontraron recursos
            </p>
            <p className="text-sm text-ada-text-secondary mt-1">
              No hay elementos que coincidan con los filtros seleccionados.
            </p>
          </div>
          <button
            type="button"
            onClick={restablecerFiltros}
            className="px-6 py-2.5 rounded-full text-xs font-display font-bold bg-ada-purple text-white hover:bg-ada-purple-hover transition-all inline-block"
          >
            Restablecer todos los filtros
          </button>
        </div>
      ) : (
        /* Cuadrícula de Recursos */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recursosFiltrados.map((item) => (
            <TarjetaRecursoDocente
              key={item.id}
              recurso={item}
              onVerDetalle={() => setRecursoModal(item)}
            />
          ))}
        </div>
      )}

      {/* Modal de Detalle */}
      {recursoModal && (
        <ModalDetalleRecurso
          recurso={recursoModal}
          onCerrar={() => setRecursoModal(null)}
        />
      )}
    </section>
  );
}

/* Componente Tarjeta de Recurso Docente */
function TarjetaRecursoDocente({ recurso, onVerDetalle }) {
  const esContenido = recurso.tipo === 'contenido';

  const badgeEstilos = esContenido
    ? { bg: 'bg-[#ECEAFD]', text: 'text-[#5B2DBD]' }
    : { bg: 'bg-[#FFF4D6]', text: 'text-[#8A5A00]' };

  return (
    <article className="bg-white border border-ada-bg-secondary rounded-3xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
      <div>
        {/* Chips de tipo y grado */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <span className={`px-3 py-1 rounded-full text-xs font-display font-bold ${badgeEstilos.bg} ${badgeEstilos.text}`}>
            {recurso.tipoEtiqueta}
          </span>
          <span className="text-xs font-display font-bold text-ada-text-secondary">
            {recurso.grado}
          </span>
        </div>

        {/* Título */}
        <h3 className="text-lg font-display font-black text-ada-text mb-2 line-clamp-2">
          {recurso.titulo}
        </h3>

        {/* Unidad */}
        <p className="text-xs font-display font-bold text-ada-purple mb-3">
          {recurso.unidad}
        </p>

        {/* Competencia / Descripción preview */}
        <p className="text-sm font-body text-ada-text-secondary line-clamp-3 mb-4">
          {recurso.competencia}
        </p>
      </div>

      <div className="pt-4 border-t border-ada-bg-secondary flex items-center justify-between">
        {recurso.tipo === 'minijuego' ? (
          <span className="text-xs font-display font-bold text-[#8A5A00]">
            +{recurso.puntos} pts
          </span>
        ) : (
          <span className="text-xs font-display font-bold text-ada-text-secondary">
            Recurso Pedagógico
          </span>
        )}

        <button
          type="button"
          onClick={onVerDetalle}
          className="px-4 py-2 rounded-full text-xs font-display font-bold bg-ada-purple-disabled text-ada-purple hover:bg-ada-purple hover:text-white transition-all"
        >
          Ver lección
        </button>
      </div>
    </article>
  );
}

/* Modal Detalle de Recurso Pedagógico */
function ModalDetalleRecurso({ recurso, onCerrar }) {
  const esMinijuego = recurso.tipo === 'minijuego';

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl relative animate-in fade-in zoom-in-95 duration-150">
        {/* Cabecera modal */}
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <span className="px-3 py-1 rounded-full text-xs font-display font-bold bg-ada-purple-disabled text-ada-purple">
              {recurso.tipoEtiqueta}
            </span>
            <h2 className="text-2xl font-display font-black text-ada-text mt-3">
              {recurso.titulo}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            className="w-9 h-9 rounded-full bg-ada-bg text-ada-text-secondary hover:bg-ada-purple-disabled hover:text-ada-purple flex items-center justify-center font-bold transition-all shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Metadatos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-ada-bg rounded-2xl mb-6 text-xs font-display">
          <div>
            <span className="text-ada-text-secondary block">Grado:</span>
            <span className="font-bold text-ada-text">{recurso.grado}</span>
          </div>
          <div>
            <span className="text-ada-text-secondary block">Unidad Curricular:</span>
            <span className="font-bold text-ada-text">{recurso.unidad}</span>
          </div>
          <div className="sm:col-span-2">
            <span className="text-ada-text-secondary block">Competencia:</span>
            <span className="font-bold text-ada-text">{recurso.competencia}</span>
          </div>
        </div>

        {/* Detalle / Texto Teórico Completo */}
        <div className="space-y-4 mb-8">
          <h3 className="text-sm font-display font-bold text-ada-text uppercase tracking-wider">
            {esMinijuego ? 'Información del Minijuego' : 'Contenido y Guía Didáctica'}
          </h3>

          {esMinijuego ? (
            <div className="space-y-3 text-sm font-body text-ada-text">
              <p><strong>Mecánica del juego:</strong> {recurso.mecanica}</p>
              <p><strong>Recompensa de puntos:</strong> {recurso.puntos} puntos</p>
              {recurso.rutajuego && (
                <p><strong>Ruta interactiva:</strong> <code className="bg-ada-bg px-2 py-1 rounded text-xs">{recurso.rutajuego}</code></p>
              )}
            </div>
          ) : (
            <div className="text-sm font-body text-ada-text leading-relaxed whitespace-pre-wrap bg-ada-bg/50 p-5 rounded-2xl border border-ada-bg-secondary">
              {recurso.descripcion}
            </div>
          )}
        </div>

        {/* Botón de cierre */}
        <div className="flex justify-end pt-4 border-t border-ada-bg-secondary">
          <button
            type="button"
            onClick={onCerrar}
            className="px-6 py-2.5 rounded-full text-sm font-display font-bold bg-ada-purple text-white hover:bg-ada-purple-hover transition-all"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}


