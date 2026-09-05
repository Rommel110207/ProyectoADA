import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import logoHorizontal from '../assets/logo-ada-horizontal.svg';

import { supabase } from '../lib/supabaseClient';

import {
  obtenerPerfilUsuario
} from '../features/auth/authService';

import {
  obtenerProgresoEstudiante,
  obtenerInsigniasEstudiante
} from '../features/progress/progressService';

import {
  normalizarGrado
} from '../utils/grados';


export default function PerfilProgreso() {

  const navigate = useNavigate();


  /* ======================================================
     ESTADOS
  ====================================================== */

  const [usuarioAuth, setUsuarioAuth] =
    useState(null);

  const [perfil, setPerfil] =
    useState(null);

  const [progreso, setProgreso] =
    useState([]);

  const [insignias, setInsignias] =
    useState([]);

  const [cargando, setCargando] =
    useState(true);

  const [error, setError] =
    useState('');

  const [menuAbierto, setMenuAbierto] =
    useState(false);



  /* ======================================================
     CARGAR INFORMACIÓN REAL DEL USUARIO
  ====================================================== */

  useEffect(() => {

    const cargarDatos = async () => {

      try {

        setCargando(true);
        setError('');


        /* ==============================================
           USUARIO AUTENTICADO
        ============================================== */

        const {
          data: { user },
          error: authError
        } =
          await supabase.auth.getUser();


        if (authError) {
          throw authError;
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


        setUsuarioAuth(
          user
        );


        /* ==============================================
           PERFIL + PROGRESO + INSIGNIAS

           IMPORTANTE:
           progreso e insignias dependen de RLS,
           así que solo se obtienen los datos
           del usuario autenticado.
        ============================================== */

        const [
          resultadoPerfil,
          resultadoProgreso,
          resultadoInsignias
        ] =
          await Promise.allSettled([

            obtenerPerfilUsuario(
              user.id
            ),

            obtenerProgresoEstudiante(),

            obtenerInsigniasEstudiante()

          ]);



        /* PERFIL */

        if (
          resultadoPerfil.status ===
          'fulfilled'
        ) {

          const respuesta =
            resultadoPerfil.value;


          if (
            respuesta?.error
          ) {

            console.error(
              'Error obteniendo perfil:',
              respuesta.error
            );

          } else {

            setPerfil(
              respuesta?.data ||
              respuesta ||
              null
            );

          }

        }



        /* PROGRESO */

        if (
          resultadoProgreso.status ===
          'fulfilled'
        ) {

          setProgreso(
            Array.isArray(
              resultadoProgreso.value
            )
              ? resultadoProgreso.value
              : []
          );

        } else {

          console.error(
            'Error obteniendo progreso:',
            resultadoProgreso.reason
          );

        }



        /* INSIGNIAS */

        if (
          resultadoInsignias.status ===
          'fulfilled'
        ) {

          setInsignias(
            Array.isArray(
              resultadoInsignias.value
            )
              ? resultadoInsignias.value
              : []
          );

        } else {

          console.error(
            'Error obteniendo insignias:',
            resultadoInsignias.reason
          );

        }


      } catch (err) {

        console.error(
          'Error cargando Mis logros:',
          err
        );


        setError(
          err.message ||
          'No se pudo cargar tu progreso.'
        );


      } finally {

        setCargando(
          false
        );

      }

    };


    cargarDatos();

  }, [navigate]);



  /* ======================================================
     DATOS DEL USUARIO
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



  const fotoPerfil =

    perfil?.fotoperfil ||

    '';



  const gradoGuardado =

    perfil?.grado ||

    usuarioAuth
      ?.user_metadata
      ?.grado ||

    localStorage.getItem(
      'ada_grado'
    ) ||

    '4to';



  const gradoNormalizado =
    normalizarGrado(
      gradoGuardado
    ) || '4to';



  const gradoMostrado = {

    '4to': '4.º grado',
    '5to': '5.º grado',
    '6to': '6.º grado'

  }[gradoNormalizado] ||
    gradoGuardado;



  const regionMostrada =

    perfil?.region ||

    perfil?.departamento ||

    perfil?.municipio ||

    usuarioAuth
      ?.user_metadata
      ?.region ||

    'Sin región registrada';



  /* ======================================================
     DATOS REALES DE PROGRESO

     YA NO USA localStorage PARA:
     - puntos
     - actividades
     - insignias
  ====================================================== */

  const estadisticas =
    useMemo(() => {


      /* ================================================
         ACTIVIDADES COMPLETADAS

         Se consideran únicamente registros con
         fechacompletado.
      ================================================ */

      const completados =
        progreso.filter(
          (registro) =>
            Boolean(
              registro.fechacompletado
            )
        );



      /* ================================================
         EVITAR DUPLICADOS

         Por seguridad, si el mismo minijuego aparece
         más de una vez, solamente cuenta una actividad.
      ================================================ */

      const idsCompletados =
        new Set(
          completados.map(
            (registro) =>
              registro.idminijuego
          )
        );


      const actividadesCompletadas =
        idsCompletados.size;



      /* ================================================
         PUNTOS ACUMULADOS

         Usa mejorpuntaje de cada minijuego.

         Si posteriormente tu sistema tiene una columna
         específica "puntosobtenidos", podemos cambiar
         esta parte.
      ================================================ */

      const mejorPuntajePorMinijuego =
        new Map();


      progreso.forEach(
        (registro) => {

          const id =
            registro.idminijuego;


          const puntaje =
            Number(
              registro.mejorpuntaje
            ) || 0;


          const anterior =
            mejorPuntajePorMinijuego.get(
              id
            ) || 0;


          if (
            puntaje > anterior
          ) {

            mejorPuntajePorMinijuego.set(
              id,
              puntaje
            );

          }

        }
      );


      const puntos =
        Array.from(
          mejorPuntajePorMinijuego.values()
        ).reduce(
          (
            total,
            puntaje
          ) =>
            total + puntaje,
          0
        );



      return {

        actividadesCompletadas,

        puntos,

        insignias:
          insignias.length

      };


    }, [
      progreso,
      insignias
    ]);



  /* ======================================================
     PRIMER NOMBRE
  ====================================================== */

  const primerNombre =
    String(
      nombreMostrado
    )
      .trim()
      .split(/\s+/)[0];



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
     NAVEGACIÓN
  ====================================================== */

  const irAInicio = () => {

    setMenuAbierto(false);

    navigate(
      '/seleccionGrado'
    );

  };


  const irAAprendizaje = () => {

    setMenuAbierto(false);

    navigate(
      `/ruta-aprendizaje/${gradoNormalizado}`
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
      '/perfil-usuario'
    );

  };


  const continuarRuta = () => {

    navigate(
      `/ruta-aprendizaje/${gradoNormalizado}`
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
            Cargando tus logros...
          </p>

        </div>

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
        flex
        flex-col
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
          >

            <img
              src={logoHorizontal}
              alt="ADA Logo"
              className="
                h-9
                md:h-10
                w-auto
              "
            />

          </button>



          {/* =================================================
              DESKTOP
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
              Mi aprendizaje
            </button>


            <button
              type="button"
              onClick={irALogros}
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
              Mis logros
            </button>

          </nav>



          {/* =================================================
              USUARIO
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
                  : (

                    obtenerIniciales(
                      nombreMostrado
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



          {/* =================================================
              HAMBURGUESA
          ================================================= */}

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
              text-ada-text
              hover:bg-ada-purple-disabled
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
            MOBILE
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
                    px-4
                    py-3
                    text-left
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
                    px-4
                    py-3
                    text-left
                    rounded-xl
                    font-display
                    font-bold
                    text-ada-text-secondary
                  "
                >
                  Mi aprendizaje
                </button>


                <button
                  type="button"
                  onClick={irALogros}
                  className="
                    px-4
                    py-3
                    text-left
                    rounded-xl
                    bg-ada-purple-disabled
                    text-ada-purple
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
                        : (

                          obtenerIniciales(
                            nombreMostrado
                          )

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
          CONTENIDO
      ================================================== */}

      <main
        className="
          flex-1
          w-full
          max-w-7xl
          mx-auto
          px-6
          md:px-10
          py-10
          md:py-14
        "
      >


        {/* ==================================================
            ENCABEZADO
        ================================================== */}

        <div className="mb-10">

          <p
            className="
              text-ada-purple
              font-display
              font-bold
              mb-1
            "
          >
            Mi espacio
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
            Perfil y progreso
          </h1>


          <p
            className="
              text-ada-text-secondary
            "
          >
            Observa tus logros y tu avance en la ruta.
          </p>

        </div>



        {/* ==================================================
            ERROR
        ================================================== */}

        {
          error && (

            <div
              className="
                bg-[#FDECEC]
                text-[#9F1F2D]
                rounded-2xl
                px-5
                py-4
                mb-7
                font-bold
                text-sm
              "
            >
              {error}
            </div>

          )
        }



        {/* ==================================================
            RESUMEN
        ================================================== */}

        <div
          className="
            grid
            grid-cols-1
            lg:grid-cols-[1.35fr_0.75fr_0.75fr_0.75fr]
            gap-6
            mb-8
          "
        >


          {/* =================================================
              PERFIL
          ================================================= */}

          <section
            className="
              bg-white
              rounded-3xl
              border
              border-ada-bg-secondary
              shadow-sm
              p-8
              flex
              items-center
              gap-6
            "
          >

            <div
              className="
                w-20
                h-20
                md:w-24
                md:h-24
                shrink-0
                rounded-full
                overflow-hidden
                bg-ada-purple
                text-white
                flex
                items-center
                justify-center
                font-display
                font-black
                text-2xl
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
                      nombreMostrado
                    )

                  )
              }

            </div>


            <div
              className="
                flex-1
                min-w-0
              "
            >

              <h2
                className="
                  text-xl
                  md:text-2xl
                  font-display
                  font-black
                  text-ada-text
                "
              >
                {nombreMostrado}
              </h2>


              <p
                className="
                  text-sm
                  text-ada-text-secondary
                  mt-2
                "
              >
                {gradoMostrado}
                {' · '}
                {regionMostrada}
              </p>


              <button
                type="button"
                onClick={irAPerfil}
                className="
                  mt-4
                  border
                  border-ada-purple
                  text-ada-purple
                  hover:bg-ada-purple-disabled
                  px-4
                  py-2
                  rounded-xl
                  text-xs
                  font-display
                  font-bold
                  transition-all
                "
              >
                Configurar perfil
              </button>

            </div>

          </section>



          {/* =================================================
              PUNTOS REALES
          ================================================= */}

          <TarjetaDato
            titulo="Mis puntos"
            valor={
              estadisticas.puntos
            }
            descripcion="puntos acumulados"
            claseColor="text-ada-purple"
          />



          {/* =================================================
              INSIGNIAS REALES
          ================================================= */}

          <TarjetaDato
            titulo="Mis insignias"
            valor={
              estadisticas.insignias
            }
            descripcion="obtenidas"
            claseColor="text-[#FFC857]"
          />



          {/* =================================================
              ACTIVIDADES REALES
          ================================================= */}

          <TarjetaDato
            titulo="Actividades"
            valor={
              estadisticas
                .actividadesCompletadas
            }
            descripcion="completadas"
            claseColor="text-[#18AFA5]"
          />

        </div>



        {/* ==================================================
            PARTE INFERIOR
        ================================================== */}

        <div
          className="
            grid
            grid-cols-1
            lg:grid-cols-[minmax(0,2fr)_minmax(280px,0.9fr)]
            gap-8
          "
        >


          {/* =================================================
              INSIGNIAS
          ================================================= */}

          <section
            className="
              bg-white
              rounded-3xl
              border
              border-ada-bg-secondary
              shadow-sm
              p-8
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

                <p
                  className="
                    text-xs
                    text-ada-purple
                    font-display
                    font-bold
                    uppercase
                    tracking-widest
                    mb-1
                  "
                >
                  Reconocimientos
                </p>


                <h2
                  className="
                    text-2xl
                    font-display
                    font-black
                    text-ada-text
                  "
                >
                  Mis insignias
                </h2>

              </div>


              <span
                className="
                  bg-ada-purple-disabled
                  text-ada-purple
                  w-12
                  h-12
                  rounded-full
                  flex
                  items-center
                  justify-center
                  font-display
                  font-black
                "
              >
                {
                  estadisticas.insignias
                }
              </span>

            </div>



            {
              insignias.length > 0
                ? (

                  <div
                    className="
                      flex
                      flex-wrap
                      gap-3
                    "
                  >

                    {
                      insignias.map(
                        (
                          registro,
                          index
                        ) => {

                          const nombreInsignia =

                            registro
                              ?.insignia
                              ?.nombre ||

                            `Insignia ${
                              index + 1
                            }`;


                          return (

                            <div
                              key={
                                `${registro.idinsignia}-${index}`
                              }
                              className="
                                bg-ada-purple-disabled
                                border
                                border-ada-purple/20
                                rounded-full
                                px-4
                                py-2
                                font-display
                                font-bold
                                text-sm
                                text-ada-purple
                              "
                            >
                              {
                                nombreInsignia
                              }
                            </div>

                          );

                        }
                      )
                    }

                  </div>

                )
                : (

                  <div
                    className="
                      bg-ada-bg
                      rounded-2xl
                      p-8
                      text-center
                    "
                  >

                    <h3
                      className="
                        font-display
                        font-bold
                        text-ada-text
                        mb-2
                      "
                    >
                      Aún no tienes insignias
                    </h3>


                    <p
                      className="
                        text-sm
                        text-ada-text-secondary
                      "
                    >
                      Completa actividades para conseguir tus primeros reconocimientos.
                    </p>

                  </div>

                )
            }

          </section>



          {/* =================================================
              SIGUIENTE META
          ================================================= */}

          <aside
            className="
              bg-[#E6F7F5]
              rounded-3xl
              border
              border-[#18AFA5]/20
              p-8
              flex
              flex-col
              min-h-[300px]
            "
          >

            <p
              className="
                text-xs
                text-[#087A75]
                font-display
                font-bold
                uppercase
                tracking-widest
                mb-3
              "
            >
              Siguiente meta
            </p>


            <h2
              className="
                text-2xl
                font-display
                font-black
                text-[#075F5A]
                mb-4
              "
            >

              {
                estadisticas
                  .actividadesCompletadas >
                0
                  ? 'Sigue avanzando'
                  : 'Comienza tu ruta'
              }

            </h2>


            <p
              className="
                text-sm
                text-[#075F5A]
                leading-relaxed
              "
            >

              {
                estadisticas
                  .actividadesCompletadas ===
                0

                  ? 'Completa tu primera actividad para comenzar a avanzar.'

                  : `Ya has completado ${
                      estadisticas
                        .actividadesCompletadas
                    } ${
                      estadisticas
                        .actividadesCompletadas ===
                      1
                        ? 'actividad'
                        : 'actividades'
                    }. Continúa tu ruta para conseguir nuevos logros.`
              }

            </p>


            <button
              type="button"
              onClick={
                continuarRuta
              }
              className="
                mt-auto
                w-full
                bg-[#18AFA5]
                hover:bg-[#087A75]
                text-white
                font-display
                font-bold
                py-3.5
                rounded-xl
                transition-all
              "
            >
              Ver mi ruta
            </button>

          </aside>

        </div>

      </main>

    </div>

  );

}



/* ======================================================
   TARJETA DE ESTADÍSTICA
====================================================== */

function TarjetaDato({
  titulo,
  valor,
  descripcion,
  claseColor
}) {

  return (

    <section
      className="
        bg-white
        rounded-3xl
        border
        border-ada-bg-secondary
        shadow-sm
        p-6
      "
    >

      <p
        className="
          text-sm
          font-display
          font-bold
          text-ada-text-secondary
          mb-5
        "
      >
        {titulo}
      </p>


      <p
        className={`
          text-3xl
          font-display
          font-black
          ${claseColor}
        `}
      >
        {valor}
      </p>


      <p
        className="
          text-xs
          text-ada-text-secondary
          mt-2
        "
      >
        {descripcion}
      </p>

    </section>

  );

}