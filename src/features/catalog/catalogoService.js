import { supabase } from '../../lib/supabaseClient';
import { normalizarGrado } from '../../utils/grados';

// Lista de grupos, para que el administrador elija a cuál asignar un estudiante al aprobarlo
export const obtenerGrupos = async () => {
    const { data, error } = await supabase
        .from('grupo')
        .select('idgrupo, nombre')
        .order('nombre', { ascending: true });

    if (error) throw error;
    return data;
};

// Catálogo de grados (4to primaria a 11vo secundaria)
export const obtenerGrados = async () => {
    const { data, error } = await supabase
        .from('grado')
        .select('idgrado, nombregrado, niveleducativo')
        .order('idgrado', { ascending: true });

    if (error) throw error;
    return data;
};

// Grupo/grado real del estudiante autenticado (la BD lo resuelve via auth.uid(),
// nunca se le puede pedir el grupo de otra persona). Null si no tiene grupo asignado.
export const obtenerMiGrupo = async () => {
    const { data, error } = await supabase.rpc('obtener_mi_grupo');

    if (error) throw error;
    const fila = Array.isArray(data) ? data[0] : data;
    if (!fila) return null;

    return {
        idGrupo: fila.idgrupo,
        nombreGrupo: fila.nombregrupo,
        idGrado: fila.idgrado,
        nombreGrado: fila.nombregrado,
        grado: normalizarGrado(fila.nombregrado),
    };
};

export const obtenerIdGradoPorClave = async (grado) => {
    const gradoNormalizado = normalizarGrado(grado);
    if (!gradoNormalizado) return null;

    const grados = await obtenerGrados();
    const gradoEncontrado = grados.find((item) => normalizarGrado(item.nombregrado) === gradoNormalizado);
    return gradoEncontrado?.idgrado || null;
};

// Unidades de un grado, en el orden en que deben cursarse
export const obtenerUnidadesPorGrado = async (grado) => {
    const gradoNormalizado = normalizarGrado(grado);
    const idGrado = gradoNormalizado ? await obtenerIdGradoPorClave(gradoNormalizado) : null;

    if (!idGrado) return [];

    const { data, error } = await supabase
        .from('unidad')
        .select('idunidad, titulo, orden')
        .eq('idgrado', idGrado)
        .order('orden', { ascending: true });

    if (error) throw error;
    return data;
};

export const obtenerUnidadPorId = async (idUnidad) => {
    const { data, error } = await supabase
        .from('unidad')
        .select('idunidad, titulo, orden')
        .eq('idunidad', idUnidad)
        .maybeSingle();

    if (error) throw error;
    return data;
};

// Competencias de una unidad, en orden
export const obtenerCompetenciasPorUnidad = async (idUnidad) => {
    const { data, error } = await supabase
        .from('competencia')
        .select('idcompetencia, descripcion, orden')
        .eq('idunidad', idUnidad)
        .order('orden', { ascending: true });

    if (error) throw error;
    return data;
};

// Minijuegos de una competencia
export const obtenerMinijuegosPorCompetencia = async (idCompetencia) => {
    const { data, error } = await supabase
        .from('minijuego')
        .select('idminijuego, titulo, tipomecanica, puntosrecompensa, rutajuego')
        .eq('idcompetencia', idCompetencia)
        .order('idminijuego', { ascending: true });

    if (error) throw error;
    return data;
};

// Contenido Educativo de una competencia (para mostrar la teoría antes de jugar)
export const obtenerContenidoPorCompetencia = async (idCompetencia) => {
    const { data, error } = await supabase
        .from('contenidoeducativo')
        .select('idcontenido, titulo,tipocontenido,contenido, orden')
        .eq('idcompetencia', idCompetencia)
        .order('orden', { ascending: true });

    if (error) throw error;
    return data;
};

// Todos los minijuegos de una unidad, cruzando todas sus competencias en una sola consulta.
// Sirve para saber cuántos minijuegos hay que completar para dar por terminada la unidad.
export const obtenerMinijuegosPorUnidad = async (idUnidad) => {
    const { data, error } = await supabase
        .from('competencia')
        .select('idcompetencia, minijuego(idminijuego)')
        .eq('idunidad', idUnidad);

    if (error) throw error;
    return data.flatMap((c) => c.minijuego || []);
};
