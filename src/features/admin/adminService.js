import { supabase } from '../../lib/supabaseClient';

//1. Traer a todos los que tienen activo = false
export const obtenerUsuariosPendientes = async () => {
    const { data, error } = await supabase
    .from('perfilusuario')
    .select('idusuario, nombre, tipousuario, fecharegistro') // Ajusta las columnas según tu tabla
    .eq('activo', false)
    .order('fecharegistro', { ascending: true }); // Los más antiguos primero

    if (error) throw error;
    return data;
};

// 2. Ejecutar la función de aprobación de la base de datos
export const aprobarUsuario = async (idUsuario, tipoUsuario) => {
  // Según tu reporte, tienes funciones separadas por rol en Postgres
    const nombreFuncion = tipoUsuario === 'ESTUDIANTE'
    ? 'aprobar_perfil_estudiante'
    : 'aprobar_perfil_docente';

  // Llamamos a la función segura (RPC) en Supabase
    const { error } = await supabase.rpc(nombreFuncion, {
        p_idusuario: idUsuario // Verifica que este sea el nombre exacto del parámetro en Postgres
    });

    if (error) throw error;
    return true;
};