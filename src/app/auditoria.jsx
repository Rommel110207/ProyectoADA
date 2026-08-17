import React from 'react';
import MainLayout from '../components/layout/Mainlayout';

export default function Auditoria() {
  // Datos simulados de registros del sistema
  const registros = [
    { id: 101, fecha: '16/08/2026 08:30', usuario: 'Docente (Prof. Martínez)', accion: 'Inicio de sesión exitoso', modulo: 'Auth' },
    { id: 102, fecha: '16/08/2026 09:15', usuario: 'Estudiante (Nazarena)', accion: 'Completó Unidad 1: Mis derechos', modulo: 'Ruta de Aprendizaje' },
    { id: 103, fecha: '16/08/2026 10:05', usuario: 'Estudiante (Lucía)', accion: 'Fallo de autenticación (Contraseña incorrecta)', modulo: 'Auth' },
    { id: 104, fecha: '16/08/2026 11:20', usuario: 'Admin', accion: 'Actualizó contenido: Igualdad de Oportunidades', modulo: 'Contenido Educativo' },
  ];

  return (
    <MainLayout>
      <div className="w-full max-w-5xl mx-auto mt-6">
        
        <div className="flex justify-between items-end mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800 mb-2">Registro de Auditoría</h1>
            <p className="text-slate-500">Trazabilidad de eventos y seguridad del sistema ADA.</p>
          </div>
          <button className="bg-slate-800 text-white px-6 py-2 rounded-lg font-bold text-sm hover:bg-slate-700 transition-colors">
            Exportar a PDF
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <ul className="divide-y divide-slate-100">
            {registros.map((log) => (
              <li key={log.id} className="p-4 md:p-6 hover:bg-slate-50 transition-colors flex flex-col md:flex-row md:items-center gap-4">
                <div className="text-sm font-bold text-slate-400 min-w-[140px]">
                  {log.fecha}
                </div>
                <div className="flex-1">
                  <p className="font-bold text-slate-800">{log.accion}</p>
                  <p className="text-sm text-slate-500">Usuario: <span className="font-medium text-slate-700">{log.usuario}</span></p>
                </div>
                <div>
                  <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold border border-slate-200 uppercase">
                    {log.modulo}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>

      </div>
    </MainLayout>
  );
}