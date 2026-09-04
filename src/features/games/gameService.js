import { supabase } from '../../lib/supabaseClient';

// Obtiene el minijuego para conocer su TipoMecanica real cuando se recarga
// la pantalla y ya no existe location.state.
export const obtenerMinijuegoPorId = async (idMinijuego) => {
    const { data, error } = await supabase
        .from('minijuego')
        .select('idminijuego, titulo, tipomecanica, puntosrecompensa, rutajuego')
        .eq('idminijuego', idMinijuego)
        .single();

    if (error) throw error;
    return data;
};

// Obtiene la lista de reactivos (preguntas) de un minijuego específico
export const obtenerReactivosPorMinijuego = async (idMinijuego) => {
    const { data, error } = await supabase
        .from('reactivo')
        .select('*')
        .eq('idminijuego', idMinijuego)
        .order('orden', { ascending: true });

    if (error) throw error;
    return data;
};

// Obtiene las opciones de respuesta para un reactivo usando RPC (para ocultar cuál es la correcta por RLS)
export const obtenerOpcionesReactivo = async (idReactivo) => {
    const { data, error } = await supabase.rpc('obtener_opciones_reactivo', {
        p_idreactivo: idReactivo,
    });

    if (error) throw error;
    return data; // Retorna: [{ idopcion, texto, orden }]
};

// Envía la respuesta al servidor para su validación (la comparación de la correcta ocurre en el servidor)
export const responderReactivo = async (idReactivo, idOpcion) => {
    const { data, error } = await supabase.rpc('responder_reactivo', {
        p_idreactivo: idReactivo,
        p_idopcion: idOpcion,
    });

    if (error) throw error;
    // Retorna: [{ es_correcta, puntaje_obtenido, mensaje, explicacion }]
    return data[0]; 
};

// Obtiene los pasos de un reactivo tipo ORDENAR, ya mezclados por el servidor
// (a diferencia de obtenerOpcionesReactivo, esta RPC NO devuelve el orden real)
export const obtenerPasosReactivo = async (idReactivo) => {
    const { data, error } = await supabase.rpc('obtener_pasos_reactivo', {
        p_idreactivo: idReactivo,
    });

    if (error) throw error;
    return data; // Retorna: [{ idopcion, texto }]
};

// Envía la secuencia completa que armó el estudiante; la comparación contra
// el orden real ocurre en el servidor (responder_reactivo_orden)
export const responderReactivoOrden = async (idReactivo, ordenIds) => {
    const { data, error } = await supabase.rpc('responder_reactivo_orden', {
        p_idreactivo: idReactivo,
        p_orden_ids: ordenIds,
    });

    if (error) throw error;
    // Retorna: [{ es_correcta, puntaje_obtenido, mensaje, explicacion }]
    return data[0];
};

// Obtiene los conceptos y definiciones de un reactivo tipo EMPAREJAR, ambos
// mezclados por el servidor. Las definiciones vienen identificadas con un
// token (hash con secreto del lado del servidor), nunca con su idopcion real,
// para que no se pueda deducir la pareja correcta solo mirando los datos.
export const obtenerPasosEmparejamiento = async (idReactivo) => {
    const { data, error } = await supabase.rpc('obtener_pasos_emparejamiento', {
        p_idreactivo: idReactivo,
    });

    if (error) throw error;
    // Esta RPC devuelve un solo objeto JSON (no una tabla de filas)
    return data; // { conceptos: [{ id_concepto, texto }], definiciones: [{ token_definicion, texto }] }
};

// Envía las parejas que armó el estudiante; la comparación ocurre en el
// servidor, recalculando el mismo hash con el secreto que nunca sale de SQL
export const responderReactivoEmparejar = async (idReactivo, parejas) => {
    const { data, error } = await supabase.rpc('responder_reactivo_emparejar', {
        p_idreactivo: idReactivo,
        p_parejas: parejas, // [{ id_concepto, token_definicion }]
    });

    if (error) throw error;
    // Retorna: [{ es_correcta, puntaje_obtenido, mensaje, explicacion }]
    return data[0];
};

// Valida una ronda de Palabra Oculta. El cliente manda todas las letras ya
// probadas; el servidor recalcula el estado sin exponer la palabra completa
// hasta que la ronda termina por éxito o fracaso.
export const responderReactivoPalabraOculta = async (idReactivo, letrasProbadas) => {
    const { data, error } = await supabase.rpc('responder_reactivo_palabra_oculta', {
        p_idreactivo: idReactivo,
        p_letras: letrasProbadas,
    });

    if (error) throw error;
    // Retorna: [{ palabra_parcial, errores, max_intentos, completada, agotada, palabra_resuelta, puntaje_obtenido, mensaje }]
    return data[0];
};

// Registra el resultado global al finalizar el minijuego y devuelve si se obtuvo una insignia
export const registrarResultadoMinijuego = async (idMinijuego, puntaje) => {
    try {
    const { data, error } = await supabase.rpc('registrar_resultado_minijuego', {
                p_idminijuego: idMinijuego,
                p_puntaje_obtenido: puntaje,
            });

            if (error) throw error;
            // Retorna: [{ completado, insignia_otorgada, nombre_insignia }]
            return data ? data[0] : null;
        } catch (error) {
        console.error('Error al registrar resultado del minijuego:', error);
        throw error;
    }
};
