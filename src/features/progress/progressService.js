import { supabase } from '../../lib/supabaseClient';

// Progreso de todos los minijuegos jugados por el estudiante autenticado.
// RLS restringe esto a las filas del propio estudiante (progreso_lee_propio).
export const obtenerProgresoEstudiante = async () => {
    const { data, error } = await supabase
        .from('progresoestudiante')
        .select('idminijuego, mejorpuntaje, cantidadintentos, fechacompletado');

    if (error) throw error;
    return data;
};

// Insignias obtenidas por el estudiante autenticado, con su nombre real
// (RLS restringe esto a las propias vía io_lee_propio).
export const obtenerInsigniasEstudiante = async () => {
    const { data, error } = await supabase
        .from('insigniaobtenida')
        .select('idinsignia, fechaobtencion, insignia(nombre, descripcion, icono)');

    if (error) throw error;
    return data;
};
