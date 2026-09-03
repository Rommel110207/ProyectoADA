import { supabase } from '../../lib/supabaseClient';

// Estudiantes del grupo del docente autenticado, con su progreso real.
// Todo el cálculo (completados, totales, puntaje, última actividad) ocurre
// en el servidor (RPC obtener_estudiantes_grupo_docente); el docente nunca ve
// datos de estudiantes fuera de su propio grupo (lo filtra fn_id_docente_actual()).
//
// filtros: { idGrupo } — opcional, para cuando el docente tiene más de un grupo.
export const obtenerEstudiantesGrupoDocente = async (filtros = {}) => {
  const { data, error } = await supabase.rpc('obtener_estudiantes_grupo_docente', {
    p_idgrupo: filtros.idGrupo ?? null,
    p_buscar: null, // filtramos localmente en el panel; se deja disponible para el futuro
  });

  if (error) throw error;
  return data || [];
};
