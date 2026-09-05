import { supabase } from '../../lib/supabaseClient';


/* =========================================================
   ESTUDIANTES DEL DOCENTE AUTENTICADO

   El RPC se encarga de:
   - identificar al docente autenticado
   - localizar sus grupos
   - devolver únicamente sus estudiantes
   - calcular progreso, puntaje y última actividad
========================================================= */

export const obtenerEstudiantesGrupoDocente = async (
  filtros = {}
) => {

  /* =======================================================
     1. COMPROBAR SESIÓN
  ======================================================= */

  const {
    data: { user },
    error: userError
  } =
    await supabase.auth.getUser();


  if (userError) {

    console.error(
      'Error obteniendo docente autenticado:',
      userError
    );

    throw userError;

  }


  if (!user) {

    throw new Error(
      'No hay una sesión de docente activa.'
    );

  }



  /* =======================================================
     2. CONSULTAR RPC
  ======================================================= */

  const {
    data,
    error
  } =
    await supabase.rpc(
      'obtener_estudiantes_grupo_docente',
      {

        p_idgrupo:
          filtros.idGrupo ?? null,

        p_buscar:
          filtros.buscar ?? null

      }
    );


  if (error) {

    console.error(
      'Error RPC obtener_estudiantes_grupo_docente:',
      error
    );

    throw error;

  }



  /* =======================================================
     3. DIAGNÓSTICO
  ======================================================= */

  console.log(
    'Docente autenticado:',
    {
      id: user.id,
      email: user.email
    }
  );


  console.log(
    'Estudiantes recibidos:',
    data
  );



  return Array.isArray(data)
    ? data
    : [];

};