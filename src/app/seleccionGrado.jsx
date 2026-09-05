import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import adiIdea from '../assets/adi_idea.svg';

import { obtenerGrados, obtenerMiGrupo } from '../features/catalog/catalogoService';
import { obtenerPerfilUsuario, obtenerUsuarioActual } from '../features/auth/authService';
import { normalizarGrado } from '../utils/grados';


export default function SeleccionGrado() {

  const navigate = useNavigate();


  /* ======================================================
     ESTADOS
  ====================================================== */

  const [grados, setGrados] = useState([]);

  const [gradoSeleccionado, setGradoSeleccionado] =
    useState(null);

  const [cargando, setCargando] = useState(true);

  const [error, setError] = useState('');

  const [aviso, setAviso] = useState('');

  const [verificandoAsignacion, setVerificandoAsignacion] = useState(true);

  const [miGrupoEstudiante, setMiGrupoEstudiante] = useState(null);


  /* USUARIO */

  const [nombreUsuario, setNombreUsuario] =
    useState('');

  const [fotoPerfil, setFotoPerfil] =
    useState('');

  const [cargandoUsuario, setCargandoUsuario] =
    useState(true);


  /* NAVBAR RESPONSIVE */

  const [menuAbierto, setMenuAbierto] =
    useState(false);



  /* ======================================================
     CARGAR GRADOS
  ====================================================== */

  useEffect(() => {

    const cargarGrados = async () => {

      try {

        const data =
          await obtenerGrados();

        setGrados(
          data || []
        );


        /* Seleccionar 4.º por defecto */

        const cuarto =
          (data || []).find(
            (grado) => {

              const nombre =
                String(
                  grado?.nombregrado ||
                  ''
                )
                  .toLowerCase()
                  .trim();


              return (
                /(?:^|\D)4(?:\D|$)/.test(nombre) ||
                nombre.includes('cuarto') ||
                nombre.includes('cuarta')
              );

            }
          );


        if (cuarto) {

          setGradoSeleccionado(
            cuarto
          );

        }


      } catch (err) {

        setError(
          err.message ||
          'No se pudieron cargar los grados.'
        );


      } finally {

        setCargando(false);

      }

    };


    cargarGrados();

  }, []);



  /* ======================================================
     SI EL ESTUDIANTE YA TIENE GRUPO ASIGNADO,
     SALTAR DIRECTO A SU GRADO REAL (no puede elegir otro)
  ====================================================== */

  useEffect(() => {

    const verificarAsignacion = async () => {

      try {

        const { user } = await obtenerUsuarioActual();
        if (!user) return;

        const { data: perfil } = await obtenerPerfilUsuario(user.id);
        if (perfil?.tipousuario !== 'ESTUDIANTE') return;

        const miGrupo = await obtenerMiGrupo();
        if (!miGrupo?.grado) return; // aun sin grupo asignado: puede seguir usando el selector

        // ══════════════════════════════════════════════════════════════
        // OPCIÓN 1: saltar directo a su grado, sin mostrar el selector.
        // Descomenta este bloque (y comenta la OPCIÓN 2 de abajo) para volver a este comportamiento.
        // ══════════════════════════════════════════════════════════════
        // localStorage.setItem('ada_grado', miGrupo.grado);
        // if (miGrupo.idGrado) {
        //   localStorage.setItem('ada_idgrado', String(miGrupo.idGrado));
        // }
        // navigate(`/ruta-aprendizaje/${miGrupo.grado}`, {
        //   replace: true,
        //   state: { idGrado: miGrupo.idGrado, nombreGrado: miGrupo.nombreGrado },
        // });

        // ══════════════════════════════════════════════════════════════
        // OPCIÓN 2 (activa): mostrar el panel normal, pero con su grado
        // ya preseleccionado y los demás bloqueados (ver esGradoHabilitado
        // y el efecto de preselección más abajo).
        // ══════════════════════════════════════════════════════════════
        setMiGrupoEstudiante(miGrupo);

      } catch (err) {

        console.error('Error verificando grupo asignado:', err);

      } finally {

        setVerificandoAsignacion(false);

      }

    };

    verificarAsignacion();

  }, [navigate]);



  /* ======================================================
     PRESELECCIONAR EL GRADO REAL DEL ESTUDIANTE
     (una vez que ya sabemos su grupo y ya cargó la lista de grados,
     esto reemplaza la preselección por defecto de "4.º" de arriba)
  ====================================================== */

  useEffect(() => {

    if (!miGrupoEstudiante?.idGrado) return;
    if (grados.length === 0) return;

    const gradoAsignado =
      grados.find(
        (grado) => grado.idgrado === miGrupoEstudiante.idGrado
      );

    if (gradoAsignado) {
      setGradoSeleccionado(gradoAsignado);
    }

  }, [grados, miGrupoEstudiante]);



  /* ======================================================
     CARGAR USUARIO
  ====================================================== */

  useEffect(() => {

    const cargarUsuario =
      async () => {

        try {

          const {
            user,
            error: authError
          } =
            await obtenerUsuarioActual();


          if (authError) {
            throw authError;
          }


          if (!user) {

            setNombreUsuario(
              'Usuario'
            );

            setFotoPerfil(
              ''
            );

            return;

          }


          const {
            data: perfil,
            error: perfilError
          } =
            await obtenerPerfilUsuario(
              user.id
            );


          if (perfilError) {
            throw perfilError;
          }


          const nombre =

            perfil?.nombrecompleto ||

            perfil?.nombreCompleto ||

            perfil?.nombreusuario ||

            perfil?.nombreUsuario ||

            perfil?.nombres ||

            perfil?.nombre ||

            user.user_metadata?.nombre ||

            user.user_metadata?.full_name ||

            user.email?.split('@')[0] ||

            'Usuario';


          setNombreUsuario(
            nombre
          );


          setFotoPerfil(
            perfil?.fotoperfil ||
            ''
          );


      } catch (err) {

        console.error(
          'Error cargando usuario:',
          err
        );


        setNombreUsuario(
          'Usuario'
        );


      } finally {

        setCargandoUsuario(
          false
        );

      }

    };


    cargarUsuario();

  }, [navigate]);



  /* ======================================================
     NÚMERO DEL GRADO
  ====================================================== */

  const obtenerNumeroGrado = (
    grado
  ) => {

    const nombre =
      String(
        grado?.nombregrado ||
        ''
      )
        .toLowerCase()
        .trim();


    const numero =
      nombre.match(/\d+/);


    if (numero) {

      return Number(
        numero[0]
      );

    }


    if (
      nombre.includes('cuarto') ||
      nombre.includes('cuarta')
    ) {
      return 4;
    }


    if (
      nombre.includes('quinto') ||
      nombre.includes('quinta')
    ) {
      return 5;
    }


    if (
      nombre.includes('sexto') ||
      nombre.includes('sexta')
    ) {
      return 6;
    }


    if (
      nombre.includes('séptimo') ||
      nombre.includes('septimo') ||
      nombre.includes('séptima') ||
      nombre.includes('septima')
    ) {
      return 7;
    }


    if (
      nombre.includes('octavo') ||
      nombre.includes('octava')
    ) {
      return 8;
    }


    if (
      nombre.includes('noveno') ||
      nombre.includes('novena')
    ) {
      return 9;
    }


    /* IMPORTANTE:
       UNDÉCIMO ANTES DE DÉCIMO */

    if (
      nombre.includes('undécimo') ||
      nombre.includes('undecimo') ||
      nombre.includes('undécima') ||
      nombre.includes('undecima')
    ) {
      return 11;
    }


    if (
      nombre.includes('décimo') ||
      nombre.includes('decimo') ||
      nombre.includes('décima') ||
      nombre.includes('decima')
    ) {
      return 10;
    }


    return null;

  };



  /* ======================================================
     QUITAR DUPLICADOS
  ====================================================== */

  const quitarDuplicadosPorNumero =
    (lista) => {

      const vistos =
        new Set();


      return lista.filter(
        (grado) => {

          const numero =
            obtenerNumeroGrado(
              grado
            );


          if (
            numero === null
          ) {
            return false;
          }


          if (
            vistos.has(numero)
          ) {
            return false;
          }


          vistos.add(numero);

          return true;

        }
      );

    };



  /* ======================================================
     HABILITADOS
  ====================================================== */

  const esGradoHabilitado = (
    grado
  ) => {

    const numero =
      obtenerNumeroGrado(
        grado
      );


    if (
      ![4, 5, 6].includes(
        numero
      )
    ) {
      return false;
    }


    // Si el estudiante ya tiene un grupo asignado por su docente/admin,
    // solo ese grado queda habilitado; los otros de primaria se bloquean.
    if (
      miGrupoEstudiante?.idGrado
    ) {

      return (
        grado.idgrado ===
        miGrupoEstudiante.idGrado
      );

    }


    return true;

  };



  /* ======================================================
     SELECCIONAR
  ====================================================== */

  const handleSeleccionarGrado =
    (grado) => {

      setAviso('');


      if (
        !esGradoHabilitado(
          grado
        )
      ) {

        setAviso(
          miGrupoEstudiante?.idGrado
            ? 'Tu docente ya te asignó a otro grado. No puedes cambiarlo desde aquí.'
            : 'Esta sección estará disponible en próximas actualizaciones.'
        );

        return;

      }


      setGradoSeleccionado(
        grado
      );

    };



  /* ======================================================
     CONTINUAR
  ====================================================== */

  const handleContinuar = () => {

    if (
      !gradoSeleccionado
    ) {

      setAviso(
        'Selecciona un grado para continuar.'
      );

      return;

    }


    if (
      !esGradoHabilitado(
        gradoSeleccionado
      )
    ) {

      setAviso(
        'Esta sección estará disponible en próximas actualizaciones.'
      );

      return;

    }


    const gradoRuta =
      normalizarGrado(
        gradoSeleccionado.nombregrado
      );


    localStorage.setItem(
      'ada_grado',
      gradoRuta
    );


    localStorage.setItem(
      'ada_idgrado',
      String(
        gradoSeleccionado.idgrado
      )
    );


    navigate(
      `/ruta-aprendizaje/${
        gradoRuta || '4to'
      }`,
      {
        state: {
          idGrado:
            gradoSeleccionado.idgrado,

          nombreGrado:
            gradoSeleccionado.nombregrado
        }
      }
    );

  };



  /* ======================================================
     ORGANIZACIÓN
  ====================================================== */

  const gradosPrimaria =
    quitarDuplicadosPorNumero(

      grados
        .filter(
          (grado) => {

            const numero =
              obtenerNumeroGrado(
                grado
              );

            return (
              numero >= 4 &&
              numero <= 6
            );

          }
        )
        .sort(
          (a, b) =>
            obtenerNumeroGrado(a) -
            obtenerNumeroGrado(b)
        )

    );


  const gradosSecundaria =
    quitarDuplicadosPorNumero(

      grados
        .filter(
          (grado) => {

            const numero =
              obtenerNumeroGrado(
                grado
              );

            return (
              numero >= 7 &&
              numero <= 11
            );

          }
        )
        .sort(
          (a, b) =>
            obtenerNumeroGrado(a) -
            obtenerNumeroGrado(b)
        )

    );



  /* ======================================================
     INICIALES
  ====================================================== */

  const obtenerIniciales = (
    nombre
  ) => {

    if (!nombre) {
      return 'U';
    }


    const partes =
      String(nombre)
        .trim()
        .split(/\s+/)
        .filter(Boolean);


    if (
      partes.length === 0
    ) {
      return 'U';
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
     NAVBAR
  ====================================================== */

  const irAInicio = () => {

    setMenuAbierto(false);

    navigate(
      '/seleccionAcceso'
    );

  };


  const irAAprendizaje = () => {

    setMenuAbierto(false);

    navigate(
      '/seleccionGrado'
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
              "
            />

          </button>



          {/* DESKTOP */}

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
              "
            >
              Mis logros
            </button>

          </nav>



          {/* PERFIL DESKTOP */}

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
                    cargandoUsuario
                      ? '...'
                      : obtenerIniciales(
                          nombreUsuario
                        )
                  )
              }

            </div>


            <span
              className="
                text-sm
                text-ada-text
                font-display
                font-bold
                group-hover:text-ada-purple
              "
            >

              {
                cargandoUsuario
                  ? 'Cargando...'
                  : nombreUsuario
              }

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
                    px-4
                    py-3
                    text-left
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
                    text-left
                    rounded-xl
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
                            nombreUsuario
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
                      {nombreUsuario}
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
          px-5
          md:px-10
          py-10
          md:py-12
        "
      >

        <div className="mb-9">

          <p
            className="
              text-ada-purple
              font-display
              font-bold
              text-base
              mb-1
            "
          >
            Mi ruta de aprendizaje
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
            ¿En qué grado estás?
          </h1>


          <p
            className="
              text-ada-text-secondary
              font-medium
            "
          >
            Personalizaremos tus unidades y actividades.
          </p>

        </div>



        {
          aviso && (

            <div
              className="
                mb-6
                rounded-2xl
                border
                border-[#FFC857]
                bg-[#FFF4D6]
                px-5
                py-3
                font-bold
                text-[#8A5A00]
                text-sm
              "
            >
              {aviso}
            </div>

          )
        }



        {
          (cargando || verificandoAsignacion)
            ? (

              <div
                className="
                  min-h-[350px]
                  flex
                  items-center
                  justify-center
                "
              >
                <div
                  className="
                    w-9
                    h-9
                    border-4
                    border-ada-purple
                    border-t-transparent
                    rounded-full
                    animate-spin
                  "
                />
              </div>

            )
            : error
              ? (

                <div
                  className="
                    bg-[#FDECEC]
                    text-[#9F1F2D]
                    px-6
                    py-4
                    rounded-2xl
                    font-bold
                  "
                >
                  {error}
                </div>

              )
              : (

                <div
                  className="
                    grid
                    grid-cols-1
                    lg:grid-cols-[minmax(0,1fr)_330px]
                    gap-8
                  "
                >


                  {/* GRADOS */}

                  <section
                    className="
                      bg-white
                      rounded-3xl
                      border
                      border-ada-bg-secondary
                      shadow-sm
                      p-6
                      md:p-10
                    "
                  >

                    <h2
                      className="
                        text-xl
                        font-display
                        font-bold
                        text-ada-text
                        mb-6
                      "
                    >
                      Primaria
                    </h2>


                    <div
                      className="
                        grid
                        grid-cols-2
                        sm:grid-cols-3
                        gap-5
                        md:gap-6
                        max-w-2xl
                      "
                    >

                      {
                        gradosPrimaria.map(
                          (grado) => {

                            const numero =
                              obtenerNumeroGrado(
                                grado
                              );

                            const seleccionado =
                              gradoSeleccionado
                                ?.idgrado ===
                              grado.idgrado;

                            const bloqueado =
                              !esGradoHabilitado(
                                grado
                              );


                            return (

                              <button
                                key={
                                  grado.idgrado
                                }
                                type="button"
                                onClick={() =>
                                  handleSeleccionarGrado(
                                    grado
                                  )
                                }
                                className={`
                                  relative
                                  min-h-[120px]
                                  rounded-2xl
                                  border-2
                                  flex
                                  flex-col
                                  items-center
                                  justify-center
                                  transition-all
                                  shadow-sm

                                  ${
                                    bloqueado
                                      ? `
                                          bg-gray-50
                                          border-transparent
                                          opacity-50
                                        `
                                      : seleccionado
                                        ? `
                                            bg-ada-purple-disabled
                                            border-ada-purple
                                          `
                                        : `
                                            bg-white
                                            border-transparent
                                            hover:border-ada-purple/40
                                          `
                                  }
                                `}
                              >

                                <span
                                  className={`
                                    text-3xl
                                    font-display
                                    font-black

                                    ${
                                      seleccionado && !bloqueado
                                        ? 'text-ada-purple'
                                        : 'text-ada-text'
                                    }
                                  `}
                                >
                                  {numero}.º
                                </span>


                                <span
                                  className="
                                    text-sm
                                    text-ada-text-secondary
                                    font-bold
                                    mt-2
                                  "
                                >
                                  grado
                                </span>


                                {
                                  bloqueado && (

                                    <span
                                      className="
                                        absolute
                                        top-3
                                        right-3
                                        text-ada-text-secondary
                                      "
                                    >
                                      <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        className="w-4 h-4"
                                        stroke="currentColor"
                                      >
                                        <rect
                                          x="5"
                                          y="10"
                                          width="14"
                                          height="10"
                                          rx="2"
                                          strokeWidth="2"
                                        />
                                        <path
                                          d="M8 10V7a4 4 0 118 0v3"
                                          strokeWidth="2"
                                        />
                                      </svg>
                                    </span>

                                  )
                                }


                                {
                                  seleccionado && !bloqueado && (

                                    <span
                                      className="
                                        absolute
                                        -bottom-3
                                        bg-ada-purple
                                        text-white
                                        text-[10px]
                                        font-display
                                        font-bold
                                        px-3
                                        py-1
                                        rounded-full
                                      "
                                    >
                                      SELECCIONADO
                                    </span>

                                  )
                                }

                              </button>

                            );

                          }
                        )
                      }

                    </div>



                    <div className="mt-10">

                      <h2
                        className="
                          text-xl
                          font-display
                          font-bold
                          text-ada-text
                          mb-6
                        "
                      >
                        Secundaria
                      </h2>


                      <div
                        className="
                          grid
                          grid-cols-2
                          sm:grid-cols-3
                          md:grid-cols-4
                          gap-5
                          md:gap-6
                        "
                      >

                        {
                          gradosSecundaria.map(
                            (grado) => {

                              const numero =
                                obtenerNumeroGrado(
                                  grado
                                );


                              return (

                                <button
                                  key={
                                    grado.idgrado
                                  }
                                  type="button"
                                  onClick={() =>
                                    handleSeleccionarGrado(
                                      grado
                                    )
                                  }
                                  className="
                                    relative
                                    min-h-[120px]
                                    rounded-2xl
                                    bg-gray-50
                                    opacity-50
                                    flex
                                    flex-col
                                    items-center
                                    justify-center
                                  "
                                >

                                  <span
                                    className="
                                      text-3xl
                                      font-display
                                      font-black
                                      text-ada-text
                                    "
                                  >
                                    {numero}.º
                                  </span>


                                  <span
                                    className="
                                      text-sm
                                      text-ada-text-secondary
                                      font-bold
                                      mt-2
                                    "
                                  >
                                    grado
                                  </span>


                                  <span
                                    className="
                                      absolute
                                      top-3
                                      right-3
                                      text-ada-text-secondary
                                    "
                                  >
                                    <svg
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      className="w-4 h-4"
                                      stroke="currentColor"
                                    >
                                      <rect
                                        x="5"
                                        y="10"
                                        width="14"
                                        height="10"
                                        rx="2"
                                        strokeWidth="2"
                                      />
                                      <path
                                        d="M8 10V7a4 4 0 118 0v3"
                                        strokeWidth="2"
                                      />
                                    </svg>
                                  </span>

                                </button>

                              );

                            }
                          )
                        }

                      </div>

                    </div>

                  </section>



                  {/* PANEL DERECHO */}

                  <aside
                    className="
                      bg-white
                      rounded-3xl
                      border
                      border-ada-bg-secondary
                      shadow-sm
                      p-8
                      flex
                      flex-col
                      min-h-[500px]
                    "
                  >

                    {
                      gradoSeleccionado && (
                        <>

                          <div
                            className="
                              flex
                              items-start
                              justify-between
                              mb-6
                            "
                          >

                            <span
                              className="
                                bg-[#E6F7F5]
                                text-[#087A75]
                                text-xs
                                font-display
                                font-bold
                                px-4
                                py-2
                                rounded-full
                              "
                            >
                              SELECCIONADO
                            </span>


                            <img
                              src={adiIdea}
                              alt="Adi"
                              className="
                                w-14
                                h-auto
                              "
                            />

                          </div>


                          <h2
                            className="
                              text-3xl
                              font-display
                              font-black
                              text-ada-text
                              mb-3
                            "
                          >
                            {
                              obtenerNumeroGrado(
                                gradoSeleccionado
                              )
                            }.º grado
                          </h2>


                          <p
                            className="
                              text-sm
                              text-ada-text-secondary
                              mb-8
                            "
                          >
                            Derechos y Dignidad de las Mujeres
                          </p>


                          <div
                            className="
                              bg-ada-purple-disabled
                              rounded-2xl
                              p-6
                            "
                          >

                            <p
                              className="
                                text-sm
                                text-ada-purple
                                font-display
                                font-bold
                                mb-2
                              "
                            >
                              Tu ruta de aprendizaje
                            </p>


                            <p
                              className="
                                text-base
                                text-ada-text
                                font-display
                                font-bold
                                leading-relaxed
                              "
                            >
                              Explora tus unidades,
                              actividades y minijuegos.
                            </p>

                          </div>


                          <button
                            type="button"
                            onClick={
                              handleContinuar
                            }
                            className="
                              mt-auto
                              w-full
                              bg-ada-purple
                              hover:bg-ada-purple-hover
                              text-white
                              font-display
                              font-bold
                              py-4
                              rounded-xl
                            "
                          >
                            Continuar
                          </button>

                        </>
                      )
                    }

                  </aside>

                </div>

              )
        }

      </main>

    </div>

  );

}
