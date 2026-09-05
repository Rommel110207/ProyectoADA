import { supabase } from '../../lib/supabaseClient';


/* ======================================================
   PROGRESO DEL ESTUDIANTE AUTENTICADO

   RLS:
   progreso_lee_propio

   Supabase solamente devuelve las filas correspondientes
   al usuario que tiene la sesión iniciada.
====================================================== */

export const obtenerProgresoEstudiante = async () => {

    const { data, error } = await supabase
        .from('progresoestudiante')
        .select(`
            idminijuego,
            mejorpuntaje,
            cantidadintentos,
            fechacompletado
        `);


    if (error) {
        throw error;
    }


    return data || [];

};



/* ======================================================
   INSIGNIAS DEL ESTUDIANTE AUTENTICADO

   RLS:
   io_lee_propio
====================================================== */

export const obtenerInsigniasEstudiante = async () => {

    const { data, error } = await supabase
        .from('insigniaobtenida')
        .select(`
            idinsignia,
            fechaobtencion,
            insignia(
                nombre,
                descripcion,
                icono
            )
        `);


    if (error) {
        throw error;
    }


    return data || [];

};