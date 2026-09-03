import { supabase } from '../../lib/supabaseClient';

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
