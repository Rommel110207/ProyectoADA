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
