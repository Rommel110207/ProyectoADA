import { supabase } from '../../lib/supabaseClient';

// 1. Obtener cuentas pendientes reales de la tabla 'perfilusuario' (donde activo = false)
export const obtenerCuentasPendientes = async () => {
  const { data, error } = await supabase
    .from('perfilusuario')
    .select('idusuario, nombre, correo, tipousuario, activo')
    .eq('activo', false);

  if (error) throw error;

  // Mapeamos los datos para mantener compatibilidad con Auditoria.jsx y PanelAdmin.jsx
  return (data || []).map((cuenta) => ({
    ...cuenta,
    id: cuenta.idusuario,
    email: cuenta.correo,
    rol: cuenta.tipousuario,
    region: 'N/A',
  }));
};

// Alias compatible con panelAdmin.jsx
export const obtenerUsuariosPendientes = obtenerCuentasPendientes;

// 2. Aprobar un usuario: crea su fila especializada (Estudiante/Docente) y lo activa,
// todo en una sola transacción del lado de la base de datos (RPC SECURITY DEFINER).
// datosAdicionales: { idGrupo } para ESTUDIANTE, o { colegio } para DOCENTE.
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

// 3. Obtener eventos recientes de auditoría desde 'registroauditoria'
export const obtenerEventosAuditoria = async () => {
  const { data, error } = await supabase
    .from('registroauditoria')
    .select('*')
    .limit(20);

  if (error) throw error;

  // Normalizamos las columnas para la vista de Auditoria.jsx
  // Nota: 'registroauditoria' solo guarda idusuario (UUID), no un nombre legible;
  // mostrar el nombre real requeriría un JOIN con perfilusuario.
  return (data || []).map((log) => ({
    ...log,
    id: log.idregistro,
    usuario_nombre: log.idusuario || 'Sistema',
    usuario_rol: '',
    accion: log.accion || 'Evento registrado',
    created_at: log.fechahora,
  }));
};

export const rechazarUsuario = async (idUsuario) => {
  const { error } = await supabase.rpc('rechazar_perfil', {
    p_idusuario: idUsuario,
  });
  if (error) throw error;
  return true;
};

// 4. Docentes ya aprobados (para poder asignarles un grupo).
// Se consulta 'docente' y 'perfilusuario' por separado y se unen en JS,
// porque no hay una FK directa entre esas dos tablas que Supabase pueda
// usar para un embed automático (ambas apuntan a auth.users por su lado).
export const obtenerDocentesAprobados = async () => {
  const { data: docentes, error: errDocentes } = await supabase
    .from('docente')
    .select('iddocente, idusuario, colegio');
  if (errDocentes) throw errDocentes;
  if (!docentes || docentes.length === 0) return [];

  const ids = docentes.map((d) => d.idusuario);
  const { data: perfiles, error: errPerfiles } = await supabase
    .from('perfilusuario')
    .select('idusuario, nombre, correo')
    .in('idusuario', ids);
  if (errPerfiles) throw errPerfiles;

  const perfilPorId = Object.fromEntries((perfiles || []).map((p) => [p.idusuario, p]));
  return docentes.map((d) => ({
    iddocente: d.iddocente,
    idusuario: d.idusuario,
    colegio: d.colegio,
    nombre: perfilPorId[d.idusuario]?.nombre || 'Sin nombre',
    correo: perfilPorId[d.idusuario]?.correo || '',
  }));
};

// 5. Grupos existentes, con su docente asignado (o sin asignar), para el
// panel de "Grupos y Docentes".
export const obtenerGruposConDocente = async () => {
  const { data, error } = await supabase
    .from('grupo')
    .select('idgrupo, nombre, idgrado, iddocente, codigoacceso')
    .order('idgrupo', { ascending: true });
  if (error) throw error;
  return data || [];
};

// Código de acceso legible a partir del nombre del grupo, siguiendo el mismo
// patrón que ya usan los grupos existentes (ej. "Sexto B" -> "SEXTO-B-2026").
// La columna 'codigoacceso' de 'grupo' es NOT NULL sin default, así que hay
// que generarlo aquí.
const generarCodigoAcceso = (nombreGrupo) => {
  const slug = nombreGrupo
    .trim()
    .toUpperCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '') // quita acentos
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const anio = new Date().getFullYear();
  return `${slug}-${anio}`;
};

// 6. Crear un grupo nuevo y asignarlo a un docente ya aprobado.
// La política RLS 'grupo_escribe_admin' permite INSERT directo al rol admin,
// así que no hace falta una RPC dedicada para esto.
export const crearGrupo = async ({ nombre, idGrado, idDocente }) => {
  const { data, error } = await supabase
    .from('grupo')
    .insert({
      nombre,
      idgrado: idGrado,
      iddocente: idDocente,
      codigoacceso: generarCodigoAcceso(nombre),
    })
    .select()
    .single();
  if (error) throw error;
  return data;
};
