const CLAVE_RESULTADO_PROCESADO = 'ada_ultimo_resultado_procesado';

export function persistirResultadoLocal(resultado) {
  if (!resultado || typeof resultado !== 'object') return;

  const identificador = resultado.idResultado || JSON.stringify(resultado);
  if (sessionStorage.getItem(CLAVE_RESULTADO_PROCESADO) === identificador) return;

  const puntosActuales = Number(localStorage.getItem('ada_puntos')) || 0;
  const puntosGanados = Number(resultado.puntos) || 0;
  localStorage.setItem('ada_puntos', String(puntosActuales + puntosGanados));

  if (resultado.insignia) {
    let insignias = [];
    try {
      const insigniasGuardadas = JSON.parse(localStorage.getItem('ada_insignias') || '[]');
      insignias = Array.isArray(insigniasGuardadas) ? insigniasGuardadas : [];
    } catch {
      insignias = [];
    }

    if (!insignias.includes(resultado.insignia)) {
      localStorage.setItem('ada_insignias', JSON.stringify([...insignias, resultado.insignia]));
    }
  }

  if (resultado.completado) {
    const completadasActuales = Number(localStorage.getItem('ada_completadas')) || 0;
    localStorage.setItem('ada_completadas', String(completadasActuales + 1));
  }

  sessionStorage.setItem(CLAVE_RESULTADO_PROCESADO, identificador);
}
