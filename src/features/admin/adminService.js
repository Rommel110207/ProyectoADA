import { supabase } from '../../lib/supabaseClient';

//1. Traer a todos los que tienen activo = false
export const obtenerUsuariosPendientes = async () => {
    const { data, error } = await supabase
    .from('perfilusuario')
    .select('idusuario, nombre, tipousuario')
    .eq('activo', false)
    .order('nombre', { ascending: true });

    if (error) throw error;
    return data;
};

// 2. Ejecutar la función de aprobación de la base de datos
// datosAdicionales: { idGrupo } para ESTUDIANTE, o { colegio } para DOCENTE
export const aprobarUsuario = async (idUsuario, tipoUsuario, datosAdicionales = {}) => {
    if (tipoUsuario === 'ESTUDIANTE') {
        const { error } = await supabase.rpc('aprobar_perfil_estudiante', {
            p_idusuario: idUsuario,
            p_idgrupo: datosAdicionales.idGrupo,
        });
        if (error) throw error;
    } else {
        const { error } = await supabase.rpc('aprobar_perfil_docente', {
            p_idusuario: idUsuario,
            p_colegio: datosAdicionales.colegio ?? null,
        });
        if (error) throw error;
    }

    return true;
};