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
