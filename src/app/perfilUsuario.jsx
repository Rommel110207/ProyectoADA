import React, {
  useEffect,
  useRef,
  useState
} from 'react';

import { useNavigate } from 'react-router-dom';

import logoHorizontal from '../assets/logo-ada-horizontal.svg';

import { supabase } from '../lib/supabaseClient';

import {
  obtenerUsuarioActual
} from '../features/auth/authService';


/* ======================================================
   CONFIGURACIÓN
====================================================== */

const TABLA_PERFIL =
  'perfilusuario';

const CAMPO_FOTO =
  'fotoperfil';

const BUCKET_AVATARES =
  'avatars';



export default function PerfilUsuario() {

  const navigate =
    useNavigate();

  const inputFotoRef =
    useRef(null);


  /* ======================================================
     ESTADOS
  ====================================================== */

  const [usuario, setUsuario] =
    useState(null);

  const [perfil, setPerfil] =
    useState(null);

  const [fotoPerfil, setFotoPerfil] =
    useState('');

  const [fotoPreview, setFotoPreview] =
    useState('');

  const [archivoFoto, setArchivoFoto] =
    useState(null);

  const [cargando, setCargando] =
    useState(true);

  const [
    guardandoFoto,
    setGuardandoFoto
  ] =
    useState(false);

  const [mensaje, setMensaje] =
    useState('');

  const [error, setError] =
    useState('');

  const [menuAbierto, setMenuAbierto] =
    useState(false);



  /* ======================================================
     CARGAR PERFIL
  ====================================================== */

  useEffect(() => {

    const cargarPerfil =
      async () => {

        try {

          setCargando(true);

          setError('');


          const {
            user,
            error: authError
          } =
            await obtenerUsuarioActual();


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


          setUsuario(
            user
          );


          const {
            data,
            error: perfilError
          } =
            await supabase
              .from(
                TABLA_PERFIL
              )
              .select('*')
              .eq(
                'idusuario',
                user.id
              )
              .single();


          if (perfilError) {
            throw perfilError;
          }


          setPerfil(
            data
          );


          const foto =
            data?.[
              CAMPO_FOTO
            ] || '';


          setFotoPerfil(
            foto
          );

          setFotoPreview(
            foto
          );


        } catch (err) {

          console.error(
            'Error cargando perfil:',
            err
          );


          setError(
            err.message ||
            'No se pudo cargar tu perfil.'
          );


        } finally {

          setCargando(
            false
          );

        }

      };


    cargarPerfil();

  }, [navigate]);



  /* ======================================================
     DATOS
  ====================================================== */

  const nombreMostrado =

    perfil?.nombrecompleto ||

    perfil?.nombreCompleto ||

    perfil?.nombreusuario ||

    perfil?.nombres ||

    perfil?.nombre ||

    usuario
      ?.user_metadata
      ?.nombre ||

    usuario
      ?.user_metadata
      ?.full_name ||

    usuario
      ?.email
      ?.split('@')[0] ||

    'Usuario';



  const correoMostrado =

    perfil?.correo ||

    perfil?.email ||

    usuario?.email ||

    'Sin correo registrado';



  const rolMostrado =

    perfil?.tipousuario ||

    perfil?.rol ||

    'Usuario';



  const gradoMostrado =

    perfil?.grado ||

    usuario
      ?.user_metadata
      ?.grado ||

    localStorage.getItem(
      'ada_grado'
    ) ||

    'No asignado';



  const institucionMostrada =

    perfil?.institucion ||

    perfil?.centroeducativo ||

    perfil?.centroEducativo ||

    usuario
      ?.user_metadata
      ?.institucion ||

    'Institución asignada';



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
     FOTO
  ====================================================== */

  const abrirSelectorFoto = () => {

    inputFotoRef
      .current
      ?.click();

  };


  const handleSeleccionarFoto = (
    e
  ) => {

    const archivo =
      e.target.files?.[0];


    if (!archivo) {
      return;
    }


    setError('');
    setMensaje('');


    if (
      !archivo.type.startsWith(
        'image/'
      )
    ) {

      setError(
        'Selecciona un archivo de imagen.'
      );

      return;

    }


    const maximoBytes =
      5 * 1024 * 1024;


    if (
      archivo.size >
      maximoBytes
    ) {

      setError(
        'La imagen no puede superar los 5 MB.'
      );

      return;

    }


    setArchivoFoto(
      archivo
    );


    setFotoPreview(
      URL.createObjectURL(
        archivo
      )
    );

  };



  const cancelarCambioFoto = () => {

    setArchivoFoto(
      null
    );

    setFotoPreview(
      fotoPerfil
    );


    if (
      inputFotoRef.current
    ) {

      inputFotoRef.current.value =
        '';

    }

  };



  /* ======================================================
     GUARDAR FOTO
  ====================================================== */

  const guardarFoto = async () => {

    if (
      !archivoFoto ||
      !usuario
    ) {
      return;
    }


    try {

      setGuardandoFoto(
        true
      );

      setError('');

      setMensaje('');


      const extension =
        archivoFoto.name
          .split('.')
          .pop()
          ?.toLowerCase() ||
        'jpg';


      const rutaArchivo =
        `${usuario.id}/perfil-${Date.now()}.${extension}`;


      const {
        error: uploadError
      } =
        await supabase.storage
          .from(
            BUCKET_AVATARES
          )
          .upload(
            rutaArchivo,
            archivoFoto,
            {
              cacheControl: '3600',
              upsert: true
            }
          );


      if (uploadError) {
        throw uploadError;
      }


      const {
        data: urlData
      } =
        supabase.storage
          .from(
            BUCKET_AVATARES
          )
          .getPublicUrl(
            rutaArchivo
          );


      const nuevaUrl =
        urlData?.publicUrl;


      if (!nuevaUrl) {

        throw new Error(
          'No se pudo obtener la dirección de la fotografía.'
        );

      }


      /*
        SOLO SE ACTUALIZA LA FOTO.
      */

      const {
        error: updateError
      } =
        await supabase
          .from(
            TABLA_PERFIL
          )
          .update({
            [CAMPO_FOTO]:
              nuevaUrl
          })
          .eq(
            'idusuario',
            usuario.id
          );


      if (updateError) {
        throw updateError;
      }


      setFotoPerfil(
        nuevaUrl
      );

      setFotoPreview(
        nuevaUrl
      );

      setArchivoFoto(
        null
      );


      setMensaje(
        'Tu foto de perfil se actualizó correctamente.'
      );


    } catch (err) {

      console.error(
        'Error actualizando foto:',
        err
      );


      setError(
        err.message ||
        'No se pudo actualizar tu foto.'
      );


    } finally {

      setGuardandoFoto(
        false
      );

    }

  };



  /* ======================================================
     CERRAR SESIÓN
  ====================================================== */

  const cerrarSesion = async () => {

    await supabase.auth.signOut();


    localStorage.removeItem(
      'ada_grado'
    );

    localStorage.removeItem(
      'ada_idgrado'
    );


    navigate(
      '/seleccionAcceso',
      {
        replace: true
      }
    );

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
              type="button"
              onClick={irAAprendizaje}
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
              Mi aprendizaje
            </button>


            <button
              type="button"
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



          {/* PERFIL ACTIVO */}

          <div
            className="
              hidden
              md:flex
              items-center
              gap-3
              bg-ada-purple-disabled
              px-3
              py-2
              rounded-full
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


            <span
              className="
                text-sm
                text-ada-purple
                font-display
                font-bold
              "
            >
              {nombreMostrado}
            </span>

          </div>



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
              flex
              items-center
              justify-center
              rounded-xl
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
                    />
                  </svg>
                )
            }

          </button>

        </div>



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
                  onClick={irAInicio}
                  className="
                    px-4
                    py-3
                    text-left
                    font-display
                    font-bold
                  "
                >
                  Inicio
                </button>


                <button
                  onClick={irAAprendizaje}
                  className="
                    px-4
                    py-3
                    text-left
                    font-display
                    font-bold
                  "
                >
                  Mi aprendizaje
                </button>


                <button
                  onClick={irALogros}
                  className="
                    px-4
                    py-3
                    text-left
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


                <div
                  className="
                    flex
                    items-center
                    gap-3
                    px-4
                    py-3
                    bg-ada-purple-disabled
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
                      {nombreMostrado}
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

                </div>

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
          max-w-6xl
          mx-auto
          px-6
          py-10
          md:py-14
        "
      >

        <div className="mb-9">

          <p
            className="
              text-ada-purple
              text-sm
              font-display
              font-bold
              mb-1
            "
          >
            Área personal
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
            Configurar perfil
          </h1>


          <p
            className="
              text-sm
              text-ada-text-secondary
            "
          >
            Personaliza tu foto y consulta la información asociada a tu cuenta.
          </p>

        </div>



        <div
          className="
            grid
            grid-cols-1
            lg:grid-cols-[340px_minmax(0,1fr)]
            gap-8
          "
        >


          {/* FOTO */}

          <section
            className="
              bg-white
              rounded-3xl
              border
              border-ada-bg-secondary
              shadow-sm
              p-8
              flex
              flex-col
              items-center
              text-center
            "
          >

            <div
              className="
                w-36
                h-36
                rounded-full
                overflow-hidden
                bg-ada-purple
                text-white
                flex
                items-center
                justify-center
                font-display
                font-black
                text-4xl
                mb-5
              "
            >

              {
                fotoPreview
                  ? (
                    <img
                      src={fotoPreview}
                      alt="Foto de perfil"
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


            <h2
              className="
                text-xl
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
                mt-1
              "
            >
              {rolMostrado}
            </p>


            <input
              ref={inputFotoRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={
                handleSeleccionarFoto
              }
              className="hidden"
            />


            <button
              type="button"
              onClick={
                abrirSelectorFoto
              }
              className="
                mt-6
                w-full
                border-2
                border-ada-purple
                text-ada-purple
                hover:bg-ada-purple-disabled
                font-display
                font-bold
                py-3
                rounded-xl
              "
            >
              Cambiar foto
            </button>


            {
              archivoFoto && (

                <div
                  className="
                    w-full
                    mt-3
                    space-y-2
                  "
                >

                  <button
                    type="button"
                    onClick={
                      guardarFoto
                    }
                    disabled={
                      guardandoFoto
                    }
                    className="
                      w-full
                      bg-ada-purple
                      text-white
                      font-display
                      font-bold
                      py-3
                      rounded-xl
                      disabled:opacity-50
                    "
                  >

                    {
                      guardandoFoto
                        ? 'Guardando...'
                        : 'Guardar foto'
                    }

                  </button>


                  <button
                    type="button"
                    onClick={
                      cancelarCambioFoto
                    }
                    className="
                      w-full
                      py-2
                      text-sm
                      text-ada-text-secondary
                      font-display
                      font-bold
                    "
                  >
                    Cancelar
                  </button>

                </div>

              )
            }


            <p
              className="
                text-xs
                text-ada-text-secondary
                mt-5
              "
            >
              PNG, JPG o WEBP de hasta 5 MB.
            </p>

          </section>



          {/* DATOS */}

          <section
            className="
              bg-white
              rounded-3xl
              border
              border-ada-bg-secondary
              shadow-sm
              p-8
              md:p-10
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
              Datos institucionales
            </p>


            <h2
              className="
                text-2xl
                font-display
                font-black
                text-ada-text
              "
            >
              Información de tu cuenta
            </h2>


            <p
              className="
                text-sm
                text-ada-text-secondary
                mt-2
                mb-8
              "
            >
              Estos datos son administrados por tu institución y no pueden modificarse desde ADA.
            </p>



            {
              mensaje && (

                <div
                  className="
                    mb-6
                    bg-[#E8F7EE]
                    text-[#176B3A]
                    px-4
                    py-3
                    rounded-xl
                    text-sm
                    font-bold
                  "
                >
                  {mensaje}
                </div>

              )
            }


            {
              error && (

                <div
                  className="
                    mb-6
                    bg-[#FDECEC]
                    text-[#9F1F2D]
                    px-4
                    py-3
                    rounded-xl
                    text-sm
                    font-bold
                  "
                >
                  {error}
                </div>

              )
            }


            <DatoInstitucional
              titulo="Nombre completo"
              valor={nombreMostrado}
            />


            <DatoInstitucional
              titulo="Correo electrónico"
              valor={correoMostrado}
            />


            <DatoInstitucional
              titulo="Tipo de usuario"
              valor={rolMostrado}
            />


            {
              rolMostrado
                ?.toUpperCase()
                .includes(
                  'ESTUDIANTE'
                ) && (

                <DatoInstitucional
                  titulo="Grado"
                  valor={gradoMostrado}
                />

              )
            }


            <DatoInstitucional
              titulo="Institución educativa"
              valor={
                institucionMostrada
              }
            />



            {/* AVISO */}

            <div
              className="
                mt-8
                bg-ada-purple-disabled
                rounded-2xl
                p-5
                flex
                gap-4
                items-start
              "
            >

              <div
                className="
                  w-10
                  h-10
                  shrink-0
                  rounded-xl
                  bg-white
                  text-ada-purple
                  flex
                  items-center
                  justify-center
                "
              >

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="w-5 h-5"
                  stroke="currentColor"
                >
                  <path
                    d="M12 17v-5M12 8h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>

              </div>


              <div>

                <h3
                  className="
                    font-display
                    font-bold
                    text-ada-text
                    text-sm
                  "
                >
                  Cuenta institucional
                </h3>


                <p
                  className="
                    text-sm
                    text-ada-text-secondary
                    mt-1
                  "
                >
                  Si necesitas corregir tu nombre, correo, grado o institución,
                  comunícate con el administrador de tu centro educativo.
                </p>

              </div>

            </div>



            {/* CERRAR SESIÓN */}

            <div
              className="
                mt-10
                pt-6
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
                  text-[#C9363E]
                  hover:bg-[#FDECEC]
                  font-display
                  font-bold
                  text-sm
                  px-4
                  py-3
                  rounded-xl
                "
              >
                Cerrar sesión
              </button>

            </div>

          </section>

        </div>

      </main>

    </div>

  );

}



/* ======================================================
   CAMPO BLOQUEADO
====================================================== */

function DatoInstitucional({
  titulo,
  valor
}) {

  return (

    <div className="mb-5">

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
        {titulo}
      </label>


      <div
        className="
          min-h-[54px]
          px-4
          py-3
          bg-ada-bg
          border
          border-ada-bg-secondary
          rounded-xl
          flex
          items-center
          justify-between
          gap-4
        "
      >

        <span
          className="
            text-sm
            text-ada-text-secondary
            font-medium
          "
        >
          {valor || 'No disponible'}
        </span>


        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="
            w-4
            h-4
            shrink-0
            text-ada-text-secondary/50
          "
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

      </div>

    </div>

  );

}
