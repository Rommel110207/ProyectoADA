
//trae la instancia de supabase para poder usarla en este archivo
import { supabase } from "../../lib/supabaseClient";

export function esErrorSesionAusente(error) {
    return (
        error?.name === 'AuthSessionMissingError' ||
        error?.message === 'Auth session missing!'
    );
}

export async function obtenerUsuarioActual() {
    const { data, error } = await supabase.auth.getUser();

    if (esErrorSesionAusente(error)) {
        return { user: null, error: null };
    }

    return {
        user: data?.user || null,
        error
    };
}


// Función para registrar un nuevo usuario en Supabase
export async function registrarUsuario({ email, password, nombre, tipoSolicitado }) {
const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
        data: {
            nombre,
            tipo_solicitado: tipoSolicitado,
        }
    }
})

return { data, error };
}

// Función para iniciar sesión con Supabase
export async function iniciarSesion({ email, password }) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
    })
    return { data, error };
}

// Funcion para obtener el perfil del usuario logueado
export async function obtenerPerfilUsuario(idUsuario) {
    const { data, error } = await supabase
        .from('perfilusuario')
        .select('tipousuario, activo, nombre')
        .eq('idusuario', idUsuario)
        .single() // Asumiendo que solo hay un perfil por usuario
    
    return { data, error };
}
