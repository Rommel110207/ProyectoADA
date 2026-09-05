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
  obtenerCuentasPendientes,
  obtenerEventosAuditoria
} from '../features/admin/adminService';

import {
  obtenerUsuarioActual
} from '../features/auth/authService';

import { supabase } from '../lib/supabaseClient';

import {
  limpiarBusqueda
} from '../utils/sanitizacion';



export default function Auditoria() {

  const navigate = useNavigate();


  /* ======================================================
     DATOS
  ====================================================== */

  const [cuentasPendientes, setCuentasPendientes] =
    useState([]);

  const [eventosAuditoria, setEventosAuditoria] =
    useState([]);

  const [usuarioActual, setUsuarioActual] =
    useState(null);



  /* ======================================================
     ESTADO GENERAL
  ====================================================== */

  const [cargando, setCargando] =
    useState(true);

  const [error, setError] =
    useState('');



  /* ======================================================
     NAVEGACIÓN
  ====================================================== */

  const [seccionActiva, setSeccionActiva] =
    useState('resumen');

  const [menuAbierto, setMenuAbierto] =
    useState(false);

  const [perfilAbierto, setPerfilAbierto] =
    useState(false);



  /* ======================================================
     FILTROS
  ====================================================== */

  const [busqueda, setBusqueda] =
    useState('');

  const [filtroEvento, setFiltroEvento] =
    useState('Todos');

  const [fechaDesde, setFechaDesde] =
    useState('');

  const [fechaHasta, setFechaHasta] =
    useState('');



  /* ======================================================
     EVENTO SELECCIONADO
  ====================================================== */

  const [eventoSeleccionado, setEventoSeleccionado] =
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


      setUsuarioActual(user);



      /* ---------------------------------------------------
         CONSULTAS DE AUDITORÍA
      --------------------------------------------------- */

      const [
        resultCuentas,
        resultLogs
      ] =
        await Promise.allSettled([

          obtenerCuentasPendientes(),

          obtenerEventosAuditoria()

        ]);


      const errores = [];


      if (
        resultCuentas.status ===
        'fulfilled'
      ) {

        setCuentasPendientes(
          Array.isArray(
            resultCuentas.value
          )
            ? resultCuentas.value
            : []
        );

      } else {

        errores.push(
          `Cuentas pendientes: ${
            resultCuentas.reason?.message ||
            'No se pudieron consultar.'
          }`
        );

      }



      if (
        resultLogs.status ===
        'fulfilled'
      ) {

        setEventosAuditoria(
          Array.isArray(
            resultLogs.value
          )
            ? resultLogs.value
            : []
        );

      } else {

        errores.push(
          `Auditoría: ${
            resultLogs.reason?.message ||
            'No se pudieron consultar los eventos.'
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
        'Error cargando auditoría:',
        err
      );


      setError(
        err?.message ||
        'No se pudo cargar el módulo de auditoría.'
      );


    } finally {

      setCargando(false);

    }

  }, [navigate]);



  useEffect(() => {

    cargarDatos();

  }, [cargarDatos]);



  /* ======================================================
     PERFIL
  ====================================================== */

  const nombreUsuario =

    usuarioActual
      ?.user_metadata
      ?.nombrecompleto ||

    usuarioActual
      ?.user_metadata
      ?.nombreCompleto ||

    usuarioActual
      ?.user_metadata
      ?.full_name ||

    usuarioActual
      ?.user_metadata
      ?.nombre ||

    usuarioActual
      ?.email
      ?.split('@')[0] ||

    'Auditor';


  const primerNombre =
    String(nombreUsuario)
      .trim()
      .split(/\s+/)[0];


  const inicialUsuario =
    primerNombre
      .charAt(0)
      .toUpperCase() ||
    'A';



  /* ======================================================
     NORMALIZAR EVENTOS
  ====================================================== */

  const eventosNormalizados =
    useMemo(() => {

      return eventosAuditoria.map(
        (log, index) => {

          const fechaRaw =
            log.created_at ??
            log.fecha ??
            log.fechahora ??
            null;


          const usuario =
            log.usuario_nombre ??
            log.nombreusuario ??
            log.usuario ??
            log.user_id ??
            'Sistema';


          const rol =
            log.usuario_rol ??
            log.rol ??
            '';


          const accion =
            log.accion ??
            log.evento ??
            log.tipoevento ??
            'EVENTO';


          const modulo =
            log.modulo ??
            log.entidad ??
            log.tabla ??
            identificarModulo(
              accion
            );


          const descripcion =
            log.descripcion ??
            log.detalle ??
            log.mensaje ??
            accion;


          return {

            ...log,

            _id:
              log.id ??
              log.idauditoria ??
              index + 1,

            _usuario:
              String(usuario),

            _rol:
              String(rol),

            _accion:
              String(accion),

            _modulo:
              String(modulo),

            _descripcion:
              String(descripcion),

            _fecha:
              fechaRaw
                ? new Date(fechaRaw)
                : null,

            _fechaRaw:
              fechaRaw

          };

        }
      );

    }, [eventosAuditoria]);



  /* ======================================================
     TIPOS DE EVENTO
  ====================================================== */

  const tiposEvento =
    useMemo(() => {

      return [
        ...new Set(
          eventosNormalizados
            .map(
              (evento) =>
                evento._accion
            )
            .filter(Boolean)
        )
      ];

    }, [eventosNormalizados]);



  /* ======================================================
     FILTRADO
  ====================================================== */

  const eventosFiltrados =
    useMemo(() => {

      const texto =
        limpiarBusqueda(busqueda)
          .toLowerCase();


      return eventosNormalizados.filter(
        (evento) => {

          /* -----------------------------------------------
             TEXTO
          ----------------------------------------------- */

          const coincideTexto =

            !texto ||

            evento._usuario
              .toLowerCase()
              .includes(texto) ||

            evento._accion
              .toLowerCase()
              .includes(texto) ||

            evento._descripcion
              .toLowerCase()
              .includes(texto) ||

            evento._modulo
              .toLowerCase()
              .includes(texto);



          /* -----------------------------------------------
             TIPO DE EVENTO
          ----------------------------------------------- */

          const coincideEvento =

            filtroEvento ===
              'Todos' ||

            evento._accion ===
              filtroEvento;



          /* -----------------------------------------------
             FECHA DESDE
          ----------------------------------------------- */

          let coincideDesde = true;


          if (
            fechaDesde &&
            evento._fecha
          ) {

            const desde =
              new Date(
                `${fechaDesde}T00:00:00`
              );


            coincideDesde =
              evento._fecha >= desde;

          }



          /* -----------------------------------------------
             FECHA HASTA
          ----------------------------------------------- */

          let coincideHasta = true;


          if (
            fechaHasta &&
            evento._fecha
          ) {

            const hasta =
              new Date(
                `${fechaHasta}T23:59:59`
              );


            coincideHasta =
              evento._fecha <= hasta;

          }



          return (
            coincideTexto &&
            coincideEvento &&
            coincideDesde &&
            coincideHasta
          );

        }
      );

    }, [
      eventosNormalizados,
      busqueda,
      filtroEvento,
      fechaDesde,
      fechaHasta
    ]);



  /* ======================================================
     MÉTRICAS REALES
  ====================================================== */

  const totalEventos =
    eventosNormalizados.length;



  const usuariosUnicos =
    useMemo(() => {

      const usuarios =
        eventosNormalizados
          .map(
            (evento) =>
              evento._usuario
          )
          .filter(
            (usuario) =>
              usuario &&
              usuario !==
                'Sistema'
          );


      return new Set(
        usuarios
      ).size;

    }, [eventosNormalizados]);



  const eventosHoy =
    useMemo(() => {

      const hoy =
        new Date();


      return eventosNormalizados.filter(
        (evento) => {

          if (!evento._fecha) {
            return false;
          }


          return (
            evento._fecha.getFullYear() ===
              hoy.getFullYear() &&

            evento._fecha.getMonth() ===
              hoy.getMonth() &&

            evento._fecha.getDate() ===
              hoy.getDate()
          );

        }
      ).length;

    }, [eventosNormalizados]);



  const eventosSemana =
    useMemo(() => {

      const ahora =
        new Date();


      const inicioSemana =
        new Date(
          ahora
        );


      inicioSemana.setDate(
        ahora.getDate() - 7
      );


      return eventosNormalizados.filter(
        (evento) => {

          if (!evento._fecha) {
            return false;
          }


          return (
            evento._fecha >=
            inicioSemana
          );

        }
      ).length;

    }, [eventosNormalizados]);



  /* ======================================================
     FORMATEAR FECHA
  ====================================================== */

  const formatearFecha = (
    fechaRaw
  ) => {

    if (!fechaRaw) {
      return 'Sin fecha';
    }


    const fecha =
      new Date(fechaRaw);


    if (
      Number.isNaN(
        fecha.getTime()
      )
    ) {

      return fechaRaw;

    }


    return fecha.toLocaleString(
      'es-NI',
      {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }
    );

  };



  /* ======================================================
     EXPORTAR CSV
  ====================================================== */

  const exportarCSV = () => {

    if (
      eventosFiltrados.length ===
      0
    ) {

      window.alert(
        'No hay registros para exportar.'
      );

      return;
    }


    const encabezados = [
      'ID',
      'Fecha y hora',
      'Usuario',
      'Rol',
      'Acción',
      'Módulo',
      'Descripción'
    ];


    const filas =
      eventosFiltrados.map(
        (evento) => [

          evento._id,

          formatearFecha(
            evento._fechaRaw
          ),

          evento._usuario,

          evento._rol,

          evento._accion,

          evento._modulo,

          evento._descripcion

        ]
      );


    const csv =
      [
        encabezados,
        ...filas
      ]
        .map(
          (fila) =>
            fila
              .map(
                (valor) =>
                  `"${String(
                    valor ?? ''
                  ).replace(
                    /"/g,
                    '""'
                  )}"`
              )
              .join(',')
        )
        .join('\n');


    const blob =
      new Blob(
        [csv],
        {
          type:
            'text/csv;charset=utf-8;'
        }
      );


    const url =
      URL.createObjectURL(
        blob
      );


    const enlace =
      document.createElement(
        'a'
      );


    enlace.href = url;

    enlace.download =
      `auditoria-ada-${new Date()
        .toISOString()
        .slice(0, 10)}.csv`;


    enlace.click();


    URL.revokeObjectURL(
      url
    );

  };



  /* ======================================================
     LIMPIAR FILTROS
  ====================================================== */

  const limpiarFiltros = () => {

    setBusqueda('');

    setFiltroEvento(
      'Todos'
    );

    setFechaDesde('');

    setFechaHasta('');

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

    setMenuAbierto(
      false
    );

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
          HEADER
      ================================================== */}

      <header
        className="
          fixed

          top-0
          left-0
          right-0

          h-20

          bg-white

          border-b
          border-ada-bg-secondary

          shadow-sm

          z-50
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



          {/* DERECHA */}

          <div
            className="
              flex-1

              flex
              items-center
              justify-between

              px-6
              md:px-8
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
                  setMenuAbierto(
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

                <IconoMenu />

              </button>



              <div>

                <p
                  className="
                    font-display
                    font-bold

                    text-ada-purple
                  "
                >
                  Auditoría del sistema
                </p>


                <p
                  className="
                    hidden
                    sm:block

                    text-xs
                    text-ada-text-secondary
                  "
                >
                  Módulo institucional
                </p>

              </div>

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
                  {inicialUsuario}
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
                    "
                  >
                    {primerNombre}
                  </p>


                  <p
                    className="
                      text-xs
                      text-ada-text-secondary
                    "
                  >
                    Auditor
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
                      "
                    >
                      {nombreUsuario}
                    </p>


                    <p
                      className="
                        text-xs
                        text-ada-text-secondary

                        mt-1

                        truncate
                      "
                    >
                      {usuarioActual?.email}
                    </p>

                  </div>


                  <button
                    type="button"

                    onClick={() => {

                      setPerfilAbierto(
                        false
                      );

                      cargarDatos();

                    }}

                    className="
                      w-full

                      px-4
                      py-3

                      rounded-xl

                      text-left

                      text-sm
                      font-display
                      font-bold

                      text-ada-text-secondary

                      hover:bg-ada-bg
                      hover:text-ada-purple
                    "
                  >
                    Actualizar registros
                  </button>


                  <button
                    type="button"

                    onClick={
                      cerrarSesion
                    }

                    className="
                      w-full

                      px-4
                      py-3

                      rounded-xl

                      text-left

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

          z-40
        "
      >

        <SidebarAuditoria
          seccionActiva={
            seccionActiva
          }

          cambiarSeccion={
            cambiarSeccion
          }

          pendientes={
            cuentasPendientes.length
          }

          cerrarSesion={
            cerrarSesion
          }
        />

      </aside>



      {/* ==================================================
          SIDEBAR MÓVIL
      ================================================== */}

      {menuAbierto && (

        <>

          <button
            type="button"

            aria-label="Cerrar menú"

            onClick={() =>
              setMenuAbierto(false)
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

            <SidebarAuditoria
              seccionActiva={
                seccionActiva
              }

              cambiarSeccion={
                cambiarSeccion
              }

              pendientes={
                cuentasPendientes.length
              }

              cerrarSesion={
                cerrarSesion
              }
            />

          </aside>

        </>

      )}



      {/* ==================================================
          CONTENIDO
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


          {/* ERROR */}

          {error && (

            <div
              className="
                mb-6

                flex
                gap-3
                items-start

                rounded-2xl

                border
                border-[#C9363E]/20

                bg-[#FDECEC]

                px-5
                py-4

                text-[#9F1F2D]

                text-sm
                font-bold
              "
            >

              <IconoAlerta />

              {error}

            </div>

          )}



          {/* =================================================
              RESUMEN
          ================================================= */}

          {seccionActiva ===
            'resumen' && (

            <VistaResumen
              primerNombre={
                primerNombre
              }

              cargando={
                cargando
              }

              totalEventos={
                totalEventos
              }

              usuariosUnicos={
                usuariosUnicos
              }

              eventosHoy={
                eventosHoy
              }

              eventosSemana={
                eventosSemana
              }

              cuentasPendientes={
                cuentasPendientes
              }

              eventos={
                eventosNormalizados
                  .slice(0, 5)
              }

              formatearFecha={
                formatearFecha
              }

              cambiarSeccion={
                cambiarSeccion
              }
            />

          )}



          {/* =================================================
              ACTIVIDAD
          ================================================= */}

          {seccionActiva ===
            'actividad' && (

            <VistaActividad
              cargando={
                cargando
              }

              eventos={
                eventosFiltrados
              }

              busqueda={
                busqueda
              }

              setBusqueda={
                setBusqueda
              }

              filtroEvento={
                filtroEvento
              }

              setFiltroEvento={
                setFiltroEvento
              }

              tiposEvento={
                tiposEvento
              }

              fechaDesde={
                fechaDesde
              }

              setFechaDesde={
                setFechaDesde
              }

              fechaHasta={
                fechaHasta
              }

              setFechaHasta={
                setFechaHasta
              }

              limpiarFiltros={
                limpiarFiltros
              }

              exportarCSV={
                exportarCSV
              }

              formatearFecha={
                formatearFecha
              }

              setEventoSeleccionado={
                setEventoSeleccionado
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

              cuentas={
                cuentasPendientes
              }
            />

          )}

        </div>

      </main>



      {/* ==================================================
          DETALLE EVENTO
      ================================================== */}

      {eventoSeleccionado && (

        <DetalleEvento
          evento={
            eventoSeleccionado
          }

          formatearFecha={
            formatearFecha
          }

          cerrar={() =>
            setEventoSeleccionado(
              null
            )
          }
        />

      )}

    </div>

  );

}



/* =========================================================
   RESUMEN
========================================================= */

function VistaResumen({
  primerNombre,
  cargando,
  totalEventos,
  usuariosUnicos,
  eventosHoy,
  eventosSemana,
  cuentasPendientes,
  eventos,
  formatearFecha,
  cambiarSeccion
}) {

  return (

    <>

      {/* HERO */}

      <section
        className="
          relative

          min-h-[185px]

          overflow-hidden

          rounded-3xl

          border
          border-ada-bg-secondary

          bg-gradient-to-r
          from-white
          to-ada-purple-disabled

          px-7
          md:px-10
          py-8

          mb-8
        "
      >

        <div
          className="
            relative
            z-10

            max-w-2xl
          "
        >

          <div
            className="
              flex
              items-center
              gap-3
            "
          >

            <span
              className="
                inline-flex

                px-4
                py-2

                rounded-full

                bg-ada-purple-disabled
                text-ada-purple

                text-xs
                font-display
                font-black

                uppercase
              "
            >
              Solo lectura
            </span>

          </div>


          <h1
            className="
              mt-5

              text-3xl
              md:text-4xl

              font-display
              font-black
            "
          >
            Auditoría del sistema
          </h1>


          <p
            className="
              mt-3

              max-w-xl

              text-ada-text-secondary
            "
          >
            Hola, {primerNombre}. Consulta la actividad institucional y verifica los registros generados dentro de ADA.
          </p>

        </div>



        <img
          src={adiSaludando}
          alt="Adi"

          className="
            hidden
            md:block

            absolute

            right-12
            -bottom-9

            w-48

            object-contain

            drop-shadow-md
          "
        />

      </section>



      {/* MÉTRICAS */}

      <section
        className="
          grid
          grid-cols-1
          sm:grid-cols-2
          xl:grid-cols-4

          gap-5

          mb-8
        "
      >

        <TarjetaMetrica
          titulo="Eventos registrados"

          valor={
            cargando
              ? '...'
              : totalEventos
          }

          tipo="purple"

          icono="documento"
        />


        <TarjetaMetrica
          titulo="Usuarios identificados"

          valor={
            cargando
              ? '...'
              : usuariosUnicos
          }

          tipo="purple"

          icono="usuario"
        />


        <TarjetaMetrica
          titulo="Eventos hoy"

          valor={
            cargando
              ? '...'
              : eventosHoy
          }

          tipo="teal"

          icono="reloj"
        />


        <TarjetaMetrica
          titulo="Últimos 7 días"

          valor={
            cargando
              ? '...'
              : eventosSemana
          }

          tipo="yellow"

          icono="calendario"
        />

      </section>



      {/* DOS BLOQUES */}

      <section
        className="
          grid
          grid-cols-1
          xl:grid-cols-3

          gap-6
        "
      >


        {/* ACTIVIDAD RECIENTE */}

        <div
          className="
            xl:col-span-2

            bg-white

            border
            border-ada-bg-secondary

            rounded-3xl

            shadow-sm

            p-6
          "
        >

          <div
            className="
              flex
              justify-between
              items-center

              gap-4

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
                Actividad reciente
              </h2>


              <p
                className="
                  text-sm
                  text-ada-text-secondary

                  mt-1
                "
              >
                Últimos eventos registrados en el sistema.
              </p>

            </div>


            <button
              type="button"

              onClick={() =>
                cambiarSeccion(
                  'actividad'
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

          </div>



          {eventos.length === 0 ? (

            <EstadoVacio
              titulo="No hay eventos registrados."
            />

          ) : (

            <div
              className="
                divide-y
                divide-ada-bg-secondary
              "
            >

              {eventos.map(
                (evento) => (

                  <div
                    key={
                      evento._id
                    }

                    className="
                      py-4

                      flex
                      items-center
                      justify-between

                      gap-5
                    "
                  >

                    <div>

                      <p
                        className="
                          font-display
                          font-bold
                        "
                      >
                        {evento._accion}
                      </p>


                      <p
                        className="
                          text-xs
                          text-ada-text-secondary

                          mt-1
                        "
                      >
                        {evento._usuario} · {evento._modulo}
                      </p>

                    </div>


                    <p
                      className="
                        text-xs
                        text-ada-text-secondary

                        whitespace-nowrap
                      "
                    >
                      {formatearFecha(
                        evento._fechaRaw
                      )}
                    </p>

                  </div>

                )
              )}

            </div>

          )}

        </div>



        {/* SOLICITUDES */}

        <div
          className="
            bg-[#FFF4D6]

            border
            border-[#FFC857]/40

            rounded-3xl

            p-6
          "
        >

          <span
            className="
              text-xs
              font-display
              font-black

              text-[#8A5A00]

              uppercase
              tracking-wider
            "
          >
            Estado institucional
          </span>


          <h2
            className="
              text-xl
              font-display
              font-black

              mt-4
            "
          >
            Solicitudes pendientes
          </h2>


          <p
            className="
              text-4xl
              font-display
              font-black

              text-[#8A5A00]

              mt-5
            "
          >
            {cuentasPendientes.length}
          </p>


          <p
            className="
              text-sm
              text-[#8A5A00]

              mt-2
            "
          >
            Cuentas esperando revisión por parte de un administrador.
          </p>


          <button
            type="button"

            onClick={() =>
              cambiarSeccion(
                'solicitudes'
              )
            }

            className="
              w-full

              mt-8

              px-5
              py-3

              rounded-xl

              border
              border-[#8A5A00]/30

              text-[#8A5A00]

              text-sm
              font-display
              font-bold

              hover:bg-white/60
            "
          >
            Ver solicitudes
          </button>

        </div>

      </section>

    </>

  );

}



/* =========================================================
   ACTIVIDAD
========================================================= */

function VistaActividad({
  cargando,
  eventos,
  busqueda,
  setBusqueda,
  filtroEvento,
  setFiltroEvento,
  tiposEvento,
  fechaDesde,
  setFechaDesde,
  fechaHasta,
  setFechaHasta,
  limpiarFiltros,
  exportarCSV,
  formatearFecha,
  setEventoSeleccionado
}) {

  return (

    <>

      <EncabezadoSeccion
        eyebrow="Auditoría"
        titulo="Registros de actividad"
        descripcion="Consulta los eventos registrados por ADA. Esta información es exclusivamente de lectura."
      />



      {/* FILTROS */}

      <section
        className="
          bg-white

          border
          border-ada-bg-secondary

          rounded-3xl

          p-6

          shadow-sm

          mb-6
        "
      >

        <div
          className="
            grid
            grid-cols-1
            md:grid-cols-2
            xl:grid-cols-5

            gap-4
          "
        >


          <div>

            <LabelFiltro>
              Desde
            </LabelFiltro>


            <input
              type="date"

              value={
                fechaDesde
              }

              onChange={
                (e) =>
                  setFechaDesde(
                    e.target.value
                  )
              }

              className="
                w-full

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
            />

          </div>



          <div>

            <LabelFiltro>
              Hasta
            </LabelFiltro>


            <input
              type="date"

              value={
                fechaHasta
              }

              onChange={
                (e) =>
                  setFechaHasta(
                    e.target.value
                  )
              }

              className="
                w-full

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
            />

          </div>



          <div>

            <LabelFiltro>
              Tipo de evento
            </LabelFiltro>


            <select
              value={
                filtroEvento
              }

              onChange={
                (e) =>
                  setFiltroEvento(
                    e.target.value
                  )
              }

              className="
                w-full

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

              <option value="Todos">
                Todos
              </option>


              {tiposEvento.map(
                (tipo) => (

                  <option
                    key={tipo}
                    value={tipo}
                  >
                    {tipo}
                  </option>

                )
              )}

            </select>

          </div>



          <div
            className="
              xl:col-span-2
            "
          >

            <LabelFiltro>
              Usuario o evento
            </LabelFiltro>


            <input
              type="text"

              value={
                busqueda
              }

              onChange={
                (e) =>
                  setBusqueda(
                    e.target.value
                  )
              }

              placeholder="Buscar usuario, acción o módulo..."

              className="
                w-full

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

          </div>

        </div>



        <div
          className="
            mt-5

            flex
            flex-col
            sm:flex-row
            sm:justify-end

            gap-3
          "
        >

          <button
            type="button"

            onClick={
              limpiarFiltros
            }

            className="
              px-5
              py-3

              rounded-xl

              border
              border-ada-bg-secondary

              text-sm
              font-display
              font-bold

              text-ada-text-secondary

              hover:bg-ada-bg
            "
          >
            Limpiar filtros
          </button>


          <button
            type="button"

            onClick={
              exportarCSV
            }

            className="
              px-5
              py-3

              rounded-xl

              border
              border-ada-purple

              text-ada-purple

              text-sm
              font-display
              font-bold

              hover:bg-ada-purple-disabled
            "
          >
            Exportar registros
          </button>

        </div>

      </section>



      {/* TABLA */}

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
            py-5

            flex
            items-center
            justify-between

            border-b
            border-ada-bg-secondary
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
              Eventos registrados
            </h2>


            <p
              className="
                text-xs
                text-ada-text-secondary

                mt-1
              "
            >
              {eventos.length} resultados
            </p>

          </div>


          <span
            className="
              inline-flex

              px-3
              py-1.5

              rounded-full

              bg-ada-purple-disabled
              text-ada-purple

              text-xs
              font-display
              font-bold
            "
          >
            SOLO LECTURA
          </span>

        </div>



        {cargando ? (

          <EstadoCargando />

        ) : eventos.length ===
          0 ? (

          <EstadoVacio
            titulo="No se encontraron registros."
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

                min-w-[1000px]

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
                    Fecha y hora
                  </th>

                  <th className="p-4">
                    Usuario
                  </th>

                  <th className="p-4">
                    Acción
                  </th>

                  <th className="p-4">
                    Módulo
                  </th>

                  <th className="p-4">
                    Descripción
                  </th>

                  <th className="p-4">
                  </th>

                </tr>

              </thead>


              <tbody
                className="
                  divide-y
                  divide-ada-bg-secondary
                "
              >

                {eventos.map(
                  (evento) => (

                    <tr
                      key={
                        evento._id
                      }

                      className="
                        hover:bg-ada-bg
                      "
                    >

                      <td
                        className="
                          p-4

                          text-xs
                          text-ada-text-secondary

                          whitespace-nowrap
                        "
                      >
                        {formatearFecha(
                          evento._fechaRaw
                        )}
                      </td>


                      <td className="p-4">

                        <p
                          className="
                            font-display
                            font-bold
                          "
                        >
                          {evento._usuario}
                        </p>


                        {evento._rol && (

                          <p
                            className="
                              text-xs
                              text-ada-text-secondary
                            "
                          >
                            {evento._rol}
                          </p>

                        )}

                      </td>


                      <td className="p-4">

                        <EtiquetaEvento
                          accion={
                            evento._accion
                          }
                        />

                      </td>


                      <td
                        className="
                          p-4
                          text-ada-text-secondary
                        "
                      >
                        {evento._modulo}
                      </td>


                      <td
                        className="
                          p-4

                          max-w-sm

                          text-ada-text-secondary
                        "
                      >
                        <p
                          className="
                            truncate
                          "
                        >
                          {evento._descripcion}
                        </p>
                      </td>


                      <td className="p-4">

                        <button
                          type="button"

                          onClick={() =>
                            setEventoSeleccionado(
                              evento
                            )
                          }

                          className="
                            px-4
                            py-2

                            rounded-xl

                            border
                            border-ada-purple

                            text-xs
                            font-display
                            font-bold

                            text-ada-purple

                            hover:bg-ada-purple-disabled
                          "
                        >
                          Ver detalle
                        </button>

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
   SOLICITUDES
========================================================= */

function VistaSolicitudes({
  cargando,
  cuentas
}) {

  return (

    <>

      <EncabezadoSeccion
        eyebrow="Auditoría institucional"
        titulo="Solicitudes pendientes"
        descripcion="Consulta las cuentas que esperan revisión administrativa. El auditor no puede aprobar ni rechazar solicitudes."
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

        <div
          className="
            px-6
            py-5

            flex
            justify-between
            items-center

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
            Admisión de cuentas
          </h2>


          <span
            className="
              px-3
              py-1.5

              rounded-full

              bg-[#FFF4D6]
              text-[#8A5A00]

              text-xs
              font-display
              font-bold
            "
          >
            {cuentas.length} pendientes
          </span>

        </div>



        {cargando ? (

          <EstadoCargando />

        ) : cuentas.length ===
          0 ? (

          <EstadoVacio
            titulo="No hay solicitudes pendientes."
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

                min-w-[700px]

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
                    Usuario
                  </th>

                  <th className="p-4">
                    Correo
                  </th>

                  <th className="p-4">
                    Rol solicitado
                  </th>

                  <th className="p-4">
                    Región
                  </th>

                  <th className="p-4">
                    Estado
                  </th>

                </tr>

              </thead>


              <tbody
                className="
                  divide-y
                  divide-ada-bg-secondary
                "
              >

                {cuentas.map(
                  (cuenta, index) => (

                    <tr
                      key={
                        cuenta.id ??
                        cuenta.idusuario ??
                        index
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
                        {cuenta.nombre ??
                          'Usuario'}
                      </td>


                      <td
                        className="
                          p-4
                          text-ada-text-secondary
                        "
                      >
                        {cuenta.email ??
                          cuenta.correo ??
                          '—'}
                      </td>


                      <td className="p-4">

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
                          {cuenta.rol ??
                            cuenta.tipousuario ??
                            'ESTUDIANTE'}
                        </span>

                      </td>


                      <td
                        className="
                          p-4
                          text-ada-text-secondary
                        "
                      >
                        {cuenta.region ??
                          'Sin región'}
                      </td>


                      <td className="p-4">

                        <span
                          className="
                            inline-flex

                            px-3
                            py-1

                            rounded-full

                            bg-[#FFF4D6]
                            text-[#8A5A00]

                            text-xs
                            font-display
                            font-bold
                          "
                        >
                          Pendiente
                        </span>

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
   SIDEBAR
========================================================= */

function SidebarAuditoria({
  seccionActiva,
  cambiarSeccion,
  pendientes,
  cerrarSesion
}) {

  return (

    <div
      className="
        w-full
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

          uppercase
          tracking-wider

          text-ada-purple
        "
      >
        Auditoría
      </p>



      <nav
        className="
          flex
          flex-col
          gap-2
        "
      >

        <BotonSidebar
          activo={
            seccionActiva ===
            'resumen'
          }

          onClick={() =>
            cambiarSeccion(
              'resumen'
            )
          }

          icono="inicio"
        >
          Resumen
        </BotonSidebar>



        <BotonSidebar
          activo={
            seccionActiva ===
            'actividad'
          }

          onClick={() =>
            cambiarSeccion(
              'actividad'
            )
          }

          icono="actividad"
        >
          Actividad del sistema
        </BotonSidebar>



        <BotonSidebar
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
          Solicitudes pendientes
        </BotonSidebar>

      </nav>



      {/* INFORMACIÓN */}

      <div
        className="
          mt-8

          bg-ada-purple-disabled

          rounded-2xl

          p-4
        "
      >

        <p
          className="
            text-xs
            font-display
            font-black

            text-ada-purple

            uppercase
          "
        >
          Solo lectura
        </p>


        <p
          className="
            text-xs
            text-ada-text-secondary

            mt-2

            leading-relaxed
          "
        >
          El módulo de auditoría permite consultar información, pero no modificar registros.
        </p>

      </div>



      {/* CERRAR */}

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
          "
        >

          <IconoSalir />

          Cerrar sesión

        </button>

      </div>

    </div>

  );

}



/* =========================================================
   BOTÓN SIDEBAR
========================================================= */

function BotonSidebar({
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

            bg-ada-purple

            rounded-full
          "
        />

      )}


      <IconoSidebar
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

            bg-[#FFC857]
            text-[#8A5A00]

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
   TARJETA MÉTRICA
========================================================= */

function TarjetaMetrica({
  titulo,
  valor,
  tipo,
  icono
}) {

  const config = {

    purple: {
      fondo: '#ECEAFD',
      texto: '#5B2DBD'
    },

    teal: {
      fondo: '#E6F7F5',
      texto: '#087A75'
    },

    yellow: {
      fondo: '#FFF4D6',
      texto: '#8A5A00'
    }

  };


  const estilo =
    config[tipo] ||
    config.purple;


  return (

    <article
      className="
        bg-white

        border
        border-ada-bg-secondary

        rounded-3xl

        p-5

        shadow-sm

        flex
        items-center
        gap-4
      "
    >

      <div
        style={{
          backgroundColor:
            estilo.fondo,

          color:
            estilo.texto
        }}

        className="
          w-14
          h-14

          rounded-2xl

          flex
          items-center
          justify-center

          shrink-0
        "
      >

        <IconoMetrica
          tipo={icono}
        />

      </div>



      <div>

        <p
          style={{
            color:
              estilo.texto
          }}

          className="
            text-3xl
            font-display
            font-black
          "
        >
          {valor}
        </p>


        <p
          className="
            text-xs
            text-ada-text-secondary

            mt-1
          "
        >
          {titulo}
        </p>

      </div>

    </article>

  );

}



/* =========================================================
   DETALLE EVENTO
========================================================= */

function DetalleEvento({
  evento,
  formatearFecha,
  cerrar
}) {

  return (

    <div
      className="
        fixed

        inset-0

        bg-black/25

        z-[80]

        flex
        justify-end
      "
    >

      <button
        type="button"

        aria-label="Cerrar detalle"

        onClick={cerrar}

        className="
          absolute
          inset-0
        "
      />



      <aside
        className="
          relative

          z-10

          w-full
          max-w-md

          h-full

          bg-white

          shadow-2xl

          p-7

          overflow-y-auto
        "
      >

        <div
          className="
            flex
            justify-between
            items-start

            gap-4

            mb-8
          "
        >

          <div>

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
              SOLO LECTURA
            </span>


            <h2
              className="
                text-2xl
                font-display
                font-black

                mt-4
              "
            >
              Detalle del evento
            </h2>

          </div>


          <button
            type="button"

            onClick={cerrar}

            className="
              w-10
              h-10

              rounded-xl

              flex
              items-center
              justify-center

              hover:bg-ada-bg
            "
          >
            ×
          </button>

        </div>



        <div
          className="
            space-y-5
          "
        >

          <DatoDetalle
            titulo="ID"
            valor={
              evento._id
            }
          />


          <DatoDetalle
            titulo="Fecha y hora"
            valor={
              formatearFecha(
                evento._fechaRaw
              )
            }
          />


          <DatoDetalle
            titulo="Usuario"
            valor={
              evento._usuario
            }
          />


          <DatoDetalle
            titulo="Rol"
            valor={
              evento._rol ||
              'No registrado'
            }
          />


          <DatoDetalle
            titulo="Acción"
            valor={
              evento._accion
            }
          />


          <DatoDetalle
            titulo="Módulo"
            valor={
              evento._modulo
            }
          />


          <DatoDetalle
            titulo="Descripción"
            valor={
              evento._descripcion
            }
          />

        </div>

      </aside>

    </div>

  );

}



/* =========================================================
   DATO DETALLE
========================================================= */

function DatoDetalle({
  titulo,
  valor
}) {

  return (

    <div
      className="
        border-b
        border-ada-bg-secondary

        pb-4
      "
    >

      <p
        className="
          text-xs
          font-display
          font-bold

          uppercase
          tracking-wider

          text-ada-text-secondary
        "
      >
        {titulo}
      </p>


      <p
        className="
          mt-2

          text-sm

          break-words
        "
      >
        {valor}
      </p>

    </div>

  );

}



/* =========================================================
   ETIQUETA EVENTO
========================================================= */

function EtiquetaEvento({
  accion
}) {

  const texto =
    String(
      accion ||
      ''
    ).toUpperCase();


  let clases =
    'bg-ada-purple-disabled text-ada-purple';


  if (
    texto.includes(
      'APROB'
    ) ||
    texto.includes(
      'CREA'
    )
  ) {

    clases =
      'bg-[#E8F7EE] text-[#176B3A]';

  }


  if (
    texto.includes(
      'ELIM'
    ) ||
    texto.includes(
      'RECHAZ'
    )
  ) {

    clases =
      'bg-[#FDECEC] text-[#9F1F2D]';

  }


  if (
    texto.includes(
      'ACTUAL'
    ) ||
    texto.includes(
      'EDIT'
    )
  ) {

    clases =
      'bg-[#E6F7F5] text-[#087A75]';

  }


  return (

    <span
      className={`
        inline-flex

        px-3
        py-1

        rounded-full

        text-xs
        font-display
        font-bold

        ${clases}
      `}
    >
      {accion}
    </span>

  );

}



/* =========================================================
   ENCABEZADO SECCIÓN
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
        "
      >
        {eyebrow}
      </p>


      <h1
        className="
          mt-2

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
          mt-2

          max-w-3xl

          text-ada-text-secondary
        "
      >
        {descripcion}
      </p>

    </section>

  );

}



/* =========================================================
   LABEL FILTRO
========================================================= */

function LabelFiltro({
  children
}) {

  return (

    <label
      className="
        block

        text-xs
        font-display
        font-bold

        text-ada-text-secondary

        mb-2
      "
    >
      {children}
    </label>

  );

}



/* =========================================================
   ESTADOS
========================================================= */

function EstadoCargando() {

  return (

    <div
      className="
        py-14

        flex
        items-center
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

  );

}



function EstadoVacio({
  titulo
}) {

  return (

    <div
      className="
        py-14
        px-6

        text-center

        text-ada-text-secondary
      "
    >
      {titulo}
    </div>

  );

}



/* =========================================================
   IDENTIFICAR MÓDULO
========================================================= */

function identificarModulo(
  accion
) {

  const texto =
    String(
      accion ||
      ''
    ).toLowerCase();


  if (
    texto.includes(
      'grupo'
    )
  ) {
    return 'Grupos';
  }


  if (
    texto.includes(
      'usuario'
    ) ||
    texto.includes(
      'cuenta'
    ) ||
    texto.includes(
      'aprob'
    )
  ) {
    return 'Usuarios';
  }


  if (
    texto.includes(
      'minijuego'
    ) ||
    texto.includes(
      'juego'
    )
  ) {
    return 'Minijuegos';
  }


  if (
    texto.includes(
      'contenido'
    )
  ) {
    return 'Contenido';
  }


  if (
    texto.includes(
      'sesion'
    ) ||
    texto.includes(
      'login'
    )
  ) {
    return 'Autenticación';
  }


  return 'Sistema';

}



/* =========================================================
   ICONOS
========================================================= */

function IconoSidebar({
  tipo
}) {

  if (
    tipo ===
    'inicio'
  ) {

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
          d="M3 11.5L12 4l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1v-8.5z"

          strokeWidth="2"

          strokeLinejoin="round"
        />

      </svg>

    );

  }



  if (
    tipo ===
    'solicitudes'
  ) {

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
          d="M3 7h7l2 2h9v10H3V7z"

          strokeWidth="2"

          strokeLinejoin="round"
        />

      </svg>

    );

  }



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
        d="M5 4h14v16H5V4zM8 8h8M8 12h8M8 16h5"

        strokeWidth="2"

        strokeLinecap="round"

        strokeLinejoin="round"
      />

    </svg>

  );

}



function IconoMetrica({
  tipo
}) {

  if (
    tipo ===
    'usuario'
  ) {

    return (

      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"

        className="
          w-7
          h-7
        "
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
        />

      </svg>

    );

  }



  if (
    tipo ===
    'reloj'
  ) {

    return (

      <svg
        viewBox="0 0 24 24"

        fill="none"

        stroke="currentColor"

        className="
          w-7
          h-7
        "
      >

        <circle
          cx="12"
          cy="12"
          r="9"

          strokeWidth="2"
        />

        <path
          d="M12 7v5l3 2"

          strokeWidth="2"

          strokeLinecap="round"
        />

      </svg>

    );

  }



  if (
    tipo ===
    'calendario'
  ) {

    return (

      <svg
        viewBox="0 0 24 24"

        fill="none"

        stroke="currentColor"

        className="
          w-7
          h-7
        "
      >

        <path
          d="M4 6h16v14H4V6zM7 3v6M17 3v6M4 10h16"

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

      className="
        w-7
        h-7
      "
    >

      <path
        d="M7 3h7l4 4v14H7V3zM14 3v5h5M10 12h5M10 16h5"

        strokeWidth="2"

        strokeLinejoin="round"
      />

    </svg>

  );

}



function IconoMenu() {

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



function IconoSalir() {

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



function IconoAlerta() {

  return (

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

  );

}
