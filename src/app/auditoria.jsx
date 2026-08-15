import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuditoriaService } from '../utils/auditoriaService';
import logoHorizontal from '../assets/logo-ada-negativo.svg';

export default function Auditoria() {
  const navigate = useNavigate();
  const [departamento, setDepartamento] = useState('Todos');
  const [reportes] = useState(AuditoriaService.obtenerReportes());

  const reportesFiltrados = departamento === 'Todos'
    ? reportes
    : reportes.filter(r => r.region === departamento);

  const handleExportar = () => {
    const archivo = AuditoriaService.exportarReportePDF(departamento);
    alert(`Generando y descargando: ${archivo}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col">
      {/* Header Institucional */}
      <header className="bg-slate-900 text-white px-8 py-4 flex justify-between items-center shadow-md">
        <div className="flex items-center gap-4">
          <img src={logoHorizontal} alt="ADA Logo" className="h-8 w-auto brightness-200 object-contain" />
          <div className="border-l border-slate-700 pl-4">
            <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider">
              Acceso Institucional
            </span>
            <h1 className="text-lg font-black tracking-tight mt-0.5">ADA · Auditoría & Evaluación de Impacto</h1>
          </div>
        </div>
        <button 
          onClick={() => navigate('/')} 
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 font-bold rounded-xl text-xs transition-colors border border-slate-700"
        >
          Cerrar Sesión
        </button>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto p-6 space-y-6">
        {/* Filtros y Exportación */}
        <div className="bg-white p-5 rounded-3xl border-2 border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <h2 className="text-lg font-black text-slate-900">Métricas de Cobertura y Cumplimiento</h2>
            <p className="text-xs text-slate-500 font-medium">Supervisión institucional sobre la impartición de contenidos pedagógicos</p>
          </div>

          <div className="flex gap-3 w-full sm:w-auto">
            <select 
              value={departamento} 
              onChange={(e) => setDepartamento(e.target.value)}
              className="bg-slate-100 border border-slate-300 font-bold text-xs rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:border-indigo-500"
            >
              <option value="Todos">Todos los Departamentos</option>
              <option value="Jinotega">Jinotega</option>
              <option value="Managua">Managua</option>
              <option value="Matagalpa">Matagalpa</option>
            </select>

            <button 
              onClick={handleExportar}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow border-b-2 border-emerald-800 transition-all active:scale-95 flex items-center gap-2"
            >
              <span>📄</span> Exportar Reporte
            </button>
          </div>
        </div>

        {/* Indicadores Clave en CERO */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-3xl border-2 border-slate-200 shadow-sm">
            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Impacto Total</h3>
            <p className="text-2xl font-black text-indigo-700 mt-1">0</p>
            <p className="text-[10px] text-slate-500 font-bold">Estudiantes formadas</p>
          </div>

          <div className="bg-white p-5 rounded-3xl border-2 border-slate-200 shadow-sm">
            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Centros Activos</h3>
            <p className="text-2xl font-black text-slate-800 mt-1">0</p>
            <p className="text-[10px] text-slate-500 font-bold">Escuelas monitoreadas</p>
          </div>

          <div className="bg-white p-5 rounded-3xl border-2 border-slate-200 shadow-sm">
            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Compleción</h3>
            <p className="text-2xl font-black text-emerald-600 mt-1">0%</p>
            <p className="text-[10px] text-slate-500 font-bold">Tasa de avance global</p>
          </div>

          <div className="bg-white p-5 rounded-3xl border-2 border-slate-200 shadow-sm">
            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Integridad</h3>
            <p className="text-2xl font-black text-amber-600 mt-1">0%</p>
            <p className="text-[10px] text-slate-500 font-bold">Anomalías detectadas</p>
          </div>
        </div>

        {/* Tabla Auditada */}
        <div className="bg-white rounded-3xl p-6 border-2 border-slate-200 shadow-sm">
          <h3 className="text-base font-black text-slate-900 mb-4">Registro Auditado de Aplicación de Contenidos</h3>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 font-black uppercase tracking-wider">
                  <th className="py-3 px-4">Fecha</th>
                  <th className="py-3 px-4">Módulo Auditado</th>
                  <th className="py-3 px-4">Región</th>
                  <th className="py-3 px-4">Alcance</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {/* Validación para mostrar un mensaje cuando no hay reportes */}
                {reportesFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-10 text-center text-slate-400 font-bold">
                      Aún no hay registros de auditoría. Los datos aparecerán aquí cuando los docentes comiencen a aplicar contenidos.
                    </td>
                  </tr>
                ) : (
                  reportesFiltrados.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 font-bold">{item.fecha}</td>
                      <td className="py-3 px-4">{item.modulo}</td>
                      <td className="py-3 px-4 font-bold text-slate-600">{item.region}</td>
                      <td className="py-3 px-4 font-bold">{item.estudiantesImpactados} estudiantes</td>
                      <td className="py-3 px-4">
                        <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                          item.estado === 'Verificado' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {item.estado}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button className="text-indigo-600 font-black hover:underline">Ver detalle</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}