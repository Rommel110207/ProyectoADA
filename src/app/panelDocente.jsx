import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import { supabase } from '../lib/supabaseClient';

export default function PanelDocente() {
  const navigate = useNavigate();

  const [estudiantes, setEstudiantes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorBD, setErrorBD] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [filtroGrado, setFiltroGrado] = useState('Todos');

  useEffect(() => {
    obtenerEstudiantes();
  }, []);

  const obtenerEstudiantes = async () => {
    try {
      setCargando(true);
      setErrorBD('');

      // Traer usuarios cuyo rol sea 'ESTUDIANTE' o 'estudiante'
      const { data, error } = await supabase
        .from('perfilusuario')
        .select('*')
        .ilike('tipousuario', 'estudiante');

      if (error) throw error;

      const listaFormateada = (data || []).map((item) => ({
        id: item.idusuario || item.id,
        nombre: item.nombre || item.correo || 'Estudiante sin nombre',
        correo: item.correo || '',
        grado: item.grado || '4.º Grado',
        progreso: item.progreso ?? 0,
        retos: item.retos ?? 0,
        activo: item.activo ?? true,
        fechaRegistro: item.created_at
          ? new Date(item.created_at).toLocaleDateString('es-ES')
          : 'Reciente',
      }));

      setEstudiantes(listaFormateada);
    } catch (err) {
      console.error('Error al consultar estudiantes:', err);
      setErrorBD('No se pudo cargar la lista de estudiantes desde Supabase.');
    } finally {
      setCargando(false);
    }
  };

  const handleCerrarSesion = async () => {
    await supabase.auth.signOut();
    navigate('/seleccionAcceso');
  };

  // Filtrado de alumnas por búsqueda y grado
  const estudiantesFiltrados = estudiantes.filter((est) => {
    const coincideNombre = est.nombre.toLowerCase().includes(busqueda.toLowerCase());
    const coincideGrado = filtroGrado === 'Todos' || est.grado === filtroGrado;
    return coincideNombre && coincideGrado;
  });

  const totalAlumnas = estudiantes.length;
  const promedioProgreso = totalAlumnas > 0
    ? Math.round(estudiantes.reduce((acc, curr) => acc + curr.progreso, 0) / totalAlumnas)
    : 0;
  const completadas = estudiantes.filter((e) => e.progreso === 100).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      
      {/* Navbar Exclusivo del Docente */}
      <header className="bg-white border-b border-slate-200/80 px-8 py-4 flex justify-between items-center sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-4">
          <img src={logoHorizontal} alt="ADA Logo" className="h-8 w-auto object-contain" />
          <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-3 py-1 rounded-full uppercase">
            Panel Docente
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={obtenerEstudiantes} 
            className="text-xs font-bold text-slate-600 hover:text-indigo-600 transition-colors"
          >
            🔄 Recargar
          </button>
          <button
            onClick={handleCerrarSesion}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-4 py-2 rounded-xl transition-colors"
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      {/* Contenido Principal */}
      <main className="flex-1 w-full max-w-6xl mx-auto p-6">
        
        {/* Encabezado */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-900 rounded-3xl p-8 text-white mb-8 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2 inline-block">
              Gestión Pedagógica
            </span>
            <h1 className="text-3xl font-black tracking-tight">Seguimiento de Estudiantes</h1>
            <p className="text-indigo-200 text-sm mt-1 max-w-xl">
              Consulta en tiempo real el progreso de las alumnas registradas en la base de datos.
            </p>
          </div>
        </div>

        {/* Tarjetas de Métricas */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex items-center gap-4">
            <div className="bg-indigo-50 text-indigo-600 p-4 rounded-2xl text-2xl font-black">👩‍🎓</div>
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Estudiantes Registradas</span>
              <p className="text-2xl font-black text-slate-800">{cargando ? '...' : totalAlumnas}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex items-center gap-4">
            <div className="bg-emerald-50 text-emerald-600 p-4 rounded-2xl text-2xl font-black">📈</div>
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Promedio de Progreso</span>
              <p className="text-2xl font-black text-slate-800">{cargando ? '...' : `${promedioProgreso}%`}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex items-center gap-4">
            <div className="bg-amber-50 text-amber-600 p-4 rounded-2xl text-2xl font-black">🏆</div>
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Módulos Finalizados</span>
              <p className="text-2xl font-black text-slate-800">{cargando ? '...' : completadas}</p>
            </div>
          </div>
        </div>

        {errorBD && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-bold">
            ⚠️ {errorBD}
          </div>
        )}

        {/* Tabla de Alumnas */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
            <h2 className="text-xl font-extrabold text-slate-800">Alumnas en la plataforma</h2>
            
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <input
                type="text"
                placeholder="Buscar por nombre..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:border-indigo-500 w-full sm:w-64"
              />

              <div className="flex bg-slate-100 p-1 rounded-xl">
                {['Todos', '4.º Grado', '5.º Grado', '6.º Grado'].map((grado) => (
                  <button
                    key={grado}
                    onClick={() => setFiltroGrado(grado)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      filtroGrado === grado
                        ? 'bg-white text-indigo-900 shadow-sm'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {grado === 'Todos' ? 'Todos' : grado.replace(' Grado', '')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-400 text-xs uppercase tracking-wider">
                  <th className="py-4 px-6 font-extrabold">Estudiante</th>
                  <th className="py-4 px-6 font-extrabold">Grado</th>
                  <th className="py-4 px-6 font-extrabold">Progreso General</th>
                  <th className="py-4 px-6 font-extrabold text-center">Retos</th>
                  <th className="py-4 px-6 font-extrabold">Registro</th>
                  <th className="py-4 px-6 font-extrabold">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {cargando ? (
                  <tr>
                    <td colSpan="6" className="text-center py-8 text-slate-400 font-bold">
                      Cargando lista de estudiantes...
                    </td>
                  </tr>
                ) : estudiantesFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-8 text-slate-400">
                      No hay estudiantes registradas con esos criterios.
                    </td>
                  </tr>
                ) : (
                  estudiantesFiltrados.map((est) => (
                    <tr key={est.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-6 font-bold text-slate-800">
                        {est.nombre}
                        {est.correo && (
                          <span className="block text-xs text-slate-400 font-normal">{est.correo}</span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-slate-500">{est.grado}</td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-32 bg-slate-100 h-2.5 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                              style={{ width: `${est.progreso}%` }}
                            ></div>
                          </div>
                          <span className="text-xs font-bold text-slate-700">{est.progreso}%</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className="bg-indigo-50 text-indigo-700 font-bold px-2.5 py-1 rounded-lg text-xs">
                          {est.retos} completados
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-400 text-xs">{est.fechaRegistro}</td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold inline-block ${
                            est.activo
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {est.activo ? 'Activa' : 'Inactiva'}
                        </span>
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