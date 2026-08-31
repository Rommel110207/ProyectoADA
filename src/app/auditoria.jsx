import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  obtenerCuentasPendientes, 
  cambiarEstadoCuenta, 
  obtenerEventosAuditoria 
} from '../features/admin/adminService';

export default function Auditoria() {
  const navigate = useNavigate();
  const [cuentasPendientes, setCuentasPendientes] = useState([]);
  const [eventosAuditoria, setEventosAuditoria] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    setCargando(true);
    const [cuentas, logs] = await Promise.all([
      obtenerCuentasPendientes(),
      obtenerEventosAuditoria()
    ]);

    setCuentasPendientes(cuentas || []);
    setEventosAuditoria(logs || []);
    setCargando(false);
  };

  const procesarSolicitud = async (id, accion) => {
    const nuevoEstado = accion === 'aprobar' ? 'aprobado' : 'rechazado';
    const exito = await cambiarEstadoCuenta(id, nuevoEstado);

    if (exito) {
      setCuentasPendientes((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const formatearFecha = (fechaStr) => {
    if (!fechaStr) return '-';
    const fecha = new Date(fechaStr);
    return fecha.toISOString().replace('T', ' ').substring(0, 16);
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans pb-12">
      {/* Barra Superior */}
      <header className="bg-[#0B132B] text-white px-8 py-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-4">
          <div className="bg-white text-indigo-900 font-bold px-3 py-1 rounded-md text-sm">
            ADA
          </div>
          <span className="text-xs uppercase tracking-wider font-semibold bg-slate-800 px-3 py-1 rounded border border-slate-700">
            Módulo Institucional / Auditoría
          </span>
        </div>
        <button 
          onClick={() => navigate('/')} 
          className="bg-slate-800 hover:bg-slate-700 text-white text-sm px-4 py-2 rounded-lg transition"
        >
          ← Salir al Inicio
        </button>
      </header>

      <main className="max-w-6xl mx-auto mt-10 px-4">
        {/* Encabezado del Módulo */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-extrabold text-slate-900">Panel de Auditoría y Control</h1>
          <p className="text-slate-500 mt-2">
            Gestión de admisión de cuentas y monitoreo de actividad global.
          </p>
        </div>

        {/* Cuentas Pendientes Reales */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-8">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-400"></span>
              <h2 className="text-xl font-bold text-slate-800">Admisión de Cuentas Nuevas</h2>
            </div>
            <span className="bg-amber-100 text-amber-800 text-sm font-semibold px-3 py-1 rounded-full">
              {cuentasPendientes.length} pendientes
            </span>
          </div>
          <p className="text-sm text-slate-500 mb-6">
            Aprueba o rechaza solicitudes de registro antes de dar acceso a la plataforma.
          </p>

          {cargando ? (
            <div className="text-center py-8 text-slate-400">Cargando solicitudes de la base de datos...</div>
          ) : cuentasPendientes.length === 0 ? (
            <div className="text-center py-8 text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              No hay solicitudes de cuentas pendientes.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-xs text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-3">
                    <th className="pb-3 font-semibold">Usuario</th>
                    <th className="pb-3 font-semibold">Correo</th>
                    <th className="pb-3 font-semibold">Rol Solicitado</th>
                    <th className="pb-3 font-semibold">Región</th>
                    <th className="pb-3 font-semibold text-center">Decisión</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {cuentasPendientes.map((cuenta) => (
                    <tr key={cuenta.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-4 font-bold text-slate-800">{cuenta.nombre}</td>
                      <td className="py-4 text-slate-500">{cuenta.email}</td>
                      <td className="py-4">
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-md uppercase ${
                          cuenta.rol?.toLowerCase() === 'docente' 
                            ? 'bg-emerald-100 text-emerald-700' 
                            : 'bg-indigo-100 text-indigo-700'
                        }`}>
                          {cuenta.rol || 'ESTUDIANTE'}
                        </span>
                      </td>
                      <td className="py-4 text-slate-600">{cuenta.region || 'N/A'}</td>
                      <td className="py-4">
                        <div className="flex justify-center gap-3">
                          <button
                            onClick={() => procesarSolicitud(cuenta.id, 'aprobar')}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-4 py-1.5 rounded-lg transition"
                          >
                            Aprobar
                          </button>
                          <button
                            onClick={() => procesarSolicitud(cuenta.id, 'rechazar')}
                            className="border border-rose-200 text-rose-500 hover:bg-rose-50 font-medium px-4 py-1.5 rounded-lg transition"
                          >
                            Rechazar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Historial de Auditoría */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-bold text-slate-800">Registros Recientes de Auditoría</h2>
            <span className="text-xs text-slate-400 font-medium">
              Total: {eventosAuditoria.length} eventos
            </span>
          </div>
          <p className="text-sm text-slate-500 mb-6">
            Seguimiento en tiempo real de eventos del sistema.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-3">
                  <th className="pb-3 font-semibold">ID</th>
                  <th className="pb-3 font-semibold">Usuario</th>
                  <th className="pb-3 font-semibold">Acción / Evento</th>
                  <th className="pb-3 font-semibold">Fecha y Hora</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {eventosAuditoria.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="py-6 text-center text-slate-400">
                      No hay registros de auditoría recientes.
                    </td>
                  </tr>
                ) : (
                  eventosAuditoria.map((log, index) => (
                    <tr key={log.id || index} className="hover:bg-slate-50/80 transition">
                      <td className="py-4 text-slate-400 font-medium">#{log.id || index + 1}</td>
                      <td className="py-4 font-bold text-slate-800">
                        {log.usuario_nombre} {log.usuario_rol ? `(${log.usuario_rol})` : ''}
                      </td>
                      <td className="py-4 text-slate-700">{log.accion}</td>
                      <td className="py-4 text-slate-400 font-mono text-xs">
                        {formatearFecha(log.created_at)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}