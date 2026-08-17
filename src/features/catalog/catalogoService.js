import { supabase } from '../../lib/supabaseClient';

// Lista de grupos, para que el administrador elija a cuál asignar un estudiante al aprobarlo
export const obtenerGrupos = async () => {
    const { data, error } = await supabase
        .from('grupo')
        .select('idgrupo, nombre')
        .order('nombre', { ascending: true });

    if (error) throw error;
    return data;
};
