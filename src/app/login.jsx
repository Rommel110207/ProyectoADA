import React, { useEffect, useState } from 'react';

import {
  useLocation,
  useNavigate,
  Link
} from 'react-router-dom';

import logoHorizontal from '../assets/logo-ada-horizontal.svg';

import adiSaludando from '../assets/adi_saludando.svg';

import {
  iniciarSesion,
  obtenerPerfilUsuario
} from '../features/auth/authService';

import { supabase } from '../lib/supabaseClient';



/* =========================================================
   ROLES PERMITIDOS SEGÚN PORTAL
========================================================= */

const ROLES_PERMITIDOS = {

  estudiante: [
    'ESTUDIANTE'
  ],

  docente: [
    'DOCENTE'
  ],

  auditor: [
    'ADMINISTRADOR',
    'AUDITOR'
  ],

};



/* =========================================================
   DESTINO DESPUÉS DEL LOGIN
========================================================= */

const DESTINO_POR_ROL = {

  ESTUDIANTE:
    '/seleccionGrado',

  DOCENTE:
    '/panelDocente',

  ADMINISTRADOR:
    '/panelAdmin',

  AUDITOR:
    '/auditoria',

};



export default function Login() {

  const navigate =
    useNavigate();

  const location =
    useLocation();



  /* ======================================================
     PORTAL SELECCIONADO
  ====================================================== */

  const rolSeleccionado =
    location.state?.rol ||
    'estudiante';



  /* ======================================================
     ESTADOS
  ====================================================== */

  const [email, setEmail] =
    useState('');

  const [password, setPassword] =
    useState('');

  const [error, setError] =
    useState('');

  const [cargando, setCargando] =
    useState(false);

  const [menuAbierto, setMenuAbierto] =
    useState(false);



  /* ======================================================
     VERIFICAR SESIÓN ACTIVA PARA EVITAR VOLVER ATRÁS
  ====================================================== */

  useEffect(() => {

    const verificarSesion = async () => {

      try {

        const {
          data: { user }
        } = await supabase.auth.getUser();


        if (user) {

          const {
            data: perfil
          } = await obtenerPerfilUsuario(
            user.id
          );


          if (
            perfil &&
            perfil.activo !== false
          ) {

            const destino =
              DESTINO_POR_ROL[
                perfil.tipousuario
              ] || '/seleccionGrado';


            navigate(
              destino,
              {
                replace: true
              }
            );

          }

        }

      } catch (err) {

        console.error(
          'Error verificando sesión en login:',
          err
        );

      }

    };


    verificarSesion();

  }, [navigate]);



  /* ======================================================
     SABER SI ES ACCESO INSTITUCIONAL
  ====================================================== */

  const esInstitucional =
    rolSeleccionado ===
    'auditor';



  /* ======================================================
     CONFIGURACIÓN VISUAL POR ROL
  ====================================================== */

  const configuraciones = {

    estudiante: {

      titulo:
        'Continúa tu experiencia',

      badge:
        'INICIAR SESIÓN',

      subtitulo:
        'Ingresa con los datos de tu centro educativo.',

      tituloPanel:
        '¡Hola!',

      textoPanel:
        'Inicia sesión para continuar tu ruta de aprendizaje con ADA.',

      badgeClase:
        'bg-ada-purple-disabled text-ada-purple',

      botonClase:
        `
          bg-ada-purple
          hover:bg-ada-purple-hover
          active:bg-ada-purple-pressed
        `,

      panelClase:
        `
          bg-gradient-to-br
          from-[#7C4FFF]
          to-[#5B2DBD]
        `,

    },


    docente: {

      titulo:
        'Continúa tu experiencia',

      badge:
        'ACCESO DOCENTE',

      subtitulo:
        'Ingresa con tus credenciales para acceder a tu panel docente.',

      tituloPanel:
        'Portal docente',

      textoPanel:
        'Acompaña el aprendizaje y consulta el progreso de tus estudiantes.',

      badgeClase:
        'bg-[#E6F7F5] text-[#087A75]',

      botonClase:
        `
          bg-[#18AFA5]
          hover:bg-[#087A75]
          active:bg-[#075F5A]
        `,

      panelClase:
        `
          bg-gradient-to-br
          from-[#18AFA5]
          to-[#087A75]
        `,

    },


    auditor: {

      titulo:
        'Acceso institucional',

      badge:
        'AUDITORÍA',

      subtitulo:
        'Ingresa con tus credenciales institucionales.',

      tituloPanel:
        'Portal institucional',

      textoPanel:
        'Accede a las herramientas administrativas y de auditoría de ADA.',

      badgeClase:
        'bg-[#ECEAFD] text-[#6B667A]',

      botonClase:
        `
          bg-[#202033]
          hover:bg-[#2A2840]
          active:bg-[#141420]
        `,

      panelClase:
        `
          bg-[#202033]
        `,

    },

  };



  const config =
    configuraciones[
      rolSeleccionado
    ] ||
    configuraciones.estudiante;



  /* ======================================================
     NAVEGACIÓN PÚBLICA
  ====================================================== */

  const irAInicio = () => {

    setMenuAbierto(false);

    navigate('/');

  };



  /*
    Estas opciones vuelven al portal público.

    Si tu SeleccionAcceso maneja scroll por state,
    puede leer location.state.scrollTo.
  */

  const irASeccionPublica = (
    seccion
  ) => {

    setMenuAbierto(false);

    navigate(
      '/',
      {
        state: {
          scrollTo:
            seccion
        }
      }
    );

  };



  const cambiarTipoAcceso = () => {

    setMenuAbierto(false);

    navigate(
      '/seleccionAcceso'
    );

  };



  /* ======================================================
     LOGIN
  ====================================================== */

  const handleLogin = async (
    e
  ) => {

    e.preventDefault();

    setError('');

    setCargando(true);


    try {

      /* ---------------------------------------------------
         1. AUTENTICAR
      --------------------------------------------------- */

      const {
        data,
        error: authError
      } =
        await iniciarSesion({
          email,
          password
        });


      if (authError) {
        throw authError;
      }



      if (
        !data?.user
      ) {

        throw new Error(
          'No se pudo iniciar sesión.'
        );

      }



      /* ---------------------------------------------------
         2. PERFIL DE USUARIO
      --------------------------------------------------- */

      const {
        data: perfil,
        error: perfilError
      } =
        await obtenerPerfilUsuario(
          data.user.id
        );


      if (
        perfilError ||
        !perfil
      ) {

        throw new Error(
          'No se pudo obtener el perfil del usuario.'
        );

      }



      /* ---------------------------------------------------
         3. CUENTA ACTIVA
      --------------------------------------------------- */

      if (
        perfil.activo ===
        false
      ) {

        await supabase.auth.signOut();


        setError(
          'Tu cuenta está siendo revisada. Espera a que un administrador la active.'
        );


        return;

      }



      /* ---------------------------------------------------
         4. VALIDAR ROL SEGÚN PORTAL
      --------------------------------------------------- */

      const rolesPermitidos =
        ROLES_PERMITIDOS[
          rolSeleccionado
        ] || [];


      if (
        !rolesPermitidos.includes(
          perfil.tipousuario
        )
      ) {

        await supabase.auth.signOut();


        setError(
          'Error: credenciales inválidas para este tipo de acceso.'
        );


        return;

      }



      /* ---------------------------------------------------
         5. DESTINO
      --------------------------------------------------- */

      const destino =
        DESTINO_POR_ROL[
          perfil.tipousuario
        ];


      if (
        !destino
      ) {

        throw new Error(
          'Rol de usuario desconocido.'
        );

      }



      /* ---------------------------------------------------
         6. GUARDAR NOMBRE PARA COMPATIBILIDAD
      --------------------------------------------------- */

      const nombreUsuario =

        perfil.nombrecompleto ||

        perfil.nombreCompleto ||

        perfil.nombreusuario ||

        perfil.nombreUsuario ||

        perfil.nombres ||

        perfil.nombre ||

        data.user.email
          ?.split('@')[0] ||

        'Usuario';


      localStorage.setItem(
        'ada_nombre',
        nombreUsuario
      );



      /* ---------------------------------------------------
         7. REDIRECCIÓN
      --------------------------------------------------- */

      navigate(
        destino,
        {
          replace: true
        }
      );


    } catch (err) {

      console.error(
        'Error al iniciar sesión:',
        err
      );


      setError(
        err.message ||
        'Error al iniciar sesión. Revisa tus credenciales.'
      );


      await supabase.auth.signOut();


    } finally {

      setCargando(false);

    }

  };



  /* ======================================================
     RENDER
  ====================================================== */

  return (

    <div
      className="
        min-h-screen
        bg-ada-bg
        flex
        flex-col
        font-body
      "
    >


      {/* ==================================================
          NAVBAR PÚBLICO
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
              NAVEGACIÓN DESKTOP
          ================================================= */}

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


            {/* INICIO SIEMPRE */}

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

                hover:text-ada-purple
                hover:bg-ada-purple-disabled

                transition-all
              "
            >
              Inicio
            </button>



            {/* ================================================
                SOLO ESTUDIANTE Y DOCENTE

                NO SE MUESTRA PARA ADMIN/AUDITOR
            ================================================ */}

            {!esInstitucional && (

              <>

                <button
                  type="button"

                  onClick={() =>
                    irASeccionPublica(
                      'conoce-ada'
                    )
                  }

                  className="
                    px-5
                    py-2.5
                    rounded-full

                    text-sm
                    font-display
                    font-bold

                    text-ada-text-secondary

                    hover:text-ada-purple
                    hover:bg-ada-purple-disabled

                    transition-all
                  "
                >
                  Conoce ADA
                </button>


                <button
                  type="button"

                  onClick={() =>
                    irASeccionPublica(
                      'como-funciona'
                    )
                  }

                  className="
                    px-5
                    py-2.5
                    rounded-full

                    text-sm
                    font-display
                    font-bold

                    text-ada-text-secondary

                    hover:text-ada-purple
                    hover:bg-ada-purple-disabled

                    transition-all
                  "
                >
                  Cómo funciona
                </button>

              </>

            )}

          </nav>



          {/* CAMBIAR TIPO DE ACCESO DESKTOP */}

          <button
            type="button"

            onClick={
              cambiarTipoAcceso
            }

            className="
              hidden
              md:inline-flex
              items-center

              text-sm
              font-display
              font-bold

              text-ada-text-secondary

              hover:text-ada-purple

              transition-colors
            "
          >
            ← Cambiar tipo de acceso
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

            className="
              md:hidden

              w-11
              h-11

              rounded-xl

              flex
              items-center
              justify-center

              text-ada-text

              hover:bg-ada-purple-disabled

              transition-colors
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



        {/* =================================================
            MENÚ MÓVIL
        ================================================= */}

        {menuAbierto && (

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

                onClick={
                  irAInicio
                }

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
                Inicio
              </button>



              {/* SOLO ESTUDIANTE / DOCENTE */}

              {!esInstitucional && (

                <>

                  <button
                    type="button"

                    onClick={() =>
                      irASeccionPublica(
                        'conoce-ada'
                      )
                    }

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
                    Conoce ADA
                  </button>


                  <button
                    type="button"

                    onClick={() =>
                      irASeccionPublica(
                        'como-funciona'
                      )
                    }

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
                    Cómo funciona
                  </button>

                </>

              )}



              <div
                className="
                  border-t
                  border-ada-bg-secondary
                  my-2
                "
              />


              <button
                type="button"

                onClick={
                  cambiarTipoAcceso
                }

                className="
                  text-left

                  px-4
                  py-3

                  rounded-xl

                  font-display
                  font-bold

                  text-ada-purple

                  hover:bg-ada-purple-disabled
                "
              >
                ← Cambiar tipo de acceso
              </button>

            </nav>

          </div>

        )}

      </header>



      {/* ==================================================
          CONTENIDO LOGIN
      ================================================== */}

      <main
        className="
          flex-1

          flex
          items-center
          justify-center

          px-5
          py-12
          md:py-16
        "
      >

        <div
          className="
            w-full
            max-w-5xl

            grid
            grid-cols-1
            lg:grid-cols-2

            gap-8
          "
        >


          {/* =================================================
              FORMULARIO
          ================================================= */}

          <section
            className="
              bg-white

              rounded-[32px]

              border
              border-ada-bg-secondary

              shadow-sm

              p-7
              sm:p-10
            "
          >


            {/* BADGE */}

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

                ${config.badgeClase}
              `}
            >
              {config.badge}
            </span>



            {/* TÍTULO */}

            <h1
              className="
                text-3xl
                md:text-4xl

                font-display
                font-black

                text-ada-text

                mt-5
              "
            >
              {config.titulo}
            </h1>



            <p
              className="
                text-ada-text-secondary
                font-medium

                mt-3
                mb-10
              "
            >
              {config.subtitulo}
            </p>



            {/* ERROR */}

            {error && (

              <div
                className="
                  bg-[#FDECEC]

                  border
                  border-[#C9363E]/20

                  text-[#9F1F2D]

                  rounded-xl

                  px-4
                  py-3

                  mb-6

                  text-sm
                  font-bold
                "
              >
                {error}
              </div>

            )}



            {/* FORM */}

            <form
              onSubmit={
                handleLogin
              }

              className="
                space-y-6
              "
            >


              {/* EMAIL */}

              <div>

                <label
                  className="
                    block

                    text-sm
                    font-display
                    font-bold

                    text-ada-text

                    mb-2
                  "
                >
                  Correo o usuario
                </label>


                <input
                  type="email"

                  required

                  value={email}

                  onChange={
                    (e) =>
                      setEmail(
                        e.target.value
                      )
                  }

                  placeholder="tu@correo.com"

                  autoComplete="email"

                  className="
                    w-full

                    px-5
                    py-4

                    rounded-xl

                    border
                    border-ada-bg-secondary

                    bg-[#F5F7FE]

                    text-sm
                    text-ada-text

                    font-medium

                    placeholder:text-ada-text-secondary/60

                    focus:outline-none
                    focus:border-ada-purple
                    focus:ring-2
                    focus:ring-ada-purple/20

                    transition-all
                  "
                />

              </div>



              {/* PASSWORD */}

              <div>

                <label
                  className="
                    block

                    text-sm
                    font-display
                    font-bold

                    text-ada-text

                    mb-2
                  "
                >
                  Contraseña
                </label>


                <input
                  type="password"

                  required

                  value={password}

                  onChange={
                    (e) =>
                      setPassword(
                        e.target.value
                      )
                  }

                  placeholder="••••••••"

                  autoComplete="current-password"

                  className="
                    w-full

                    px-5
                    py-4

                    rounded-xl

                    border
                    border-ada-bg-secondary

                    bg-[#F5F7FE]

                    text-sm
                    text-ada-text

                    font-medium

                    focus:outline-none
                    focus:border-ada-purple
                    focus:ring-2
                    focus:ring-ada-purple/20

                    transition-all
                  "
                />

              </div>



              {/* ENTRAR */}

              <button
                type="submit"

                disabled={
                  cargando
                }

                className={`
                  w-full

                  py-4

                  rounded-xl

                  text-white

                  text-sm
                  font-display
                  font-bold

                  shadow-sm

                  transition-all

                  disabled:opacity-50
                  disabled:cursor-not-allowed

                  ${config.botonClase}
                `}
              >
                {cargando
                  ? 'Iniciando sesión...'
                  : 'Entrar'}
              </button>

            </form>



            {/* VOLVER */}

            <button
              type="button"

              onClick={
                cambiarTipoAcceso
              }

              className="
                block
                mx-auto

                mt-8

                text-sm
                font-display
                font-bold

                text-ada-purple

                hover:text-ada-purple-hover
              "
            >
              ← Volver a nuestros portales
            </button>



            {/* REGISTRO
                Solo estudiante/docente.
                NO acceso institucional.
            */}

            {!esInstitucional && (

              <div
                className="
                  mt-8
                  pt-6

                  border-t
                  border-ada-bg-secondary

                  text-center
                "
              >

                <p
                  className="
                    text-xs
                    text-ada-text-secondary
                  "
                >
                  ¿Aún no tienes una cuenta?
                </p>


                <Link
                  to="/registro"

                  className="
                    inline-block

                    mt-2

                    text-sm
                    font-display
                    font-bold

                    text-ada-purple

                    hover:text-ada-purple-hover
                  "
                >
                  Crear cuenta nueva →
                </Link>

              </div>

            )}

          </section>



          {/* =================================================
              PANEL ADI
          ================================================= */}

          <section
            className={`
              relative
              overflow-hidden

              min-h-[560px]

              rounded-[32px]

              p-8

              flex
              flex-col
              items-center
              justify-center

              text-center
              text-white

              ${config.panelClase}
            `}
          >


            {/* DECORACIÓN */}

            <div
              className="
                absolute
                -top-28
                -right-28

                w-72
                h-72

                rounded-full

                bg-white/5
              "
            />


            <div
              className="
                absolute
                -bottom-28
                -left-28

                w-72
                h-72

                rounded-full

                bg-white/5
              "
            />



            {/* CONTENIDO */}

            <div
              className="
                relative
                z-10

                flex
                flex-col
                items-center
              "
            >

              <h2
                className="
                  text-3xl
                  font-display
                  font-black
                "
              >
                {config.tituloPanel}
              </h2>


              <p
                className="
                  max-w-md

                  mt-4

                  text-white/90

                  leading-relaxed
                "
              >
                {config.textoPanel}
              </p>



              <img
                src={adiSaludando}
                alt="Adi"

                className="
                  w-64
                  md:w-72

                  h-auto

                  object-contain

                  mt-12

                  drop-shadow-xl
                "
              />

            </div>

          </section>

        </div>

      </main>

    </div>

  );

}