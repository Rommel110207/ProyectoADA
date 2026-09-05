const GRADOS_VALIDOS = ['4to', '5to', '6to'];

export const normalizarGrado = (valor) => {
  const texto = String(valor || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[().,]/g, ' ')
    .replace(/[º°]/g, '')
    .replace(/\s+/g, ' ');

  if (/^(?:4|4to|4 ro|cuarto|cuarta)(?: grado)?(?: de)?(?: educacion)?(?: primaria)?$/.test(texto)) return '4to';
  if (/^(?:5|5to|5 to|quinto|quinta)(?: grado)?(?: de)?(?: educacion)?(?: primaria)?$/.test(texto)) return '5to';
  if (/^(?:6|6to|6 to|sexto|sexta)(?: grado)?(?: de)?(?: educacion)?(?: primaria)?$/.test(texto)) return '6to';

  return GRADOS_VALIDOS.includes(texto) ? texto : null;
};

export const esGradoValido = (valor) => GRADOS_VALIDOS.includes(normalizarGrado(valor));

export const GRADOS = GRADOS_VALIDOS;