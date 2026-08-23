export class AuditoriaRegistro {
  constructor(id, fecha, modulo, region, estudiantesImpactados, estado) {
    this.id = id;
    this.fecha = fecha;
    this.modulo = modulo;
    this.region = region;
    this.estudiantesImpactados = estudiantesImpactados;
    this.estado = estado;
  }
}

export const AuditoriaService = {
  // Retornamos un arreglo vacío porque aún no hay actividad
  obtenerReportes: () => [],

  exportarReportePDF: (region) => {
    return `Reporte_Auditoria_${region}_2026.pdf`;
  }
};