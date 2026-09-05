/**
 * Módulo de sanitización, normalización y validación de entradas de usuario para ADA.
 */

export const limpiarTexto = (valor = '', max = 150) => {
  return String(valor || '')
    .trim()
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .slice(0, max);
};

export const limpiarNombre = (valor = '') => {
  return limpiarTexto(valor, 100)
    .replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]/g, '');
};

export const limpiarCorreo = (valor = '') => {
  return String(valor || '')
    .trim()
    .toLowerCase()
    .slice(0, 254);
};

export const correoValido = (valor = '') => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(valor || '').trim());
};

export const limpiarBusqueda = (valor = '') => {
  return limpiarTexto(valor, 100);
};

export const limpiarCodigo = (valor = '') => {
  return String(valor || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 50);
};

/**
 * Traduce errores técnicos de Supabase/PostgreSQL/Red a mensajes comprensibles para el usuario.
 * Registra el detalle en consola para diagnóstico en desarrollo y oculta detalles internos en la interfaz.
 */
export const traducirError = (error, mensajePorDefecto = 'Ocurrió un problema. Inténtalo de nuevo más tarde.') => {
  if (!error) return mensajePorDefecto;

  // Registrar el detalle técnico en consola para diagnóstico durante desarrollo
  console.error('[ADA Debug Error]:', error);

  const msgOriginal = typeof error === 'string' ? error : (error.message || error.error_description || '');
  const msgLower = String(msgOriginal).toLowerCase();

  if (msgLower.includes('invalid login credentials') || msgLower.includes('invalid_credentials')) {
    return 'Correo o contraseña incorrectos. Revisa tus datos.';
  }
  if (msgLower.includes('user already registered') || msgLower.includes('already exists')) {
    return 'Este correo electrónico ya se encuentra registrado.';
  }
  if (msgLower.includes('password should be at least')) {
    return 'La contraseña debe contener al menos 6 caracteres.';
  }
  if (msgLower.includes('email not confirmed')) {
    return 'Debes confirmar tu correo electrónico antes de ingresar.';
  }
  if (msgLower.includes('jwt expired') || msgLower.includes('auth session missing')) {
    return 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.';
  }
  if (msgLower.includes('network') || msgLower.includes('failed to fetch')) {
    return 'Error de conexión. Revisa tu conexión a internet e inténtalo de nuevo.';
  }
  if (
    msgLower.includes('violates foreign key') ||
    msgLower.includes('violates unique') ||
    msgLower.includes('postgres') ||
    msgLower.includes('row-level security') ||
    msgLower.includes('pgrst')
  ) {
    return 'No se pudo completar la operación en el sistema. Inténtalo de nuevo más tarde.';
  }

  if (msgOriginal && !msgLower.includes('pgrst') && !msgLower.includes('postgres') && !msgLower.includes('supabase')) {
    return msgOriginal;
  }

  return mensajePorDefecto;
};

