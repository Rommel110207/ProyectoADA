import { supabase } from '../../lib/supabaseClient';

// 1. Obtener cuentas pendientes reales de la tabla 'perfilusuario' (donde activo = false)
export const obtenerCuentasPendientes = async () => {
  const { data, error } = await supabase
    .from('perfilusuario')
    .select('idusuario, nombre, correo, tipousuario, activo')
    .eq('activo', false);

  if (error) {
    console.error('Error al obtener cuentas pendientes:', error.message);
    return [];
  }

  // Mapeamos los datos para mantener compatibilidad total tanto con Auditoria.jsx como con PanelAdmin.jsx
  return (data || []).map((cuenta) => ({
    ...cuenta,
    id: cuenta.idusuario,
    email: cuenta.correo,
    rol: cuenta.tipousuario,
    region: 'N/A', // O el campo de región si existiera
  }));
};

// Alias compatible con panelAdmin.jsx
export const obtenerUsuariosPendientes = obtenerCuentasPendientes;

// 2. Cambiar el estado de la cuenta en Supabase (Aprobar o Rechazar)
export const cambiarEstadoCuenta = async (cuentaId, nuevoEstado) => {
  const esAprobar = nuevoEstado === 'aprobar' || nuevoEstado === 'aprobado';

  if (esAprobar) {
    // Si se aprueba, activamos la cuenta marcando activo = true
    const { error } = await supabase
      .from('perfilusuario')
      .update({ activo: true })
      .eq('idusuario', cuentaId);

    if (error) {
      console.error(`Error al aprobar la cuenta ${cuentaId}:`, error.message);
      return false;
    }
  } else {
    // Si se rechaza, eliminamos el perfil pendiente
    const { error } = await supabase
      .from('perfilusuario')
      .delete()
      .eq('idusuario', cuentaId);

    if (error) {
      console.error(`Error al rechazar la cuenta ${cuentaId}:`, error.message);
      return false;
    }
  }

  return true;
};

// 3. Función avanzada para aprobar asignando grupo/colegio (usada en PanelAdmin.jsx)
export const aprobarUsuario = async (idusuario, tipousuario, extraData = {}) => {
  // Activar el perfil principal
  const exito = await cambiarEstadoCuenta(idusuario, 'aprobar');
  if (!exito) throw new Error('No se pudo activar el usuario.');

  // Asignar a la tabla específica según el rol
  if (tipousuario === 'ESTUDIANTE' && extraData.idGrupo) {
    const { error: estError } = await supabase
      .from('estudiante')
      .upsert({ idestudiante: idusuario, idgrupo: extraData.idGrupo });

    if (estError) console.error('Error al asignar grupo:', estError.message);
  } else if (tipousuario === 'DOCENTE') {
    const { error: docError } = await supabase
      .from('docente')
      .upsert({ iddocente: idusuario, colegio: extraData.colegio || '' });

    if (docError) console.error('Error al guardar datos de docente:', docError.message);
  }

  return true;
};

export const rechazarUsuario = async (cuentaId) => {
  return await cambiarEstadoCuenta(cuentaId, 'rechazado');
};

// 4. Obtener eventos recientes de auditoría desde 'registroauditoria'
export const obtenerEventosAuditoria = async () => {
  const { data, error } = await supabase
    .from('registroauditoria')
    .select('*')
    .limit(20);

  if (error) {
    console.error('Error al obtener historial de auditoría:', error.message);
    return [];
  }

  // Normalizamos las columnas para la vista de Auditoria.jsx
  return (data || []).map((log) => ({
    ...log,
    id: log.idregistro || log.id,
    usuario_nombre: log.usuario_nombre || log.nombreusuario || log.idusuario || 'Sistema',
    usuario_rol: log.usuario_rol || log.tipousuario || '',
    accion: log.accion || log.evento || log.descripcion || 'Evento registrado',
    created_at: log.fechahora || log.created_at || log.fecha,
  }));
};