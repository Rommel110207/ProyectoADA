import React, {
  useCallback,
  useEffect,
  useMemo,
  useState
} from 'react';

import { useNavigate } from 'react-router-dom';

import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import adiSaludando from '../assets/adi_saludando.svg';

import {
  obtenerUsuariosPendientes,
  aprobarUsuario,
  rechazarUsuario,
  obtenerDocentesAprobados,
  obtenerGruposConDocente,
  crearGrupo,
} from '../features/admin/adminService';

import {
  obtenerGrupos,
  obtenerGrados
} from '../features/catalog/catalogoService';

import {
  obtenerUsuarioActual
} from '../features/auth/authService';

import { supabase } from '../lib/supabaseClient';

import {
  limpiarTexto
} from '../utils/sanitizacion';



export default function PanelAdmin() {

  const navigate = useNavigate();


  /* ======================================================
     NAVEGACIÓN DEL PANEL
  ====================================================== */

  const [seccionActiva, setSeccionActiva] =
    useState('inicio');

  const [menuMovilAbierto, setMenuMovilAbierto] =
    useState(false);

  const [perfilAbierto, setPerfilAbierto] =
    useState(false);



  /* ======================================================
     DATOS GENERALES
  ====================================================== */

  const [pendientes, setPendientes] =
    useState([]);

  const [grupos, setGrupos] =
    useState([]);

  const [grados, setGrados] =
    useState([]);

  const [docentes, setDocentes] =
    useState([]);

  const [gruposConDocente, setGruposConDocente] =
    useState([]);



  /* ======================================================
     APROBACIÓN DE USUARIOS
  ====================================================== */

  const [seleccionGrupo, setSeleccionGrupo] =
    useState({});

  const [seleccionColegio, setSeleccionColegio] =
    useState({});

  const [procesando, setProcesando] =
    useState(null);



  /* ======================================================
     CREAR GRUPO
  ====================================================== */

  const [formGrupo, setFormGrupo] =
    useState({
      idGrado: '',
      nombre: '',
      idDocente: ''
    });

  const [creandoGrupo, setCreandoGrupo] =
    useState(false);

  const [errorGrupo, setErrorGrupo] =
    useState('');



  /* ======================================================
     ESTADO GENERAL
  ====================================================== */

  const [cargando, setCargando] =
    useState(true);

  const [error, setError] =
    useState('');



  /* ======================================================
     PERFIL ADMIN
  ====================================================== */

  const [adminUsuario, setAdminUsuario] =
    useState(null);



  /* ======================================================
     CARGAR DATOS
  ====================================================== */

  const cargarDatos = useCallback(async () => {

    setCargando(true);
    setError('');


    try {

      /* ---------------------------------------------------
         USUARIO AUTENTICADO
      --------------------------------------------------- */

      const {
        user,
        error: errorUsuario
      } =
        await obtenerUsuarioActual();


      if (errorUsuario) {
        throw errorUsuario;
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


      setAdminUsuario(user);



      /* ---------------------------------------------------
         CONSULTAS
      --------------------------------------------------- */

      const [
        resultUsuarios,
        resultGrupos,
        resultGrados,
        resultDocentes,
        resultGruposDocente
      ] =
        await Promise.allSettled([

          obtenerUsuariosPendientes(),

          obtenerGrupos(),

          obtenerGrados(),

          obtenerDocentesAprobados(),

          obtenerGruposConDocente()

        ]);


      const errores = [];


      /* ---------------------------------------------------
         SOLICITUDES
      --------------------------------------------------- */

      if (
        resultUsuarios.status ===
        'fulfilled'
      ) {

        setPendientes(
          Array.isArray(
            resultUsuarios.value
          )
            ? resultUsuarios.value
            : []
        );

      } else {

        errores.push(
          `Usuarios pendientes: ${
            resultUsuarios.reason?.message ||
            'Error desconocido'
          }`
        );

      }



      /* ---------------------------------------------------
         GRUPOS
      --------------------------------------------------- */

      if (
        resultGrupos.status ===
        'fulfilled'
      ) {

        setGrupos(
          Array.isArray(
            resultGrupos.value
          )
            ? resultGrupos.value
            : []
        );

      } else {

        errores.push(
          `Grupos: ${
            resultGrupos.reason?.message ||
            'Error desconocido'
          }`
        );

      }



      /* ---------------------------------------------------
         GRADOS
      --------------------------------------------------- */

      if (
        resultGrados.status ===
        'fulfilled'
      ) {

        setGrados(
          Array.isArray(
            resultGrados.value
          )
            ? resultGrados.value
            : []
        );

      } else {

        errores.push(
          `Grados: ${
            resultGrados.reason?.message ||
            'Error desconocido'
          }`
        );

      }



      /* ---------------------------------------------------
         DOCENTES
      --------------------------------------------------- */

      if (
        resultDocentes.status ===
        'fulfilled'
      ) {

        setDocentes(
          Array.isArray(
            resultDocentes.value
          )
            ? resultDocentes.value
            : []
        );

      } else {

        errores.push(
          `Docentes: ${
            resultDocentes.reason?.message ||
            'Error desconocido'
          }`
        );

      }



      /* ---------------------------------------------------
         GRUPOS CON DOCENTE
      --------------------------------------------------- */

      if (
        resultGruposDocente.status ===
        'fulfilled'
      ) {

        setGruposConDocente(
          Array.isArray(
            resultGruposDocente.value
          )
            ? resultGruposDocente.value
            : []
        );

      } else {

        errores.push(
          `Grupos/Docentes: ${
            resultGruposDocente.reason?.message ||
            'Error desconocido'
          }`
        );

      }



      if (
        errores.length > 0
      ) {

        setError(
          errores.join(' · ')
        );

      }


    } catch (err) {

      console.error(
        'Error cargando panel administrativo:',
        err
      );


      setError(
        err?.message ||
        'No se pudo cargar el panel administrativo.'
      );


    } finally {

      setCargando(false);

    }

  }, [navigate]);



  /* ======================================================
     CARGA INICIAL
  ====================================================== */

  useEffect(() => {

    cargarDatos();

  }, [cargarDatos]);



  /* ======================================================
     NOMBRE ADMIN
  ====================================================== */

  const nombreAdmin =

    adminUsuario
      ?.user_metadata
      ?.nombrecompleto ||

    adminUsuario
      ?.user_metadata
      ?.nombreCompleto ||

    adminUsuario
      ?.user_metadata
      ?.full_name ||

    adminUsuario
      ?.user_metadata
      ?.nombre ||

    adminUsuario
      ?.email
      ?.split('@')[0] ||

    'Administrador';


  const primerNombreAdmin =
    String(nombreAdmin)
      .trim()
      .split(/\s+/)[0];


  const inicialAdmin =
    primerNombreAdmin
      .charAt(0)
      .toUpperCase() ||
    'A';



  /* ======================================================
     NOMBRE DE DOCENTE
  ====================================================== */

  const nombreDocente = (
    idDocente
  ) => {

    const docente =
      docentes.find(
        (d) =>
          Number(d.iddocente) ===
          Number(idDocente)
      );


    return (
      docente?.nombre ||
      'Sin asignar'
    );

  };



  /* ======================================================
     NOMBRE DE GRADO
  ====================================================== */

  const nombreGrado = useCallback((
    idGrado
  ) => {

    const grado =
      grados.find(
        (g) =>
          Number(g.idgrado) ===
          Number(idGrado)
      );


    return (
      grado?.nombregrado ||
      `Grado ${idGrado}`
    );

  }, [grados]);



  /* ======================================================
     CREAR GRUPO
  ====================================================== */

  const handleCrearGrupo = async (
    e
  ) => {

    e.preventDefault();

    setErrorGrupo('');


    const nombreGrupoSeguro =
      limpiarTexto(formGrupo.nombre, 60);

    const idGradoNum =
      Number(formGrupo.idGrado);

    const idDocenteNum =
      Number(formGrupo.idDocente);


    if (
      !nombreGrupoSeguro ||
      !Number.isInteger(idGradoNum) ||
      !Number.isInteger(idDocenteNum)
    ) {

      setErrorGrupo(
        'Completa un grado, nombre de grupo válido y docente.'
      );

      return;
    }


    setCreandoGrupo(true);


    try {

      await crearGrupo({

          nombre: nombreGrupoSeguro,

          idGrado: idGradoNum,

          idDocente: idDocenteNum

        });


      /*
        Para evitar inconsistencias en pantalla,
        recargamos las colecciones después de crear.
      */

      setFormGrupo({
        idGrado: '',
        nombre: '',
        idDocente: ''
      });


      await cargarDatos();


    } catch (err) {

      console.error(
        'Error creando grupo:',
        err
      );


      setErrorGrupo(
        err?.message ||
        'No se pudo crear el grupo.'
      );


    } finally {

      setCreandoGrupo(false);

    }

  };



  /* ======================================================
     APROBAR USUARIO
  ====================================================== */

  const handleAprobar = async (
    usuario
  ) => {

    setError('');

    setProcesando(
      usuario.idusuario
    );


    try {

      if (
        usuario.tipousuario ===
        'ESTUDIANTE'
      ) {

        const idGrupo =
          seleccionGrupo[
            usuario.idusuario
          ];


        if (!idGrupo) {

          throw new Error(
            'Selecciona un grupo antes de aprobar.'
          );

        }


        await aprobarUsuario(
          usuario.idusuario,
          'ESTUDIANTE',
          {
            idGrupo:
              Number(idGrupo)
          }
        );


      } else {

        const colegio =
          seleccionColegio[
            usuario.idusuario
          ] || '';


        await aprobarUsuario(
          usuario.idusuario,
          'DOCENTE',
          {
            colegio
          }
        );

      }


      setPendientes(
        (prev) =>
          prev.filter(
            (u) =>
              u.idusuario !==
              usuario.idusuario
          )
      );


      /*
        Recargar para actualizar docentes y grupos
        cuando corresponda.
      */

      await cargarDatos();


    } catch (err) {

      console.error(
        'Error aprobando usuario:',
        err
      );


      setError(
        err?.message ||
        'No se pudo aprobar el usuario.'
      );


    } finally {

      setProcesando(null);

    }

  };



  /* ======================================================
     RECHAZAR USUARIO
  ====================================================== */

  const handleRechazar = async (
    usuario
  ) => {

    const confirmar =
      window.confirm(
        `¿Rechazar la solicitud de ${usuario.nombre}? Esta acción no se puede deshacer.`
      );


    if (!confirmar) {
      return;
    }


    setError('');

    setProcesando(
      usuario.idusuario
    );


    try {

      await rechazarUsuario(
        usuario.idusuario
      );


      setPendientes(
        (prev) =>
          prev.filter(
            (u) =>
              u.idusuario !==
              usuario.idusuario
          )
      );


    } catch (err) {

      console.error(
        'Error rechazando usuario:',
        err
      );


      setError(
        err?.message ||
        'No se pudo rechazar el usuario.'
      );


    } finally {

      setProcesando(null);

    }

  };



  /* ======================================================
     CERRAR SESIÓN
  ====================================================== */

  const handleCerrarSesion =
    async () => {

      await supabase.auth.signOut();

      navigate(
        '/seleccionAcceso'
      );

    };



  /* ======================================================
     CAMBIAR SECCIÓN
  ====================================================== */

  const cambiarSeccion = (
    seccion
  ) => {

    setSeccionActiva(
      seccion
    );

    setMenuMovilAbierto(
      false
    );

  };



  /* ======================================================
     RESÚMENES PARA INICIO
  ====================================================== */

  const solicitudesPendientes =
    pendientes.length;


  const docentesAprobados =
    docentes.length;


  const gruposActivos =
    gruposConDocente.length;



  const solicitudesEstudiante =
    pendientes.filter(
      (u) =>
        u.tipousuario ===
        'ESTUDIANTE'
    ).length;


  const solicitudesDocente =
    pendientes.filter(
      (u) =>
        u.tipousuario ===
        'DOCENTE'
    ).length;



  /* ======================================================
     GRUPOS POR GRADO
  ====================================================== */

  const gruposPorGrado =
    useMemo(() => {

      const mapa = {};


      gruposConDocente.forEach(
        (grupo) => {

          const nombre =
            nombreGrado(
              grupo.idgrado
            );


          if (!mapa[nombre]) {

            mapa[nombre] = 0;

          }


          mapa[nombre] += 1;

        }
      );


      return Object.entries(mapa);

    }, [
      gruposConDocente,
      nombreGrado
    ]);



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
          HEADER SUPERIOR
      ================================================== */}

      <header
        className="
          fixed
          top-0
          left-0
          right-0
          z-50

          h-20

          bg-white

          border-b
          border-ada-bg-secondary

          shadow-sm
        "
      >

        <div
          className="
            h-full

            flex
            items-center
          "
        >


          {/* LOGO */}

          <div
            className="
              w-64

              h-full

              px-7

              flex
              items-center

              border-r
              border-ada-bg-secondary

              shrink-0
            "
          >

            <img
              src={logoHorizontal}
              alt="ADA Logo"
              className="
                h-10
                w-auto
                object-contain
              "
            />

          </div>



          {/* CABECERA DERECHA */}

          <div
            className="
              flex-1

              px-6
              md:px-8

              flex
              items-center
              justify-between
            "
          >


            <div
              className="
                flex
                items-center
                gap-4
              "
            >

              {/* HAMBURGUESA */}

              <button
                type="button"

                onClick={() =>
                  setMenuMovilAbierto(
                    (actual) =>
                      !actual
                  )
                }

                className="
                  lg:hidden

                  w-10
                  h-10

                  rounded-xl

                  flex
                  items-center
                  justify-center

                  text-ada-purple

                  hover:bg-ada-purple-disabled
                "
              >

                <MenuIcon />

              </button>


              <span
                className="
                  font-display
                  font-bold
                  text-ada-purple

                  hidden
                  sm:block
                "
              >
                Panel administrativo
              </span>

            </div>



            {/* PERFIL */}

            <div
              className="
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

                  group
                "
              >

                <div
                  className="
                    w-11
                    h-11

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
                  {inicialAdmin}
                </div>


                <div
                  className="
                    hidden
                    md:block
                    text-left
                  "
                >

                  <p
                    className="
                      text-sm
                      font-display
                      font-bold
                      text-ada-text
                    "
                  >
                    {primerNombreAdmin}
                  </p>


                  <p
                    className="
                      text-xs
                      text-ada-text-secondary
                    "
                  >
                    Administrador
                  </p>

                </div>


                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  className="
                    hidden
                    md:block
                    w-4
                    h-4

                    text-ada-text-secondary
                  "
                >

                  <path
                    d="M6 9l6 6 6-6"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                </svg>

              </button>



              {/* DROPDOWN */}

              {perfilAbierto && (

                <div
                  className="
                    absolute

                    top-14
                    right-0

                    w-64

                    bg-white

                    border
                    border-ada-bg-secondary

                    rounded-2xl

                    shadow-lg

                    p-2
                  "
                >

                  <div
                    className="
                      px-4
                      py-3

                      border-b
                      border-ada-bg-secondary
                    "
                  >

                    <p
                      className="
                        text-sm
                        font-display
                        font-bold
                        text-ada-text
                      "
                    >
                      {nombreAdmin}
                    </p>


                    <p
                      className="
                        text-xs
                        text-ada-text-secondary
                        mt-1
                        truncate
                      "
                    >
                      {adminUsuario?.email}
                    </p>

                  </div>


                  <button
                    type="button"
                    onClick={
                      cargarDatos
                    }
                    className="
                      w-full

                      px-4
                      py-3

                      text-left

                      rounded-xl

                      text-sm
                      font-display
                      font-bold

                      text-ada-text-secondary

                      hover:bg-ada-bg
                      hover:text-ada-purple
                    "
                  >
                    Actualizar información
                  </button>


                  <button
                    type="button"
                    onClick={
                      handleCerrarSesion
                    }
                    className="
                      w-full

                      px-4
                      py-3

                      text-left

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

          </div>

        </div>

      </header>



      {/* ==================================================
          SIDEBAR DESKTOP
      ================================================== */}

      <aside
        className="
          hidden
          lg:flex

          fixed

          top-20
          bottom-0
          left-0

          w-64

          bg-white

          border-r
          border-ada-bg-secondary

          flex-col

          z-40
        "
      >

        <SidebarContenido
          seccionActiva={
            seccionActiva
          }

          cambiarSeccion={
            cambiarSeccion
          }

          cerrarSesion={
            handleCerrarSesion
          }

          pendientes={
            solicitudesPendientes
          }
        />

      </aside>



      {/* ==================================================
          SIDEBAR MOBILE
      ================================================== */}

      {menuMovilAbierto && (

        <>

          <button
            type="button"

            aria-label="Cerrar menú"

            onClick={() =>
              setMenuMovilAbierto(false)
            }

            className="
              fixed
              inset-0

              top-20

              bg-black/20

              z-40
              lg:hidden
            "
          />


          <aside
            className="
              fixed

              top-20
              bottom-0
              left-0

              w-72

              bg-white

              border-r
              border-ada-bg-secondary

              shadow-xl

              z-50

              lg:hidden
            "
          >

            <SidebarContenido
              seccionActiva={
                seccionActiva
              }

              cambiarSeccion={
                cambiarSeccion
              }

              cerrarSesion={
                handleCerrarSesion
              }

              pendientes={
                solicitudesPendientes
              }
            />

          </aside>

        </>

      )}



      {/* ==================================================
          CONTENIDO CENTRAL
      ================================================== */}

      <main
        className="
          pt-20

          lg:pl-64

          min-h-screen
        "
      >

        <div
          className="
            max-w-[1500px]

            mx-auto

            px-6
            md:px-10

            py-10
          "
        >


          {/* ERROR GENERAL */}

          {error && (

            <MensajeError
              mensaje={error}
            />

          )}



          {/* =================================================
              INICIO
          ================================================= */}

          {seccionActiva === 'inicio' && (

            <VistaInicio
              cargando={
                cargando
              }

              primerNombreAdmin={
                primerNombreAdmin
              }

              solicitudesPendientes={
                solicitudesPendientes
              }

              solicitudesEstudiante={
                solicitudesEstudiante
              }

              solicitudesDocente={
                solicitudesDocente
              }

              docentesAprobados={
                docentesAprobados
              }

              gruposActivos={
                gruposActivos
              }

              gruposPorGrado={
                gruposPorGrado
              }

              cambiarSeccion={
                cambiarSeccion
              }
            />

          )}



          {/* =================================================
              SOLICITUDES
          ================================================= */}

          {seccionActiva ===
            'solicitudes' && (

            <VistaSolicitudes
              cargando={
                cargando
              }

              pendientes={
                pendientes
              }

              grupos={
                grupos
              }

              seleccionGrupo={
                seleccionGrupo
              }

              setSeleccionGrupo={
                setSeleccionGrupo
              }

              seleccionColegio={
                seleccionColegio
              }

              setSeleccionColegio={
                setSeleccionColegio
              }

              procesando={
                procesando
              }

              handleAprobar={
                handleAprobar
              }

              handleRechazar={
                handleRechazar
              }
            />

          )}



          {/* =================================================
              CUENTAS
          ================================================= */}

          {seccionActiva ===
            'cuentas' && (

            <VistaCuentas
              docentes={
                docentes
              }
            />

          )}



          {/* =================================================
              CONTENIDO CURRICULAR
          ================================================= */}

          {seccionActiva ===
            'contenido' && (

            <VistaModuloPendiente
              titulo="Contenido curricular"
              subtitulo="Gestión educativa"
              descripcion="Este espacio estará destinado a crear, editar y organizar los contenidos educativos de ADA por grado y unidad."
              tipo="contenido"
            />

          )}



          {/* =================================================
              MINIJUEGOS
          ================================================= */}

          {seccionActiva ===
            'minijuegos' && (

            <VistaModuloPendiente
              titulo="Gestión de minijuegos"
              subtitulo="Experiencias interactivas"
              descripcion="Desde aquí podrás administrar los minijuegos asociados a los contenidos educativos."
              tipo="juego"
            />

          )}



          {/* =================================================
              GRUPOS
          ================================================= */}

          {seccionActiva ===
            'grupos' && (

            <VistaGrupos
              grados={
                grados
              }

              docentes={
                docentes
              }

              gruposConDocente={
                gruposConDocente
              }

              formGrupo={
                formGrupo
              }

              setFormGrupo={
                setFormGrupo
              }

              creandoGrupo={
                creandoGrupo
              }

              errorGrupo={
                errorGrupo
              }

              handleCrearGrupo={
                handleCrearGrupo
              }

              nombreDocente={
                nombreDocente
              }

              nombreGrado={
                nombreGrado
              }
            />

          )}



          {/* =================================================
              AUDITORÍA
          ================================================= */}

          {seccionActiva ===
            'auditoria' && (

            <VistaAuditoria
              navigate={
                navigate
              }
            />

          )}

        </div>

      </main>

    </div>

  );

}



/* =========================================================
   SIDEBAR
========================================================= */

function SidebarContenido({
  seccionActiva,
  cambiarSeccion,
  cerrarSesion,
  pendientes
}) {

  return (

    <div
      className="
        h-full

        flex
        flex-col

        p-5
      "
    >

      <p
        className="
          px-3

          mb-4

          text-xs
          font-display
          font-black

          text-ada-purple

          uppercase
          tracking-wider
        "
      >
        Administración
      </p>



      <nav
        className="
          flex
          flex-col
          gap-2
        "
      >

        <SidebarButton
          activo={
            seccionActiva ===
            'inicio'
          }
          onClick={() =>
            cambiarSeccion(
              'inicio'
            )
          }
          icono="inicio"
        >
          Inicio
        </SidebarButton>


        <SidebarButton
          activo={
            seccionActiva ===
            'solicitudes'
          }
          onClick={() =>
            cambiarSeccion(
              'solicitudes'
            )
          }
          icono="solicitudes"
          contador={
            pendientes
          }
        >
          Solicitudes
        </SidebarButton>


        <SidebarButton
          activo={
            seccionActiva ===
            'cuentas'
          }
          onClick={() =>
            cambiarSeccion(
              'cuentas'
            )
          }
          icono="usuarios"
        >
          Cuentas activas
        </SidebarButton>


        <SidebarButton
          activo={
            seccionActiva ===
            'contenido'
          }
          onClick={() =>
            cambiarSeccion(
              'contenido'
            )
          }
          icono="contenido"
        >
          Contenido curricular
        </SidebarButton>


        <SidebarButton
          activo={
            seccionActiva ===
            'minijuegos'
          }
          onClick={() =>
            cambiarSeccion(
              'minijuegos'
            )
          }
          icono="juego"
        >
          Minijuegos
        </SidebarButton>


        <SidebarButton
          activo={
            seccionActiva ===
            'grupos'
          }
          onClick={() =>
            cambiarSeccion(
              'grupos'
            )
          }
          icono="grupos"
        >
          Grupos
        </SidebarButton>


        <SidebarButton
          activo={
            seccionActiva ===
            'auditoria'
          }
          onClick={() =>
            cambiarSeccion(
              'auditoria'
            )
          }
          icono="auditoria"
        >
          Auditoría
        </SidebarButton>

      </nav>



      <div
        className="
          mt-auto

          pt-5

          border-t
          border-ada-bg-secondary
        "
      >

        <button
          type="button"
          onClick={
            cerrarSesion
          }
          className="
            w-full

            flex
            items-center
            gap-3

            px-4
            py-3

            rounded-xl

            border
            border-ada-purple/30

            text-sm
            font-display
            font-bold

            text-ada-purple

            hover:bg-ada-purple-disabled

            transition-colors
          "
        >

          <IconoCerrarSesion />

          Cerrar sesión

        </button>

      </div>

    </div>

  );

}



/* =========================================================
   BOTÓN SIDEBAR
========================================================= */

function SidebarButton({
  activo,
  onClick,
  icono,
  contador,
  children
}) {

  return (

    <button
      type="button"
      onClick={onClick}
      className={`
        relative

        w-full

        flex
        items-center
        gap-3

        px-4
        py-3

        rounded-xl

        text-left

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

      {activo && (

        <span
          className="
            absolute
            -left-1

            w-1
            h-8

            rounded-full

            bg-ada-purple
          "
        />

      )}


      <SidebarIcon
        tipo={icono}
      />


      <span
        className="
          flex-1
        "
      >
        {children}
      </span>


      {contador > 0 && (

        <span
          className="
            min-w-6
            h-6

            px-2

            rounded-full

            bg-ada-purple
            text-white

            flex
            items-center
            justify-center

            text-[10px]
            font-black
          "
        >
          {contador}
        </span>

      )}

    </button>

  );

}



/* =========================================================
   INICIO ADMIN
========================================================= */

function VistaInicio({
  cargando,
  primerNombreAdmin,
  solicitudesPendientes,
  solicitudesEstudiante,
  solicitudesDocente,
  docentesAprobados,
  gruposActivos,
  gruposPorGrado,
  cambiarSeccion
}) {

  return (

    <>

      {/* HERO */}

      <section
        className="
          relative

          min-h-[180px]

          mb-8

          overflow-hidden

          rounded-3xl

          bg-gradient-to-r
          from-white
          to-ada-purple-disabled

          border
          border-ada-bg-secondary

          px-7
          md:px-10
          py-8
        "
      >

        <div
          className="
            relative
            z-10

            max-w-2xl
          "
        >

          <p
            className="
              text-sm
              font-display
              font-bold
              text-ada-purple

              mb-2
            "
          >
            Panel administrativo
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
            ¡Bienvenido, {primerNombreAdmin}!
          </h1>


          <p
            className="
              mt-3

              text-ada-text-secondary

              max-w-xl
            "
          >
            Desde aquí puedes gestionar usuarios, grupos y los distintos módulos de la plataforma ADA.
          </p>

        </div>


        <img
          src={adiSaludando}
          alt="Adi saludando"
          className="
            hidden
            md:block

            absolute

            right-10
            -bottom-10

            w-52
            h-auto

            object-contain

            drop-shadow-md
          "
        />

      </section>



      {/* TARJETAS */}

      <section
        className="
          grid
          grid-cols-1
          md:grid-cols-2
          xl:grid-cols-3

          gap-6
        "
      >

        <DashboardCard
          titulo="Bandeja de solicitudes"
          descripcion="Revisa y gestiona las solicitudes enviadas por estudiantes y docentes."
          numero={
            cargando
              ? '...'
              : solicitudesPendientes
          }
          etiquetaNumero="Solicitudes pendientes"
          tipo="solicitudes"
          boton="Ir a solicitudes"
          onClick={() =>
            cambiarSeccion(
              'solicitudes'
            )
          }
        >

          <FilaResumen
            label="Estudiantes"
            valor={
              solicitudesEstudiante
            }
          />

          <FilaResumen
            label="Docentes"
            valor={
              solicitudesDocente
            }
          />

        </DashboardCard>



        <DashboardCard
          titulo="Docentes aprobados"
          descripcion="Consulta las cuentas docentes que ya tienen acceso a la plataforma."
          numero={
            cargando
              ? '...'
              : docentesAprobados
          }
          etiquetaNumero="Docentes activos"
          tipo="usuarios"
          boton="Gestionar cuentas"
          onClick={() =>
            cambiarSeccion(
              'cuentas'
            )
          }
        >

          <FilaResumen
            label="Estado"
            valor="Aprobados"
          />

        </DashboardCard>



        <DashboardCard
          titulo="Contenido curricular"
          descripcion="Espacio destinado a organizar los contenidos educativos por grado y unidad."
          numero="—"
          etiquetaNumero="Módulo curricular"
          tipo="contenido"
          boton="Ver módulo"
          onClick={() =>
            cambiarSeccion(
              'contenido'
            )
          }
        />



        <DashboardCard
          titulo="Minijuegos"
          descripcion="Administra las experiencias interactivas vinculadas al aprendizaje."
          numero="—"
          etiquetaNumero="Módulo interactivo"
          tipo="juego"
          boton="Ver módulo"
          onClick={() =>
            cambiarSeccion(
              'minijuegos'
            )
          }
        />



        <DashboardCard
          titulo="Gestión de grupos"
          descripcion="Organiza grupos, grados y docentes dentro de la plataforma."
          numero={
            cargando
              ? '...'
              : gruposActivos
          }
          etiquetaNumero="Grupos creados"
          tipo="grupos"
          boton="Gestionar grupos"
          onClick={() =>
            cambiarSeccion(
              'grupos'
            )
          }
        >

          {gruposPorGrado
            .slice(0, 4)
            .map(
              ([grado, cantidad]) => (

                <FilaResumen
                  key={grado}
                  label={grado}
                  valor={cantidad}
                />

              )
            )}

        </DashboardCard>



        <DashboardCard
          titulo="Panel de auditoría"
          descripcion="Consulta los registros de actividad de la plataforma. Este panel es de solo lectura."
          numero="—"
          etiquetaNumero="Auditoría"
          tipo="auditoria"
          boton="Ver auditoría"
          onClick={() =>
            cambiarSeccion(
              'auditoria'
            )
          }
        />

      </section>

    </>

  );

}



/* =========================================================
   TARJETA DASHBOARD
========================================================= */

function DashboardCard({
  titulo,
  descripcion,
  numero,
  etiquetaNumero,
  tipo,
  boton,
  onClick,
  children
}) {

  return (

    <article
      className="
        min-h-[320px]

        bg-white

        border
        border-ada-bg-secondary

        rounded-3xl

        p-6

        shadow-sm

        flex
        flex-col
      "
    >

      <div
        className="
          flex
          items-start
          gap-4
        "
      >

        <div
          className="
            w-14
            h-14

            rounded-2xl

            bg-ada-purple-disabled
            text-ada-purple

            flex
            items-center
            justify-center

            shrink-0
          "
        >

          <SidebarIcon
            tipo={tipo}
            grande
          />

        </div>


        <div>

          <h2
            className="
              text-lg

              font-display
              font-black

              text-ada-text
            "
          >
            {titulo}
          </h2>


          <p
            className="
              text-sm
              text-ada-text-secondary

              leading-relaxed

              mt-1
            "
          >
            {descripcion}
          </p>

        </div>

      </div>



      <div
        className="
          text-center

          my-6
        "
      >

        <p
          className="
            text-4xl

            font-display
            font-black

            text-ada-purple
          "
        >
          {numero}
        </p>


        <p
          className="
            text-xs
            text-ada-text-secondary

            font-medium

            mt-1
          "
        >
          {etiquetaNumero}
        </p>

      </div>



      {children && (

        <div
          className="
            space-y-2

            mb-6
          "
        >
          {children}
        </div>

      )}



      <button
        type="button"
        onClick={onClick}
        className="
          mt-auto

          w-full

          py-2.5

          rounded-xl

          border
          border-ada-purple

          text-ada-purple

          text-sm
          font-display
          font-bold

          hover:bg-ada-purple
          hover:text-white

          transition-colors
        "
      >
        {boton}
      </button>

    </article>

  );

}



/* =========================================================
   FILA RESUMEN
========================================================= */

function FilaResumen({
  label,
  valor
}) {

  return (

    <div
      className="
        flex
        justify-between

        gap-4

        text-xs
      "
    >

      <span
        className="
          text-ada-text-secondary
        "
      >
        {label}
      </span>


      <span
        className="
          font-display
          font-bold

          text-ada-text
        "
      >
        {valor}
      </span>

    </div>

  );

}



/* =========================================================
   SOLICITUDES
========================================================= */

function VistaSolicitudes({
  cargando,
  pendientes,
  grupos,
  seleccionGrupo,
  setSeleccionGrupo,
  seleccionColegio,
  setSeleccionColegio,
  procesando,
  handleAprobar,
  handleRechazar
}) {

  return (

    <>

      <EncabezadoSeccion
        eyebrow="Administración"
        titulo="Solicitudes de cuentas"
        descripcion="Aprueba o rechaza las solicitudes pendientes de estudiantes y docentes."
      />



      <section
        className="
          bg-white

          border
          border-ada-bg-secondary

          rounded-3xl

          shadow-sm

          overflow-hidden
        "
      >

        {cargando ? (

          <EstadoCargando
            texto="Cargando solicitudes..."
          />

        ) : pendientes.length === 0 ? (

          <EstadoVacio
            titulo="No hay cuentas pendientes de aprobación."
            descripcion="Todo está al día."
          />

        ) : (

          <div
            className="
              overflow-x-auto
            "
          >

            <table
              className="
                w-full
                min-w-[900px]

                text-left
                border-collapse
              "
            >

              <thead>

                <tr
                  className="
                    bg-ada-bg

                    border-b
                    border-ada-bg-secondary

                    text-xs
                    font-display
                    uppercase
                    tracking-wider

                    text-ada-text-secondary
                  "
                >

                  <th className="p-5">
                    Nombre
                  </th>

                  <th className="p-5">
                    Tipo
                  </th>

                  <th className="p-5">
                    Datos requeridos
                  </th>

                  <th className="p-5 text-right">
                    Acción
                  </th>

                </tr>

              </thead>


              <tbody
                className="
                  divide-y
                  divide-ada-bg-secondary
                "
              >

                {pendientes.map(
                  (usuario) => (

                    <tr
                      key={
                        usuario.idusuario
                      }
                      className="
                        hover:bg-ada-bg
                        transition-colors
                      "
                    >

                      <td className="p-5">

                        <p
                          className="
                            font-display
                            font-bold
                          "
                        >
                          {usuario.nombre}
                        </p>

                      </td>


                      <td className="p-5">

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
                          {usuario.tipousuario}
                        </span>

                      </td>


                      <td className="p-5">

                        {usuario.tipousuario ===
                        'ESTUDIANTE' ? (

                          <select
                            value={
                              seleccionGrupo[
                                usuario.idusuario
                              ] || ''
                            }

                            onChange={
                              (e) =>
                                setSeleccionGrupo(
                                  (prev) => ({
                                    ...prev,

                                    [usuario.idusuario]:
                                      e.target.value
                                  })
                                )
                            }

                            className="
                              w-full
                              max-w-xs

                              border
                              border-ada-bg-secondary

                              rounded-xl

                              px-4
                              py-2.5

                              text-sm

                              focus:outline-none
                              focus:border-ada-purple
                            "
                          >

                            <option value="">
                              Selecciona un grupo...
                            </option>


                            {grupos.map(
                              (grupo) => (

                                <option
                                  key={
                                    grupo.idgrupo
                                  }
                                  value={
                                    grupo.idgrupo
                                  }
                                >
                                  {grupo.nombre}
                                </option>

                              )
                            )}

                          </select>

                        ) : (

                          <input
                            type="text"

                            value={
                              seleccionColegio[
                                usuario.idusuario
                              ] || ''
                            }

                            onChange={
                              (e) =>
                                setSeleccionColegio(
                                  (prev) => ({
                                    ...prev,

                                    [usuario.idusuario]:
                                      e.target.value
                                  })
                                )
                            }

                            placeholder="Colegio (opcional)"

                            className="
                              w-full
                              max-w-xs

                              border
                              border-ada-bg-secondary

                              rounded-xl

                              px-4
                              py-2.5

                              text-sm

                              focus:outline-none
                              focus:border-ada-purple
                            "
                          />

                        )}

                      </td>


                      <td className="p-5">

                        <div
                          className="
                            flex
                            justify-end
                            gap-3
                          "
                        >

                          <button
                            type="button"

                            disabled={
                              procesando ===
                              usuario.idusuario
                            }

                            onClick={() =>
                              handleRechazar(
                                usuario
                              )
                            }

                            className="
                              px-4
                              py-2.5

                              border
                              border-[#C9363E]/30

                              rounded-xl

                              text-xs
                              font-display
                              font-bold

                              text-[#C9363E]

                              hover:bg-[#FDECEC]

                              disabled:opacity-50
                            "
                          >
                            Rechazar
                          </button>


                          <button
                            type="button"

                            disabled={
                              procesando ===
                              usuario.idusuario
                            }

                            onClick={() =>
                              handleAprobar(
                                usuario
                              )
                            }

                            className="
                              min-w-24

                              px-4
                              py-2.5

                              rounded-xl

                              bg-ada-purple
                              text-white

                              text-xs
                              font-display
                              font-bold

                              hover:bg-ada-purple-hover

                              disabled:opacity-50
                            "
                          >

                            {procesando ===
                            usuario.idusuario
                              ? 'Procesando...'
                              : 'Aprobar'}

                          </button>

                        </div>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

      </section>

    </>

  );

}



/* =========================================================
   CUENTAS ACTIVAS
========================================================= */

function VistaCuentas({
  docentes
}) {

  return (

    <>

      <EncabezadoSeccion
        eyebrow="Usuarios"
        titulo="Cuentas activas"
        descripcion="Actualmente esta vista muestra los docentes aprobados disponibles en tu configuración administrativa."
      />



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

        <div
          className="
            flex
            items-center
            justify-between

            mb-6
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
              Docentes aprobados
            </h2>


            <p
              className="
                text-sm
                text-ada-text-secondary
                mt-1
              "
            >
              {docentes.length} cuentas docentes
            </p>

          </div>

        </div>



        {docentes.length === 0 ? (

          <EstadoVacio
            titulo="No hay docentes aprobados."
            descripcion="Cuando se aprueben cuentas docentes aparecerán aquí."
          />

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

            {docentes.map(
              (docente) => {

                const inicial =
                  String(
                    docente.nombre ||
                    'D'
                  )
                    .trim()
                    .charAt(0)
                    .toUpperCase();


                return (

                  <article
                    key={
                      docente.iddocente
                    }
                    className="
                      border
                      border-ada-bg-secondary

                      rounded-2xl

                      p-5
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
                          w-12
                          h-12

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
                        {inicial}
                      </div>


                      <div
                        className="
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
                          {docente.nombre}
                        </h3>


                        <p
                          className="
                            text-xs
                            text-ada-text-secondary

                            truncate
                          "
                        >
                          {docente.correo}
                        </p>

                      </div>

                    </div>

                  </article>

                );

              }
            )}

          </div>

        )}

      </section>

    </>

  );

}



/* =========================================================
   GRUPOS
========================================================= */

function VistaGrupos({
  grados,
  docentes,
  gruposConDocente,
  formGrupo,
  setFormGrupo,
  creandoGrupo,
  errorGrupo,
  handleCrearGrupo,
  nombreDocente,
  nombreGrado
}) {

  return (

    <>

      <EncabezadoSeccion
        eyebrow="Organización académica"
        titulo="Gestión de grupos"
        descripcion="Crea grupos por grado y asígnalos a los docentes aprobados."
      />



      {errorGrupo && (

        <MensajeError
          mensaje={
            errorGrupo
          }
        />

      )}



      {/* CREAR */}

      <section
        className="
          bg-white

          border
          border-ada-bg-secondary

          rounded-3xl

          p-6
          md:p-8

          shadow-sm

          mb-7
        "
      >

        <h2
          className="
            text-xl
            font-display
            font-black
          "
        >
          Crear nuevo grupo
        </h2>


        <p
          className="
            text-sm
            text-ada-text-secondary

            mt-1
            mb-6
          "
        >
          Selecciona el grado, escribe el nombre del grupo y elige al docente responsable.
        </p>



        <form
          onSubmit={
            handleCrearGrupo
          }
          className="
            grid
            grid-cols-1
            md:grid-cols-2
            xl:grid-cols-4

            gap-3
          "
        >

          <select
            value={
              formGrupo.idGrado
            }

            onChange={
              (e) =>
                setFormGrupo(
                  (prev) => ({
                    ...prev,

                    idGrado:
                      e.target.value
                  })
                )
            }

            className="
              border
              border-ada-bg-secondary

              rounded-xl

              px-4
              py-3

              text-sm

              bg-white

              focus:outline-none
              focus:border-ada-purple
            "
          >

            <option value="">
              Grado...
            </option>


            {grados.map(
              (grado) => (

                <option
                  key={
                    grado.idgrado
                  }
                  value={
                    grado.idgrado
                  }
                >
                  {grado.nombregrado}
                </option>

              )
            )}

          </select>



          <input
            type="text"

            value={
              formGrupo.nombre
            }

            onChange={
              (e) =>
                setFormGrupo(
                  (prev) => ({
                    ...prev,

                    nombre:
                      e.target.value
                  })
                )
            }

            placeholder="Nombre del grupo (ej. Sexto B)"

            className="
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
            value={
              formGrupo.idDocente
            }

            onChange={
              (e) =>
                setFormGrupo(
                  (prev) => ({
                    ...prev,

                    idDocente:
                      e.target.value
                  })
                )
            }

            className="
              border
              border-ada-bg-secondary

              rounded-xl

              px-4
              py-3

              text-sm

              bg-white

              focus:outline-none
              focus:border-ada-purple
            "
          >

            <option value="">
              Docente...
            </option>


            {docentes.map(
              (docente) => (

                <option
                  key={
                    docente.iddocente
                  }
                  value={
                    docente.iddocente
                  }
                >

                  {docente.nombre}

                  {docente.correo
                    ? ` — ${docente.correo}`
                    : ''}

                </option>

              )
            )}

          </select>



          <button
            type="submit"

            disabled={
              creandoGrupo
            }

            className="
              rounded-xl

              bg-ada-purple
              text-white

              font-display
              font-bold

              text-sm

              hover:bg-ada-purple-hover

              disabled:opacity-50
            "
          >

            {creandoGrupo
              ? 'Creando...'
              : 'Crear grupo'}

          </button>

        </form>

      </section>



      {/* LISTADO */}

      <section
        className="
          bg-white

          border
          border-ada-bg-secondary

          rounded-3xl

          shadow-sm

          overflow-hidden
        "
      >

        <div
          className="
            px-6
            md:px-8

            py-6

            border-b
            border-ada-bg-secondary
          "
        >

          <h2
            className="
              text-xl
              font-display
              font-black
            "
          >
            Grupos creados
          </h2>


          <p
            className="
              text-sm
              text-ada-text-secondary
              mt-1
            "
          >
            {gruposConDocente.length} grupos registrados
          </p>

        </div>



        <div
          className="
            overflow-x-auto
          "
        >

          <table
            className="
              w-full
              min-w-[750px]

              text-left
              text-sm
            "
          >

            <thead>

              <tr
                className="
                  bg-ada-bg

                  text-xs
                  font-display
                  uppercase
                  tracking-wider

                  text-ada-text-secondary
                "
              >

                <th className="p-4">
                  Grupo
                </th>

                <th className="p-4">
                  Grado
                </th>

                <th className="p-4">
                  Docente
                </th>

                <th className="p-4">
                  Código
                </th>

              </tr>

            </thead>


            <tbody
              className="
                divide-y
                divide-ada-bg-secondary
              "
            >

              {gruposConDocente.length ===
              0 ? (

                <tr>

                  <td
                    colSpan="4"
                    className="
                      p-10

                      text-center
                      text-ada-text-secondary
                    "
                  >
                    Aún no hay grupos creados.
                  </td>

                </tr>

              ) : (

                gruposConDocente.map(
                  (grupo) => (

                    <tr
                      key={
                        grupo.idgrupo
                      }
                      className="
                        hover:bg-ada-bg
                      "
                    >

                      <td
                        className="
                          p-4

                          font-display
                          font-bold
                        "
                      >
                        {grupo.nombre}
                      </td>


                      <td
                        className="
                          p-4
                          text-ada-text-secondary
                        "
                      >
                        {nombreGrado(
                          grupo.idgrado
                        )}
                      </td>


                      <td
                        className="
                          p-4
                          text-ada-text-secondary
                        "
                      >

                        {grupo.iddocente
                          ? nombreDocente(
                              grupo.iddocente
                            )
                          : (
                            <span
                              className="
                                text-[#8A5A00]
                                font-bold
                              "
                            >
                              Sin asignar
                            </span>
                          )}

                      </td>


                      <td className="p-4">

                        <span
                          className="
                            inline-flex

                            px-3
                            py-1

                            rounded-lg

                            bg-ada-purple-disabled
                            text-ada-purple

                            font-mono
                            text-xs
                          "
                        >
                          {grupo.codigoacceso ||
                            '—'}
                        </span>

                      </td>

                    </tr>

                  )
                )

              )}

            </tbody>

          </table>

        </div>

      </section>

    </>

  );

}



/* =========================================================
   AUDITORÍA
========================================================= */

function VistaAuditoria({
  navigate
}) {

  return (

    <>

      <EncabezadoSeccion
        eyebrow="Seguridad"
        titulo="Panel de auditoría"
        descripcion="Accede al registro de actividades del sistema. Este módulo funciona como una vista de consulta."
      />



      <section
        className="
          bg-white

          border
          border-ada-bg-secondary

          rounded-3xl

          p-8

          shadow-sm

          max-w-2xl
        "
      >

        <div
          className="
            w-14
            h-14

            rounded-2xl

            bg-ada-purple-disabled
            text-ada-purple

            flex
            items-center
            justify-center

            mb-5
          "
        >
          <SidebarIcon
            tipo="auditoria"
            grande
          />
        </div>


        <h2
          className="
            text-2xl
            font-display
            font-black
          "
        >
          Auditoría del sistema
        </h2>


        <p
          className="
            text-ada-text-secondary

            mt-3

            leading-relaxed
          "
        >
          Consulta los eventos registrados y la actividad administrativa de ADA.
        </p>


        <button
          type="button"

          onClick={() =>
            navigate(
              '/auditoria'
            )
          }

          className="
            mt-6

            px-6
            py-3

            rounded-xl

            bg-ada-purple
            text-white

            text-sm
            font-display
            font-bold

            hover:bg-ada-purple-hover
          "
        >
          Abrir auditoría
        </button>

      </section>

    </>

  );

}



/* =========================================================
   MÓDULOS AÚN NO CONECTADOS
========================================================= */

function VistaModuloPendiente({
  titulo,
  subtitulo,
  descripcion,
  tipo
}) {

  return (

    <>

      <EncabezadoSeccion
        eyebrow={subtitulo}
        titulo={titulo}
        descripcion={descripcion}
      />



      <section
        className="
          min-h-[350px]

          bg-white

          border
          border-ada-bg-secondary

          rounded-3xl

          p-8

          shadow-sm

          flex
          flex-col
          items-center
          justify-center

          text-center
        "
      >

        <div
          className="
            w-20
            h-20

            rounded-3xl

            bg-ada-purple-disabled
            text-ada-purple

            flex
            items-center
            justify-center

            mb-6
          "
        >
          <SidebarIcon
            tipo={tipo}
            grande
          />
        </div>


        <h2
          className="
            text-2xl
            font-display
            font-black
          "
        >
          Módulo preparado para integración
        </h2>


        <p
          className="
            max-w-lg

            mt-3

            text-ada-text-secondary

            leading-relaxed
          "
        >
          La estructura visual ya está lista. Cuando conectemos las consultas correspondientes de Supabase, aquí aparecerá la información real del módulo.
        </p>

      </section>

    </>

  );

}



/* =========================================================
   ENCABEZADO
========================================================= */

function EncabezadoSeccion({
  eyebrow,
  titulo,
  descripcion
}) {

  return (

    <section
      className="
        mb-8
      "
    >

      <p
        className="
          text-sm
          font-display
          font-bold

          text-ada-purple

          mb-2
        "
      >
        {eyebrow}
      </p>


      <h1
        className="
          text-3xl
          md:text-4xl

          font-display
          font-black
        "
      >
        {titulo}
      </h1>


      <p
        className="
          text-ada-text-secondary

          mt-2

          max-w-3xl
        "
      >
        {descripcion}
      </p>

    </section>

  );

}



/* =========================================================
   CARGANDO
========================================================= */

function EstadoCargando({
  texto
}) {

  return (

    <div
      className="
        p-14

        flex
        flex-col
        items-center
        justify-center

        gap-3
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


      <p
        className="
          text-sm
          font-display
          font-bold

          text-ada-text-secondary
        "
      >
        {texto}
      </p>

    </div>

  );

}



/* =========================================================
   VACÍO
========================================================= */

function EstadoVacio({
  titulo,
  descripcion
}) {

  return (

    <div
      className="
        py-14
        px-6

        text-center
      "
    >

      <p
        className="
          text-lg
          font-display
          font-bold

          text-ada-text
        "
      >
        {titulo}
      </p>


      <p
        className="
          text-sm
          text-ada-text-secondary

          mt-1
        "
      >
        {descripcion}
      </p>

    </div>

  );

}



/* =========================================================
   ERROR
========================================================= */

function MensajeError({
  mensaje
}) {

  return (

    <div
      className="
        mb-6

        flex
        items-start
        gap-3

        rounded-2xl

        border
        border-[#C9363E]/20

        bg-[#FDECEC]

        px-5
        py-4

        text-sm
        font-bold

        text-[#9F1F2D]
      "
    >

      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        className="
          w-5
          h-5

          shrink-0
        "
      >

        <circle
          cx="12"
          cy="12"
          r="9"
          strokeWidth="2"
        />

        <path
          d="M12 7v6M12 17h.01"
          strokeWidth="2"
          strokeLinecap="round"
        />

      </svg>


      <span>
        {mensaje}
      </span>

    </div>

  );

}



/* =========================================================
   SIDEBAR ICONS
========================================================= */

function SidebarIcon({
  tipo,
  grande = false
}) {

  const clase =
    grande
      ? 'w-7 h-7'
      : 'w-5 h-5';


  if (tipo === 'inicio') {

    return (

      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        className={clase}
      >

        <path
          d="M3 11.5L12 4l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1v-8.5z"
          strokeWidth="2"
          strokeLinejoin="round"
        />

      </svg>

    );

  }



  if (tipo === 'solicitudes') {

    return (

      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        className={clase}
      >

        <path
          d="M3 7h7l2 2h9v10H3V7z"
          strokeWidth="2"
          strokeLinejoin="round"
        />

      </svg>

    );

  }



  if (tipo === 'usuarios') {

    return (

      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        className={clase}
      >

        <circle
          cx="12"
          cy="8"
          r="3"
          strokeWidth="2"
        />

        <path
          d="M5 20c0-4 3-7 7-7s7 3 7 7"
          strokeWidth="2"
          strokeLinecap="round"
        />

      </svg>

    );

  }



  if (tipo === 'contenido') {

    return (

      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        className={clase}
      >

        <path
          d="M4 5.5A3.5 3.5 0 017.5 2H11v17H7.5A3.5 3.5 0 004 22V5.5zM20 5.5A3.5 3.5 0 0016.5 2H13v17h3.5A3.5 3.5 0 0120 22V5.5z"
          strokeWidth="2"
          strokeLinejoin="round"
        />

      </svg>

    );

  }



  if (tipo === 'juego') {

    return (

      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        className={clase}
      >

        <path
          d="M7 8h10a4 4 0 013.8 5.2l-1.1 3.3a2.5 2.5 0 01-4.2 1l-1.4-1.5H9.9l-1.4 1.5a2.5 2.5 0 01-4.2-1l-1.1-3.3A4 4 0 017 8z"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        <path
          d="M8 11v4M6 13h4M16 12h.01M18 14h.01"
          strokeWidth="2"
          strokeLinecap="round"
        />

      </svg>

    );

  }



  if (tipo === 'grupos') {

    return (

      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        className={clase}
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
          d="M3 20c0-4 2.5-7 6-7s6 3 6 7M14 14c3 0 5 2.5 5 6"
          strokeWidth="2"
          strokeLinecap="round"
        />

      </svg>

    );

  }



  return (

    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      className={clase}
    >

      <path
        d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      <path
        d="M9 12l2 2 4-4"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

    </svg>

  );

}



/* =========================================================
   MENU ICON
========================================================= */

function MenuIcon() {

  return (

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
        d="M4 7h16M4 12h16M4 17h16"
        strokeWidth="2"
        strokeLinecap="round"
      />

    </svg>

  );

}



/* =========================================================
   CERRAR SESIÓN ICON
========================================================= */

function IconoCerrarSesion() {

  return (

    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      className="
        w-5
        h-5
      "
    >

      <path
        d="M10 5H5v14h5M14 8l4 4-4 4M8 12h10"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

    </svg>

  );

}
