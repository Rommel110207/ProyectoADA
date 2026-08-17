import React from 'react';
import MainLayout from '../components/layout/MainLayout';

export default function PanelDocente() {
  // Datos simulados (Mock) para la demo
  const estudiantes = [
    { id: 1, nombre: 'Nazarena', grado: '4to', progreso: 85, retos: 5, estado: 'Sobresaliente' },
    { id: 2, nombre: 'Lucía', grado: '5to', progreso: 40, retos: 2, estado: 'En progreso' },
    { id: 3, nombre: 'Valentina', grado: '6to', progreso: 100, retos: 8, estado: 'Completado' },
    { id: 4, nombre: 'Camila', grado: '4to', progreso: 10, retos: 1, estado: 'Iniciando' },
  ];

  return (
    <MainLayout>
      <div className="w-full max-w-5xl mx-auto mt-6">
        
        <div className="bg-ada-purple rounded-3xl p-8 text-white mb-8 shadow-sm">
          <h1 className="text-3xl font-extrabold mb-2">Panel de Docente</h1>
          <p className="text-indigo-100">Monitorea el progreso de tus alumnas en su ruta de empoderamiento.</p>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-sm uppercase tracking-wider">
                  <th className="p-6 font-bold">Estudiante</th>
                  <th className="p-6 font-bold">Grado</th>
                  <th className="p-6 font-bold">Progreso (Derechos)</th>
                  <th className="p-6 font-bold">Retos Superados</th>
                  <th className="p-6 font-bold">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {estudiantes.map((est) => (
                  <tr key={est.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-6 font-bold text-slate-800">{est.nombre}</td>
                    <td className="p-6 text-slate-600">{est.grado}</td>
                    <td className="p-6">
                      <div className="flex items-center gap-3">
                        <div className="w-full bg-slate-100 h-2 rounded-full max-w-[100px]">
                          <div className="h-full bg-ada-teal rounded-full" style={{ width: `${est.progreso}%` }}></div>
                        </div>
                        <span className="text-sm font-bold text-slate-600">{est.progreso}%</span>
                      </div>
                    </td>
                    <td className="p-6 text-slate-600 font-bold">{est.retos}</td>
                    <td className="p-6">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        est.progreso === 100 ? 'bg-teal-50 text-ada-teal' :
                        est.progreso > 50 ? 'bg-indigo-50 text-ada-purple' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {est.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </MainLayout>
  );
}