import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import { supabase } from '../lib/supabaseClient';
import { obtenerEstudiantesGrupoDocente } from '../features/teacher/docenteService';

export default function PanelDocente() {
  const navigate = useNavigate();

  const [estudiantes, setEstudiantes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorBD, setErrorBD] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [filtroGrupo, setFiltroGrupo] = useState('Todos');

  useEffect(() => {
    obtenerEstudiantes();
  }, []);

  const obtenerEstudiantes = async () => {
    try {
      setCargando(true);
      setErrorBD('');

      // RPC obtener_estudiantes_grupo_docente: ya viene filtrado al grupo
      // del docente autenticado, con el progreso calculado en el servidor.
      const data = await obtenerEstudiantesGrupoDocente();

      const listaFormateada = data.map((item) => ({
        id: item.idestudiante,
        nombre: item.nombre || 'Sin nombre',
        correo: item.correo || '',
        grupo: item.nombregrupo || 'Sin grupo',
        completados: Number(item.minijuegos_completados) || 0,
        totales: Number(item.minijuegos_totales) || 0,
        puntaje: Number(item.puntaje_total) || 0,
        activo: item.activo ?? true,
        ultimaActividad: item.ultima_actividad
          ? new Date(item.ultima_actividad).toLocaleDateString('es-ES')
          : 'Sin actividad',
      }));

      setEstudiantes(listaFormateada);
    } catch (err) {
      console.error('Error al consultar estudiantes del grupo:', err);
      setErrorBD('No se pudo cargar la lista de estudiantes desde Supabase.');
    } finally {
      setCargando(false);
    }
  };

  const handleCerrarSesion = async () => {
    await supabase.auth.signOut();
    navigate('/seleccionAcceso');
  };

  // Grupos reales presentes en los datos (un docente puede tener más de uno)
  const grupos = useMemo(
    () => [...new Set(estudiantes.map((e) => e.grupo))],
    [estudiantes]
  );

  const estudiantesFiltrados = estudiantes.filter((est) => {
    const coincideNombre =
      est.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      est.correo.toLowerCase().includes(busqueda.toLowerCase());
    const coincideGrupo = filtroGrupo === 'Todos' || est.grupo === filtroGrupo;
    return coincideNombre && coincideGrupo;
  });

  const progresoDe = (est) => (est.totales > 0 ? Math.round((est.completados / est.totales) * 100) : 0);

  const totalAlumnas = estudiantes.length;
  const promedioProgreso = totalAlumnas > 0
    ? Math.round(estudiantes.reduce((acc, curr) => acc + progresoDe(curr), 0) / totalAlumnas)
    : 0;
  const completadas = estudiantes.filter((e) => e.totales > 0 && e.completados === e.totales).length;

  return (
    <div className="min-h-screen bg-ada-bg flex flex-col font-body">

      {/* Navbar Exclusivo del Docente */}
      <header className="bg-white border-b border-ada-bg-secondary px-8 py-4 flex justify-between items-center sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-4">
          <img src={logoHorizontal} alt="ADA Logo" className="h-8 w-auto object-contain" />
          <span className="bg-ada-info-bg text-ada-info-text text-xs font-display font-black px-3 py-1 rounded-full uppercase tracking-wider">
            Panel Docente
          </span>
        </div>

        <div className="flex items-center gap-6">
          <button
            onClick={obtenerEstudiantes}
            className="text-xs font-display font-bold text-ada-text-secondary hover:text-ada-teal transition-colors"
          >
            🔄 Recargar
          </button>
          <button
            onClick={handleCerrarSesion}
            className="bg-ada-bg-secondary hover:bg-ada-purple-disabled text-ada-text text-xs font-display font-bold px-5 py-2.5 rounded-xl transition-colors"
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      {/* Contenido Principal */}
      <main className="flex-1 w-full max-w-6xl mx-auto p-6">

        {/* Encabezado */}
        <div className="bg-ada-night rounded-3xl p-8 text-white mb-8 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-64 h-64 bg-ada-teal rounded-full blur-[80px] opacity-20 -z-0"></div>

          <div className="z-10">
            <span className="bg-ada-teal/20 text-ada-teal border border-ada-teal/30 text-xs font-display font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-3 inline-block">
              Gestión Pedagógica
            </span>
            <h1 className="text-3xl font-display font-black tracking-tight text-white mb-2">Seguimiento de Estudiantes</h1>
            <p className="text-ada-bg-secondary text-sm font-medium max-w-xl">
              Consulta en tiempo real el progreso de las alumnas de tu grupo.
            </p>
          </div>
        </div>

        {/* Tarjetas de Métricas */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-3xl p-6 border border-ada-bg-secondary shadow-sm flex items-center gap-5">
            <div className="bg-ada-purple-disabled text-ada-purple p-4 rounded-2xl text-2xl font-black">👩‍🎓</div>
            <div>
              <span className="text-xs font-display font-bold text-ada-text-secondary uppercase tracking-wider">Registradas</span>
              <p className="text-3xl font-display font-black text-ada-text mt-1">{cargando ? '...' : totalAlumnas}</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-ada-bg-secondary shadow-sm flex items-center gap-5">
            <div className="bg-ada-info-bg text-ada-info-text p-4 rounded-2xl text-2xl font-black">📈</div>
            <div>
              <span className="text-xs font-display font-bold text-ada-text-secondary uppercase tracking-wider">Progreso Global</span>
              <p className="text-3xl font-display font-black text-ada-text mt-1">{cargando ? '...' : `${promedioProgreso}%`}</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-ada-bg-secondary shadow-sm flex items-center gap-5">
            <div className="bg-ada-warning-bg text-ada-warning-text p-4 rounded-2xl text-2xl font-black">🏆</div>
            <div>
              <span className="text-xs font-display font-bold text-ada-text-secondary uppercase tracking-wider">Finalizadas</span>
              <p className="text-3xl font-display font-black text-ada-text mt-1">{cargando ? '...' : completadas}</p>
            </div>
          </div>
        </div>

        {errorBD && (
          <div className="mb-6 p-4 rounded-xl bg-ada-error-bg border border-ada-error/20 text-ada-error-text text-sm font-bold shadow-sm">
            ⚠️ {errorBD}
          </div>
        )}

        {/* Tabla de Alumnas */}
        <div className="bg-white rounded-3xl border border-ada-bg-secondary shadow-sm p-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
            <h2 className="text-xl font-display font-black text-ada-text">Alumnas en la plataforma</h2>

            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <input
                type="text"
                placeholder="Buscar por nombre o correo..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="px-5 py-3 rounded-xl border border-ada-bg-secondary text-sm font-medium focus:outline-none focus:border-ada-teal focus:ring-1 focus:ring-ada-teal w-full sm:w-64 bg-ada-bg"
              />

              {grupos.length > 1 && (
                <div className="flex bg-ada-bg-secondary p-1 rounded-xl">
                  {['Todos', ...grupos].map((grupo) => (
                    <button
                      key={grupo}
                      onClick={() => setFiltroGrupo(grupo)}
                      className={`px-4 py-2 rounded-lg text-xs font-display font-bold transition-all ${
                        filtroGrupo === grupo
                          ? 'bg-white text-ada-teal shadow-sm'
                          : 'text-ada-text-secondary hover:text-ada-text'
                      }`}
                    >
                      {grupo}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-ada-bg border-b border-ada-bg-secondary text-ada-text-secondary text-xs font-display uppercase tracking-widest">
                  <th className="py-4 px-6 font-bold rounded-tl-xl">Estudiante</th>
                  <th className="py-4 px-6 font-bold">Grupo</th>
                  <th className="py-4 px-6 font-bold">Progreso</th>
                  <th className="py-4 px-6 font-bold text-center">Minijuegos</th>
                  <th className="py-4 px-6 font-bold">Última actividad</th>
                  <th className="py-4 px-6 font-bold rounded-tr-xl">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ada-bg-secondary font-medium">
                {cargando ? (
                  <tr>
                    <td colSpan="6" className="text-center py-10 text-ada-text-secondary font-bold">
                      <div className="flex justify-center items-center gap-3">
                      <div className="w-5 h-5 border-2 border-ada-teal border-t-transparent rounded-full animate-spin"></div>
                      Cargando estudiantes...
                      </div>
                    </td>
                  </tr>
                ) : estudiantesFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-10 text-ada-text-secondary">
                      {estudiantes.length === 0
                        ? 'Aún no tienes estudiantes asignadas a tu grupo.'
                        : 'No hay estudiantes registradas con esos criterios.'}
                    </td>
                  </tr>
                ) : (
                  estudiantesFiltrados.map((est) => (
                    <tr key={est.id} className="hover:bg-ada-bg transition-colors">
                      <td className="py-5 px-6 font-display font-bold text-ada-text">
                        {est.nombre}
                        {est.correo && (
                          <span className="block text-xs font-body text-ada-text-secondary font-normal mt-0.5">{est.correo}</span>
                        )}
                      </td>
                      <td className="py-5 px-6 text-ada-text-secondary">{est.grupo}</td>
                      <td className="py-5 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-32 bg-ada-bg-secondary h-2.5 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-ada-teal rounded-full transition-all duration-500"
                              style={{ width: `${progresoDe(est)}%` }}
                            ></div>
                          </div>
                          <span className="text-xs font-display font-bold text-ada-text">{progresoDe(est)}%</span>
                        </div>
                      </td>
                      <td className="py-5 px-6 text-center">
                        <span className="bg-ada-info-bg text-ada-info-text font-display font-bold px-3 py-1 rounded-lg text-xs">
                          {est.completados} / {est.totales}
                        </span>
                      </td>
                      <td className="py-5 px-6 text-ada-text-secondary text-xs">{est.ultimaActividad}</td>
                      <td className="py-5 px-6">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-display font-bold inline-block ${
                            est.activo
                              ? 'bg-ada-success-bg text-ada-success-text'
                              : 'bg-ada-error-bg text-ada-error-text'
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
