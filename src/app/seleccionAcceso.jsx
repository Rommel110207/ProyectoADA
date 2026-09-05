import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';

import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import estudianteImg from '../assets/estudiante.jpg';
import docenteImg from '../assets/docente.jpg';
import adiSaludando from '../assets/adi_saludando.svg';

import { supabase } from '../lib/supabaseClient';
import { obtenerPerfilUsuario } from '../features/auth/authService';

const DESTINO_POR_ROL = {
  ESTUDIANTE: '/seleccionGrado',
  DOCENTE: '/panelDocente',
  ADMINISTRADOR: '/panelAdmin',
  AUDITOR: '/auditoria',
};


export default function SeleccionAcceso() {

  const navigate = useNavigate();
  const location = useLocation();

  const [menuAbierto, setMenuAbierto] = useState(false);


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
          'Error verificando sesión en selección de acceso:',
          err
        );

      }

    };


    verificarSesion();

  }, [navigate]);


  /* ======================================================
     SCROLL RECIBIDO DESDE OTRAS PANTALLAS
  ====================================================== */

  useEffect(() => {

    if (location.state?.scrollTo) {

      const elemento =
        document.getElementById(
          location.state.scrollTo
        );


      if (elemento) {

        setTimeout(() => {

          elemento.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });

        }, 100);

      }

    }

  }, [location.state]);


  /* ======================================================
     NAVEGACIÓN PÚBLICA
  ====================================================== */

  const irAInicio = () => {

    setMenuAbierto(false);

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });

  };


  const irASeccion = (id) => {

    setMenuAbierto(false);

    const elemento =
      document.getElementById(id);


    if (elemento) {

      elemento.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });

    }

  };


  const irAAccesoInstitucional = () => {

    setMenuAbierto(false);

    navigate('/login', {
      state: {
        rol: 'auditor'
      }
    });

  };


  const irALoginEstudiante = () => {

    navigate('/login', {
      state: {
        rol: 'estudiante'
      }
    });

  };


  const irALoginDocente = () => {

    navigate('/login', {
      state: {
        rol: 'docente'
      }
    });

  };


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
          NAVIGATION BAR PÚBLICO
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
              NAVEGACIÓN DESKTOP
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
                px-6
                py-2.5
                rounded-full
                bg-ada-purple-disabled
                text-ada-purple
                text-sm
                font-display
                font-bold
                transition-all
              "
            >
              Inicio
            </button>


            <button
              type="button"
              onClick={() =>
                irASeccion('conoce-ada')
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
                irASeccion('como-funciona')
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

          </nav>



          {/* =================================================
              ACCESO INSTITUCIONAL
          ================================================= */}

          <button
            type="button"
            onClick={irAAccesoInstitucional}
            className="
              hidden
              md:flex
              items-center
              gap-2
              text-sm
              font-display
              font-bold
              text-ada-text-secondary
              hover:text-ada-purple
              transition-colors
            "
          >
            Acceso institucional
          </button>



          {/* =================================================
              HAMBURGUESA
          ================================================= */}

          <button
            type="button"

            onClick={() =>
              setMenuAbierto(
                (estadoActual) =>
                  !estadoActual
              )
            }

            aria-label={
              menuAbierto
                ? 'Cerrar menú'
                : 'Abrir menú'
            }

            aria-expanded={menuAbierto}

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
              hover:text-ada-purple
              transition-colors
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
                    w-full
                    text-left
                    px-4
                    py-3
                    rounded-xl
                    bg-ada-purple-disabled
                    text-ada-purple
                    font-display
                    font-bold
                    text-sm
                  "
                >
                  Inicio
                </button>


                <button
                  type="button"
                  onClick={() =>
                    irASeccion('conoce-ada')
                  }
                  className="
                    w-full
                    text-left
                    px-4
                    py-3
                    rounded-xl
                    font-display
                    font-bold
                    text-sm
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
                    irASeccion('como-funciona')
                  }
                  className="
                    w-full
                    text-left
                    px-4
                    py-3
                    rounded-xl
                    font-display
                    font-bold
                    text-sm
                    text-ada-text-secondary
                    hover:bg-ada-purple-disabled
                    hover:text-ada-purple
                  "
                >
                  Cómo funciona
                </button>


                <div
                  className="
                    my-2
                    border-t
                    border-ada-bg-secondary
                  "
                />


                <button
                  type="button"
                  onClick={irAAccesoInstitucional}
                  className="
                    w-full
                    text-left
                    px-4
                    py-3
                    rounded-xl
                    font-display
                    font-bold
                    text-sm
                    text-ada-purple
                    hover:bg-ada-purple-disabled
                  "
                >
                  Acceso institucional
                </button>

              </nav>

            </div>

          )
        }

      </header>



      {/* ==================================================
          CONTENIDO
      ================================================== */}

      <main
        className="
          flex-1
          flex
          flex-col
        "
      >


        {/* ==================================================
            INICIO
        ================================================== */}

        <section
          id="inicio"
          className="
            min-h-[calc(100vh-80px)]
            flex
            flex-col
            items-center
            justify-center
            px-6
            py-12
            text-center
          "
        >


          {/* ENCABEZADO */}

          <div
            className="
              w-full
              max-w-3xl
              mb-12
            "
          >

            <p
              className="
                text-ada-purple
                font-display
                font-bold
                text-sm
                md:text-base
                mb-2
              "
            >
              Bienvenida a ADA
            </p>


            <h1
              className="
                text-3xl
                md:text-4xl
                font-display
                font-black
                text-ada-text
                mb-2
              "
            >
              ¿Cómo deseas ingresar?
            </h1>


            <p
              className="
                text-ada-text-secondary
                font-medium
                text-sm
              "
            >
              Elige tu tipo de acceso para iniciar sesión
            </p>

          </div>



          {/* ==================================================
              PANELES DE ACCESO
          ================================================== */}

          <div
            className="
              grid
              grid-cols-1
              md:grid-cols-2
              gap-8
              w-full
              max-w-3xl
            "
          >


            {/* =================================================
                ESTUDIANTE
            ================================================= */}

            <div
              className="
                bg-white
                rounded-3xl
                p-5
                border
                border-ada-bg-secondary
                shadow-sm
                flex
                flex-col
                text-left
                hover:border-ada-purple/40
                hover:shadow-md
                transition-all
                group
              "
            >

              <div
                className="
                  w-full
                  h-40
                  rounded-2xl
                  overflow-hidden
                  bg-ada-purple-disabled
                  mb-6
                "
              >

                <img
                  src={estudianteImg}
                  alt="Estudiante"
                  className="
                    w-full
                    h-full
                    object-cover
                    object-center
                  "
                />

              </div>


              <div className="mb-4">

                <span
                  className="
                    inline-flex
                    bg-ada-purple-disabled
                    text-ada-purple
                    text-xs
                    font-display
                    font-bold
                    px-3
                    py-1
                    rounded-full
                    uppercase
                    tracking-wider
                  "
                >
                  Aprende
                </span>

              </div>


              <h2
                className="
                  text-2xl
                  font-display
                  font-black
                  text-ada-text
                  group-hover:text-ada-purple
                  transition-colors
                  mb-3
                "
              >
                Estudiante
              </h2>


              <p
                className="
                  text-sm
                  text-ada-text-secondary
                  font-medium
                  leading-relaxed
                  mb-8
                "
              >
                Ingresa con tu cuenta para continuar tu ruta de aprendizaje.
              </p>


              <button
                type="button"
                onClick={irALoginEstudiante}
                className="
                  mt-auto
                  w-full
                  bg-ada-purple
                  hover:bg-ada-purple-hover
                  active:bg-ada-purple-pressed
                  text-white
                  font-display
                  font-bold
                  py-3.5
                  rounded-xl
                  transition-all
                  text-sm
                  shadow-sm
                "
              >
                Soy estudiante
              </button>

            </div>



            {/* =================================================
                DOCENTE
            ================================================= */}

            <div
              className="
                bg-white
                rounded-3xl
                p-5
                border
                border-ada-bg-secondary
                shadow-sm
                flex
                flex-col
                text-left
                hover:border-[#18AFA5]/40
                hover:shadow-md
                transition-all
                group
              "
            >

              <div
                className="
                  w-full
                  h-40
                  rounded-2xl
                  overflow-hidden
                  bg-[#E6F7F5]
                  mb-6
                "
              >

                <img
                  src={docenteImg}
                  alt="Docente"
                  className="
                    w-full
                    h-full
                    object-cover
                    object-center
                  "
                />

              </div>


              <div className="mb-4">

                <span
                  className="
                    inline-flex
                    bg-[#E6F7F5]
                    text-[#087A75]
                    text-xs
                    font-display
                    font-bold
                    px-3
                    py-1
                    rounded-full
                    uppercase
                    tracking-wider
                  "
                >
                  Gestión
                </span>

              </div>


              <h2
                className="
                  text-2xl
                  font-display
                  font-black
                  text-ada-text
                  group-hover:text-[#087A75]
                  transition-colors
                  mb-3
                "
              >
                Docente
              </h2>


              <p
                className="
                  text-sm
                  text-ada-text-secondary
                  font-medium
                  leading-relaxed
                  mb-8
                "
              >
                Prepara clases, consulta recursos y acompaña el progreso del grupo.
              </p>


              <button
                type="button"
                onClick={irALoginDocente}
                className="
                  mt-auto
                  w-full
                  bg-[#18AFA5]
                  hover:bg-[#087A75]
                  active:bg-[#075F5A]
                  text-white
                  font-display
                  font-bold
                  py-3.5
                  rounded-xl
                  transition-all
                  text-sm
                  shadow-sm
                "
              >
                Soy docente
              </button>

            </div>

          </div>



          {/* ==================================================
              REGISTRO
          ================================================== */}

          <div
            className="
              mt-12
              space-y-4
            "
          >

            <p
              className="
                text-sm
                text-ada-text-secondary
                font-medium
              "
            >

              ¿No tienes cuenta?{' '}

              <Link
                to="/registro"
                className="
                  text-ada-purple
                  font-display
                  font-bold
                  hover:text-ada-purple-hover
                  ml-1
                "
              >
                Regístrate / Crear cuenta aquí
              </Link>

            </p>


            <p
              className="
                text-xs
                text-ada-text-secondary/70
                font-medium
              "
            >

              ¿Eres administrador o auditor?{' '}

              <button
                type="button"
                onClick={irAAccesoInstitucional}
                className="
                  text-ada-text-secondary
                  font-display
                  font-bold
                  hover:text-ada-text
                  ml-1
                "
              >
                Acceso institucional
              </button>

            </p>

          </div>

        </section>



        {/* ==================================================
            CONOCE ADA
        ================================================== */}

        <section
          id="conoce-ada"
          className="
            scroll-mt-20
            bg-ada-bg
          "
        >


          {/* ==================================================
              HERO CONOCE ADA
          ================================================== */}

          <div
            className="
              bg-ada-purple-disabled
              border-y
              border-ada-bg-secondary
            "
          >

            <div
              className="
                max-w-7xl
                mx-auto
                px-6
                md:px-10
                py-14
                md:py-16
                grid
                grid-cols-1
                lg:grid-cols-[1.15fr_0.85fr]
                items-center
                gap-8
              "
            >


              {/* =================================================
                  TEXTO HERO
              ================================================= */}

              <div>

                <p
                  className="
                    text-ada-purple
                    font-display
                    font-bold
                    text-base
                    mb-4
                  "
                >
                  Conoce ADA
                </p>


                <h2
                  className="
                    text-3xl
                    md:text-4xl
                    lg:text-5xl
                    font-display
                    font-black
                    text-ada-text
                    leading-tight
                    max-w-2xl
                  "
                >
                  Aprender tus derechos también es aprender a cuidarte.
                </h2>


                <p
                  className="
                    text-ada-text-secondary
                    text-base
                    md:text-lg
                    leading-relaxed
                    mt-6
                    max-w-xl
                  "
                >
                  Una plataforma educativa que transforma contenidos
                  en experiencias guiadas, seguras e interactivas.
                </p>



                {/* BOTONES HERO */}

                <div
                  className="
                    flex
                    flex-col
                    sm:flex-row
                    gap-4
                    mt-8
                  "
                >

                  <button
                    type="button"
                    onClick={() =>
                      irASeccion('inicio')
                    }
                    className="
                      bg-ada-purple
                      hover:bg-ada-purple-hover
                      active:bg-ada-purple-pressed
                      text-white
                      font-display
                      font-bold
                      min-w-[180px]
                      px-8
                      py-3.5
                      rounded-xl
                      transition-all
                      shadow-sm
                    "
                  >
                    Iniciar sesión
                  </button>


                  <button
                    type="button"
                    onClick={() =>
                      irASeccion('identidad-ada')
                    }
                    className="
                      bg-white
                      border-2
                      border-ada-purple
                      text-ada-purple
                      hover:bg-ada-purple-disabled
                      font-display
                      font-bold
                      min-w-[180px]
                      px-8
                      py-3.5
                      rounded-xl
                      transition-all
                    "
                  >
                    Explorar más
                  </button>

                </div>

              </div>



              {/* =================================================
                  ADI
              ================================================= */}

              <div
                className="
                  hidden
                  sm:flex
                  items-center
                  justify-center
                  lg:justify-end
                  relative
                  min-h-[310px]
                "
              >

                <div
                  className="
                    absolute
                    w-72
                    h-72
                    bg-ada-purple/10
                    rounded-full
                    blur-3xl
                  "
                />


                <img
                  src={adiSaludando}
                  alt="Adi, guía virtual de ADA"
                  className="
                    relative
                    z-10
                    w-64
                    md:w-72
                    lg:w-[340px]
                    max-h-[330px]
                    object-contain
                  "
                />

              </div>

            </div>

          </div>



          {/* ==================================================
              TRES PASOS VISUALES
          ================================================== */}

          <div
            className="
              max-w-7xl
              mx-auto
              px-6
              md:px-10
              py-14
            "
          >

            <div
              className="
                grid
                grid-cols-1
                md:grid-cols-3
                gap-6
              "
            >


              {/* PASO 1 */}

              <article
                className="
                  bg-white
                  rounded-3xl
                  border
                  border-ada-bg-secondary
                  shadow-sm
                  p-7
                  min-h-[190px]
                  hover:shadow-md
                  transition-all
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
                      rounded-full
                      bg-ada-purple
                      text-white
                      flex
                      items-center
                      justify-center
                      shrink-0
                      font-display
                      font-black
                    "
                  >
                    1
                  </div>


                  <div>

                    <h3
                      className="
                        text-xl
                        font-display
                        font-black
                        text-ada-text
                        mb-2
                      "
                    >
                      Elige tu grado
                    </h3>


                    <p
                      className="
                        text-sm
                        text-ada-text-secondary
                        leading-relaxed
                      "
                    >
                      Accede a la ruta de aprendizaje que corresponde a tu nivel.
                    </p>

                  </div>

                </div>

              </article>



              {/* PASO 2 */}

              <article
                className="
                  bg-white
                  rounded-3xl
                  border
                  border-ada-bg-secondary
                  shadow-sm
                  p-7
                  min-h-[190px]
                  hover:shadow-md
                  transition-all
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
                      rounded-full
                      bg-[#18AFA5]
                      text-white
                      flex
                      items-center
                      justify-center
                      shrink-0
                      font-display
                      font-black
                    "
                  >
                    2
                  </div>


                  <div>

                    <h3
                      className="
                        text-xl
                        font-display
                        font-black
                        text-ada-text
                        mb-2
                      "
                    >
                      Explora y participa
                    </h3>


                    <p
                      className="
                        text-sm
                        text-ada-text-secondary
                        leading-relaxed
                      "
                    >
                      Aprende mediante contenidos, actividades, retos y minijuegos.
                    </p>

                  </div>

                </div>

              </article>



              {/* PASO 3 */}

              <article
                className="
                  bg-white
                  rounded-3xl
                  border
                  border-ada-bg-secondary
                  shadow-sm
                  p-7
                  min-h-[190px]
                  hover:shadow-md
                  transition-all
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
                      rounded-full
                      bg-[#FFC857]
                      text-ada-text
                      flex
                      items-center
                      justify-center
                      shrink-0
                      font-display
                      font-black
                    "
                  >
                    3
                  </div>


                  <div>

                    <h3
                      className="
                        text-xl
                        font-display
                        font-black
                        text-ada-text
                        mb-2
                      "
                    >
                      Aprende y avanza
                    </h3>


                    <p
                      className="
                        text-sm
                        text-ada-text-secondary
                        leading-relaxed
                      "
                    >
                      Recibe retroalimentación y seguimiento mientras avanzas.
                    </p>

                  </div>

                </div>

              </article>

            </div>

          </div>



          {/* ==================================================
              IDENTIDAD ADA
          ================================================== */}

          <div
            id="identidad-ada"
            className="
              scroll-mt-24
              max-w-6xl
              mx-auto
              px-6
              md:px-10
              pb-20
            "
          >


            {/* ==================================================
                QUÉ ES ADA
            ================================================== */}

            <article
              className="
                bg-white
                rounded-3xl
                border
                border-ada-bg-secondary
                shadow-sm
                p-8
                md:p-10
                mb-8
              "
            >

              <p
                className="
                  text-ada-purple
                  font-display
                  font-bold
                  text-xs
                  uppercase
                  tracking-widest
                  mb-2
                "
              >
                Nuestra identidad
              </p>


              <h3
                className="
                  text-2xl
                  md:text-3xl
                  font-display
                  font-black
                  text-ada-text
                  mb-5
                "
              >
                ¿Qué es ADA?
              </h3>


              <p
                className="
                  text-ada-text-secondary
                  leading-relaxed
                  max-w-4xl
                "
              >
                ADA, Aplicación Didáctica de Aprendizaje, es una
                plataforma educativa web gamificada dirigida a estudiantes
                y docentes de Nicaragua. Mediante narrativas, retos,
                minijuegos y retroalimentación inmediata, transforma los
                contenidos de Derechos y Dignidad de las Mujeres en
                experiencias adecuadas a cada etapa educativa.
              </p>

            </article>



            {/* ==================================================
                MISIÓN + VISIÓN
            ================================================== */}

            <div
              className="
                grid
                grid-cols-1
                md:grid-cols-2
                gap-6
                mb-8
              "
            >


              {/* MISIÓN */}

              <article
                className="
                  bg-ada-purple-disabled
                  rounded-3xl
                  p-8
                "
              >

                <span
                  className="
                    text-xs
                    text-ada-purple
                    font-display
                    font-bold
                    uppercase
                    tracking-widest
                  "
                >
                  Nuestra misión
                </span>


                <h3
                  className="
                    text-2xl
                    font-display
                    font-black
                    text-ada-text
                    mt-3
                    mb-4
                  "
                >
                  Misión
                </h3>


                <p
                  className="
                    text-sm
                    text-ada-text-secondary
                    leading-relaxed
                  "
                >
                  En ADA acompañamos a estudiantes y docentes en el aprendizaje
                  de los Derechos y Dignidad de la Mujer, ofreciéndoles una
                  plataforma web gamificada que convierte la equidad de género,
                  la prevención de la violencia y la igualdad de oportunidades
                  en experiencias interactivas, accesibles y significativas,
                  dentro y fuera del aula.
                </p>

              </article>



              {/* VISIÓN */}

              <article
                className="
                  bg-[#E6F7F5]
                  rounded-3xl
                  p-8
                "
              >

                <span
                  className="
                    text-xs
                    text-[#087A75]
                    font-display
                    font-bold
                    uppercase
                    tracking-widest
                  "
                >
                  Hacia dónde vamos
                </span>


                <h3
                  className="
                    text-2xl
                    font-display
                    font-black
                    text-ada-text
                    mt-3
                    mb-4
                  "
                >
                  Visión
                </h3>


                <p
                  className="
                    text-sm
                    text-ada-text-secondary
                    leading-relaxed
                  "
                >
                  Ser la plataforma educativa de referencia en Nicaragua
                  para la enseñanza de los Derechos y Dignidad de la Mujer,
                  reconocida por transformar el aprendizaje en una experiencia
                  participativa, inclusiva y centrada en el estudiante,
                  mediante la innovación y la gamificación.
                </p>

              </article>

            </div>



            {/* ==================================================
                VALORES
            ================================================== */}

            <div
              className="
                bg-white
                border
                border-ada-bg-secondary
                shadow-sm
                rounded-3xl
                p-8
                md:p-10
                mb-8
              "
            >

              <div className="mb-8">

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
                  Nuestro ADN
                </p>


                <h3
                  className="
                    text-2xl
                    md:text-3xl
                    font-display
                    font-black
                    text-ada-text
                  "
                >
                  Valores de ADA
                </h3>

              </div>



              <div
                className="
                  grid
                  grid-cols-1
                  sm:grid-cols-2
                  lg:grid-cols-5
                  gap-4
                "
              >

                <TarjetaValor
                  titulo="Innovación"
                  fondo="#5B2DBD"
                />

                <TarjetaValor
                  titulo="Igualdad"
                  fondo="#202033"
                />

                <TarjetaValor
                  titulo="Inclusión"
                  fondo="#18AFA5"
                />

                <TarjetaValor
                  titulo="Accesibilidad"
                  fondo="#7C4FFF"
                />

                <TarjetaValor
                  titulo="Compromiso educativo"
                  fondo="#5B2DBD"
                />

              </div>

            </div>



            {/* ==================================================
                PRINCIPIOS
            ================================================== */}

            <div
              className="
                bg-white
                border
                border-ada-bg-secondary
                rounded-3xl
                p-8
                md:p-10
                shadow-sm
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
                Nuestra forma de trabajar
              </p>


              <h3
                className="
                  text-2xl
                  md:text-3xl
                  font-display
                  font-black
                  text-ada-text
                  mb-7
                "
              >
                Principios de ADA
              </h3>


              <div
                className="
                  grid
                  grid-cols-1
                  md:grid-cols-2
                  gap-4
                "
              >

                <PrincipioADA
                  numero="1"
                  texto="El estudiante es el centro del aprendizaje."
                />

                <PrincipioADA
                  numero="2"
                  texto="La tecnología debe facilitar el acceso a la educación."
                />

                <PrincipioADA
                  numero="3"
                  texto="Aprender también puede ser una experiencia divertida y motivadora."
                />

                <PrincipioADA
                  numero="4"
                  texto="La inclusión, la igualdad y el respeto orientan todas las decisiones de la plataforma."
                />

                <PrincipioADA
                  numero="5"
                  texto="La innovación impulsa la mejora continua de la experiencia educativa."
                />

              </div>

            </div>

          </div>

        </section>



        {/* ==================================================
            CÓMO FUNCIONA
        ================================================== */}

        <section
          id="como-funciona"
          className="
            scroll-mt-24
            px-6
            py-20
            bg-ada-bg
          "
        >

          <div
            className="
              max-w-6xl
              mx-auto
            "
          >


            {/* ENCABEZADO */}

            <div
              className="
                text-center
                max-w-2xl
                mx-auto
                mb-12
              "
            >

              <p
                className="
                  text-ada-purple
                  font-display
                  font-bold
                  text-xs
                  uppercase
                  tracking-widest
                  mb-2
                "
              >
                Cómo funciona
              </p>


              <h2
                className="
                  text-3xl
                  md:text-4xl
                  font-display
                  font-black
                  text-ada-text
                  mb-3
                "
              >
                Una experiencia para cada perfil
              </h2>


              <p
                className="
                  text-sm
                  md:text-base
                  text-ada-text-secondary
                  leading-relaxed
                "
              >
                ADA ofrece un recorrido pensado para estudiantes
                y otro para docentes, de acuerdo con las necesidades
                de cada perfil.
              </p>

            </div>



            {/* ==================================================
                DOS PANELES
            ================================================== */}

            <div
              className="
                grid
                grid-cols-1
                lg:grid-cols-2
                gap-8
              "
            >


              {/* =================================================
                  ESTUDIANTE
              ================================================= */}

              <PanelFuncionamiento
                tipo="estudiante"
                titulo="Estudiantes"
                descripcion="Aprende mediante actividades, retos y minijuegos adaptados a tu grado y unidad."
                colorPrincipal="#5B2DBD"
                colorFondo="#ECEAFD"
                pasos={[
                  {
                    titulo: 'Ingresa a tu cuenta',
                    descripcion:
                      'Inicia sesión con tu perfil de estudiante.'
                  },
                  {
                    titulo: 'Selecciona tu grado',
                    descripcion:
                      'ADA organiza las unidades y actividades correspondientes a tu nivel escolar.'
                  },
                  {
                    titulo: 'Aprende jugando',
                    descripcion:
                      'Participa en minijuegos, actividades y retos relacionados con cada contenido.'
                  },
                  {
                    titulo: 'Observa tus logros',
                    descripcion:
                      'Acumula puntos, completa actividades y consigue insignias mientras avanzas.'
                  }
                ]}
                textoBoton="Ingresar como estudiante"
                onClick={irALoginEstudiante}
              />



              {/* =================================================
                  DOCENTE
              ================================================= */}

              <PanelFuncionamiento
                tipo="docente"
                titulo="Docentes"
                descripcion="Consulta recursos y acompaña el proceso de aprendizaje de tus estudiantes."
                colorPrincipal="#18AFA5"
                colorFondo="#E6F7F5"
                pasos={[
                  {
                    titulo: 'Ingresa a tu cuenta',
                    descripcion:
                      'Accede con tu perfil de docente.'
                  },
                  {
                    titulo: 'Consulta contenidos',
                    descripcion:
                      'Explora las unidades, actividades y recursos disponibles para los distintos grados.'
                  },
                  {
                    titulo: 'Acompaña al grupo',
                    descripcion:
                      'Apoya la participación y el desarrollo de las actividades de tus estudiantes.'
                  },
                  {
                    titulo: 'Revisa el progreso',
                    descripcion:
                      'Consulta el avance de los estudiantes y acompaña su proceso de aprendizaje.'
                  }
                ]}
                textoBoton="Ingresar como docente"
                onClick={irALoginDocente}
              />

            </div>

          </div>

        </section>

      </main>

    </div>

  );

}



/* =========================================================
   TARJETA DE VALOR
========================================================= */

function TarjetaValor({
  titulo,
  fondo
}) {

  return (

    <div
      style={{
        backgroundColor: fondo
      }}
      className="
        min-h-[135px]
        rounded-2xl
        px-5
        flex
        items-center
        justify-center
        text-center
        shadow-sm
      "
    >

      <p
        className="
          text-white
          font-display
          font-bold
          text-base
        "
      >
        {titulo}
      </p>

    </div>

  );

}



/* =========================================================
   PRINCIPIO ADA
========================================================= */

function PrincipioADA({
  numero,
  texto
}) {

  return (

    <div
      className="
        bg-ada-bg
        rounded-2xl
        p-5
        flex
        items-start
        gap-4
      "
    >

      <div
        className="
          w-9
          h-9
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
        {numero}
      </div>


      <p
        className="
          text-sm
          text-ada-text
          font-medium
          leading-relaxed
          pt-2
        "
      >
        {texto}
      </p>

    </div>

  );

}



/* =========================================================
   PANEL CÓMO FUNCIONA
========================================================= */

function PanelFuncionamiento({
  tipo,
  titulo,
  descripcion,
  colorPrincipal,
  colorFondo,
  pasos,
  textoBoton,
  onClick
}) {

  return (

    <article
      className="
        bg-white
        rounded-3xl
        border
        border-ada-bg-secondary
        shadow-sm
        overflow-hidden
      "
    >


      {/* CABECERA */}

      <div
        style={{
          backgroundColor: colorFondo
        }}
        className="
          px-8
          py-8
          border-b
          border-ada-bg-secondary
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
            style={{
              backgroundColor: colorPrincipal
            }}
            className="
              w-16
              h-16
              shrink-0
              rounded-2xl
              text-white
              flex
              items-center
              justify-center
              shadow-sm
            "
          >

            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-8 h-8"
              stroke="currentColor"
            >

              <circle
                cx="12"
                cy="8"
                r="3.5"
                strokeWidth="2"
              />

              <path
                d="
                  M5.5 20
                  C5.5 16.4 8.4 13.5 12 13.5
                  C15.6 13.5 18.5 16.4 18.5 20
                "
                strokeWidth="2"
                strokeLinecap="round"
              />

            </svg>

          </div>


          <div>

            <span
              style={{
                color: colorPrincipal
              }}
              className="
                text-xs
                font-display
                font-bold
                uppercase
                tracking-widest
              "
            >
              Portal
            </span>


            <h3
              className="
                text-2xl
                font-display
                font-black
                text-ada-text
                mt-1
              "
            >
              {titulo}
            </h3>

          </div>

        </div>


        <p
          className="
            text-sm
            text-ada-text-secondary
            leading-relaxed
            mt-5
          "
        >
          {descripcion}
        </p>

      </div>



      {/* PASOS */}

      <div
        className="
          p-8
          space-y-6
        "
      >

        {
          pasos.map(
            (
              paso,
              index
            ) => (

              <div
                key={
                  `${tipo}-${index}`
                }
                className="
                  flex
                  gap-4
                  items-start
                "
              >

                <div
                  style={{
                    backgroundColor:
                      colorFondo,

                    color:
                      colorPrincipal
                  }}
                  className="
                    w-10
                    h-10
                    shrink-0
                    rounded-xl
                    flex
                    items-center
                    justify-center
                    font-display
                    font-black
                  "
                >
                  {index + 1}
                </div>


                <div>

                  <h4
                    className="
                      font-display
                      font-bold
                      text-ada-text
                    "
                  >
                    {paso.titulo}
                  </h4>


                  <p
                    className="
                      text-sm
                      text-ada-text-secondary
                      mt-1
                      leading-relaxed
                    "
                  >
                    {paso.descripcion}
                  </p>

                </div>

              </div>

            )
          )
        }



        {/* BOTÓN */}

        <button
          type="button"
          onClick={onClick}
          style={{
            backgroundColor:
              colorPrincipal
          }}
          className="
            w-full
            mt-4
            text-white
            font-display
            font-bold
            py-3.5
            rounded-xl
            transition-all
            shadow-sm
            hover:brightness-90
          "
        >
          {textoBoton}
        </button>

      </div>

    </article>

  );

}