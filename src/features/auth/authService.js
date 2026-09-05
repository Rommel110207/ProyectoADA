
//trae la instancia de supabase para poder usarla en este archivo
import { supabase } from "../../lib/supabaseClient";
import { obtenerMiGrupo } from "../catalog/catalogoService";
import { normalizarGrado } from "../../utils/grados";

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

// Un estudiante solo puede ver el grado real de su grupo asignado, nunca otro
// (docentes/administradores no tienen esta restriccion, pueden explorar cualquier grado).
// Devuelve { permitido: true } si puede entrar, o { permitido: false, gradoCorrecto }
// con el grado al que se le debe redirigir.
export async function verificarAccesoGrado(gradoObjetivo) {
    const { user, error: userError } = await obtenerUsuarioActual();
    if (userError || !user) return { permitido: true };

    const { data: perfil } = await obtenerPerfilUsuario(user.id);
    if (perfil?.tipousuario !== 'ESTUDIANTE') return { permitido: true };

    let miGrupo = null;
    try {
        miGrupo = await obtenerMiGrupo();
    } catch (err) {
        console.error('Error obteniendo el grupo del estudiante:', err);
        return { permitido: true }; // si falla la consulta, no bloqueamos por un error de red
    }

    if (!miGrupo?.grado) return { permitido: true }; // aun sin grupo asignado

    const gradoNormalizado = normalizarGrado(gradoObjetivo);
    if (gradoNormalizado === miGrupo.grado) return { permitido: true };

    return { permitido: false, gradoCorrecto: miGrupo.grado };
}
