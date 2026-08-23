import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import { supabase } from '../lib/supabaseClient';

export default function Auditoria() {
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(false);

  // Lista de solicitudes de admisión de cuenta (Docentes/Estudiantes)
  const [solicitudes, setSolicitudes] = useState([
    { id: '1', nombre: 'Prof. Maria Lopez', email: 'maria.lopez@escuela.edu', rol: 'docente', region: 'Jinotega', fecha: '2026-08-21 09:10' },
    { id: '2', nombre: 'Juan Perez', email: 'juan.perez@estudiante.edu', rol: 'estudiante', region: 'Matagalpa', fecha: '2026-08-21 11:30' },
  ]);

  // Historial de registros de actividad del sistema
  const [logs] = useState([
    { id: 1, usuario: 'Rommel (Estudiante)', accion: 'Inicio de sesión exitoso', fecha: '2026-08-21 10:15' },
    { id: 2, usuario: 'Docente Carlos', accion: 'Creación de lección en Unidad 2', fecha: '2026-08-21 09:30' },
    { id: 3, usuario: 'Rommel (Estudiante)', accion: 'Completó minijuego 4.º Grado', fecha: '2026-08-21 08:45' },
    { id: 4, usuario: 'Admin Sistema', accion: 'Actualización de roles de usuario', fecha: '2026-08-20 16:20' }
  ]);

  useEffect(() => {
    cargarSolicitudesSupabase();
  }, []);

  const cargarSolicitudesSupabase = async () => {
    try {
      const { data, error } = await supabase
        .from('perfilusuario')
        .select('*')
        .eq('estado', 'pendiente');

      if (!error && data && data.length > 0) {
        setSolicitudes(data);
      }
    } catch (err) {
      console.log('Cargando solicitudes de admisión en modo local');
    }
  };

  const responderSolicitud = async (id, nuevoEstado) => {
    setCargando(true);
    try {
      await supabase
        .from('perfilusuario')
        .update({ estado: nuevoEstado })
        .eq('id', id);

      setSolicitudes(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      console.error("Error actualizando estado:", err);
      setSolicitudes(prev => prev.filter(item => item.id !== id));
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      
      {/* Navbar Institucional */}
      <header className="bg-slate-900 text-white px-8 py-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <img src={logoHorizontal} alt="ADA Logo" className="h-8 w-auto object-contain brightness-200" />
          <span className="bg-slate-800 text-slate-300 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider border border-slate-700">
            MÓDULO INSTITUCIONAL / AUDITORÍA
          </span>
        </div>
        
        <button 
          onClick={() => navigate('/seleccionAcceso')}
          className="text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-xl transition-all border border-slate-700"
        >
          ← Salir al Inicio
        </button>
      </header>

      {/* Contenido Principal */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-6 md:p-8 space-y-10">
        
        <div className="text-center">
          <h1 className="text-3xl font-black text-slate-800">Panel de Auditoría y Control</h1>
          <p className="text-slate-500 text-sm font-semibold mt-1">
            Gestión de admisión de cuentas y monitoreo de actividad global.
          </p>
        </div>

        {/* 1. SECCIÓN DE ADMISIÓN DE CUENTAS */}
        <section className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-amber-50/30">
            <div>
              <h2 className="font-black text-slate-800 text-lg flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-amber-500 animate-pulse"></span>
                Admisión de Cuentas Nuevas
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Aprueba o rechaza solicitudes de registro antes de dar acceso a la plataforma.
              </p>
            </div>
            <span className="text-xs font-black bg-amber-100 text-amber-900 px-3 py-1 rounded-full border border-amber-200">
              {solicitudes.length} pendientes
            </span>
          </div>

          {solicitudes.length === 0 ? (
            <div className="p-10 text-center text-slate-400 font-bold text-xs uppercase tracking-wider">
              No hay solicitudes pendientes de admisión
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-400 font-bold text-[11px] uppercase tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="py-4 px-6">Usuario</th>
                    <th className="py-4 px-6">Correo</th>
                    <th className="py-4 px-6">Rol Solicitado</th>
                    <th className="py-4 px-6">Región</th>
                    <th className="py-4 px-6 text-center">Decisión</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {solicitudes.map((sol) => (
                    <tr key={sol.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-6 font-bold text-slate-800">{sol.nombre}</td>
                      <td className="py-4 px-6 text-slate-500 text-xs">{sol.email}</td>
                      <td className="py-4 px-6">
                        <span className={`text-[11px] font-black px-2.5 py-1 rounded-lg uppercase ${
                          sol.rol === 'docente' ? 'bg-emerald-100 text-emerald-800' : 'bg-indigo-100 text-indigo-800'
                        }`}>
                          {sol.rol}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-500 text-xs">{sol.region || 'N/A'}</td>
                      <td className="py-4 px-6 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            disabled={cargando}
                            onClick={() => responderSolicitud(sol.id, 'aprobado')}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all shadow-sm active:scale-95"
                          >
                            Aprobar
                          </button>
                          <button
                            disabled={cargando}
                            onClick={() => responderSolicitud(sol.id, 'rechazado')}
                            className="bg-rose-50 hover:bg-rose-100 text-rose-600 font-extrabold text-xs px-4 py-2 rounded-xl transition-all border border-rose-200 active:scale-95"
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

        {/* 2. SECCIÓN DE REGISTROS DE ACTIVIDAD */}
        <section className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <div>
              <h2 className="font-extrabold text-slate-800 text-lg">Registros Recientes de Auditoría</h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">Seguimiento en tiempo real de eventos del sistema.</p>
            </div>
            <span className="text-xs font-bold text-slate-400">Total: {logs.length} eventos</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-400 font-bold text-[11px] uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-4 px-6">ID</th>
                  <th className="py-4 px-6">Usuario</th>
                  <th className="py-4 px-6">Acción / Evento</th>
                  <th className="py-4 px-6">Fecha y Hora</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-6 font-bold text-slate-400">#{log.id}</td>
                    <td className="py-4 px-6 font-bold text-slate-800">{log.usuario}</td>
                    <td className="py-4 px-6">{log.accion}</td>
                    <td className="py-4 px-6 text-slate-400 text-xs">{log.fecha}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

      </main>

    </div>
  );
}