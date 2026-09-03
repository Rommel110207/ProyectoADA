import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import {
  obtenerUsuariosPendientes,
  aprobarUsuario,
  rechazarUsuario,
  obtenerDocentesAprobados,
  obtenerGruposConDocente,
  crearGrupo,
} from '../features/admin/adminService';
import { obtenerGrupos, obtenerGrados } from '../features/catalog/catalogoService';
import { supabase } from '../lib/supabaseClient'; // Importado para el mini-perfil y cerrar sesión

export default function PanelAdmin() {
  const navigate = useNavigate();

  const [pendientes, setPendientes] = useState([]);
  const [grupos, setGrupos] = useState([]);
  const [seleccionGrupo, setSeleccionGrupo] = useState({});
  const [seleccionColegio, setSeleccionColegio] = useState({});
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(null);
  const [error, setError] = useState('');

  // Estado para "Grupos y Docentes"
  const [grados, setGrados] = useState([]);
  const [docentes, setDocentes] = useState([]);
  const [gruposConDocente, setGruposConDocente] = useState([]);
  const [formGrupo, setFormGrupo] = useState({ idGrado: '', nombre: '', idDocente: '' });
  const [creandoGrupo, setCreandoGrupo] = useState(false);
  const [errorGrupo, setErrorGrupo] = useState('');

  // Estado para el mini-perfil del Admin
  const [adminCorreo, setAdminCorreo] = useState('');

  const cargarDatos = async () => {
    setCargando(true);
    setError('');

    // Obtener sesión actual para el mini-perfil
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      setAdminCorreo(user.email || 'Admin');
    }

    const [resultUsuarios, resultGrupos, resultGrados, resultDocentes, resultGruposDocente] = await Promise.allSettled([
      obtenerUsuariosPendientes(),
      obtenerGrupos(),
      obtenerGrados(),
      obtenerDocentesAprobados(),
      obtenerGruposConDocente(),
    ]);

    const errores = [];

    if (resultUsuarios.status === 'fulfilled') {
      setPendientes(resultUsuarios.value);
    } else {
      errores.push(`Usuarios pendientes: ${resultUsuarios.reason.message}`);
    }

    if (resultGrupos.status === 'fulfilled') {
      setGrupos(resultGrupos.value);
    } else {
      errores.push(`Grupos: ${resultGrupos.reason.message}`);
    }

    if (resultGrados.status === 'fulfilled') {
      setGrados(resultGrados.value);
    } else {
      errores.push(`Grados: ${resultGrados.reason.message}`);
    }

    if (resultDocentes.status === 'fulfilled') {
      setDocentes(resultDocentes.value);
    } else {
      errores.push(`Docentes: ${resultDocentes.reason.message}`);
    }

    if (resultGruposDocente.status === 'fulfilled') {
      setGruposConDocente(resultGruposDocente.value);
    } else {
      errores.push(`Grupos/Docentes: ${resultGruposDocente.reason.message}`);
    }

    if (errores.length > 0) {
      setError(errores.join(' · '));
    }

    setCargando(false);
  };

  const handleCrearGrupo = async (e) => {
    e.preventDefault();
    setErrorGrupo('');

    if (!formGrupo.idGrado || !formGrupo.nombre.trim() || !formGrupo.idDocente) {
      setErrorGrupo('Completa grado, nombre del grupo y docente.');
      return;
    }

    setCreandoGrupo(true);
    try {
      const nuevoGrupo = await crearGrupo({
        nombre: formGrupo.nombre.trim(),
        idGrado: Number(formGrupo.idGrado),
        idDocente: Number(formGrupo.idDocente),
      });
      setGruposConDocente((prev) => [...prev, nuevoGrupo]);
      setGrupos((prev) => [...prev, { idgrupo: nuevoGrupo.idgrupo, nombre: nuevoGrupo.nombre }]);
      setFormGrupo({ idGrado: '', nombre: '', idDocente: '' });
    } catch (err) {
      setErrorGrupo(err.message || 'No se pudo crear el grupo.');
    } finally {
      setCreandoGrupo(false);
    }
  };

  const nombreDocente = (idDocente) => docentes.find((d) => d.iddocente === idDocente)?.nombre || 'Sin asignar';
  const nombreGrado = (idGrado) => grados.find((g) => g.idgrado === idGrado)?.nombregrado || `Grado ${idGrado}`;

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleCerrarSesion = async () => {
    await supabase.auth.signOut();
    navigate('/seleccionAcceso'); // Ajusta esta ruta si tu login se llama distinto
  };

  const handleAprobar = async (usuario) => {
    setError('');
    setProcesando(usuario.idusuario);
    try {
      if (usuario.tipousuario === 'ESTUDIANTE') {
        const idGrupo = seleccionGrupo[usuario.idusuario];
        if (!idGrupo) {
          throw new Error('Selecciona un grupo antes de aprobar.');
        }
        await aprobarUsuario(usuario.idusuario, 'ESTUDIANTE', { idGrupo: Number(idGrupo) });
      } else {
        const colegio = seleccionColegio[usuario.idusuario] || '';
        await aprobarUsuario(usuario.idusuario, 'DOCENTE', { colegio });
      }
      setPendientes((prev) => prev.filter((u) => u.idusuario !== usuario.idusuario));
    } catch (err) {
      setError(err.message || 'No se pudo aprobar el usuario.');
    } finally {
      setProcesando(null);
    }
  };

  const handleRechazar = async (usuario) => {
    if (!window.confirm(`¿Rechazar la solicitud de ${usuario.nombre}? Esta acción no se puede deshacer.`)) {
      return;
    }
    setError('');
    setProcesando(usuario.idusuario);
    try {
      await rechazarUsuario(usuario.idusuario);
      setPendientes((prev) => prev.filter((u) => u.idusuario !== usuario.idusuario));
    } catch (err) {
      setError(err.message || 'No se pudo rechazar el usuario.');
    } finally {
      setProcesando(null);
    }
  };

  return (
    <div className="min-h-screen bg-ada-bg flex flex-col font-body">
      
      {/* Header independiente para el Admin con Perfil y Logout */}
      <header className="bg-white border-b border-ada-bg-secondary px-8 py-4 flex justify-between items-center sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-4">
          <img src={logoHorizontal} alt="ADA Logo" className="h-8 w-auto object-contain" />
          <span className="bg-ada-night text-white text-xs font-display font-bold px-3 py-1 rounded-full uppercase tracking-wider hidden sm:inline-block">
            SuperAdmin
          </span>
        </div>

        <div className="flex items-center gap-6">
          {/* Mini-perfilito */}
          <div className="hidden md:flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-ada-purple-disabled text-ada-purple flex items-center justify-center font-bold font-display text-sm">
              {adminCorreo ? adminCorreo.charAt(0).toUpperCase() : 'A'}
            </div>
            <span className="text-sm font-display font-bold text-ada-text">
              {adminCorreo || 'Cargando...'}
            </span>
          </div>

          <button
            onClick={handleCerrarSesion}
            className="bg-ada-bg-secondary hover:bg-ada-error-bg hover:text-ada-error text-ada-text text-xs font-display font-bold px-5 py-2.5 rounded-xl transition-colors"
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto p-6 mt-4">
        
        {/* Banner principal */}
        <div className="bg-ada-night rounded-3xl p-8 text-white mb-8 shadow-md relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-ada-purple rounded-full blur-[80px] opacity-30 -z-0"></div>
          
          <div className="relative z-10">
            <h1 className="text-3xl font-display font-black mb-2">Panel de Administración</h1>
            <p className="text-ada-bg-secondary font-medium">Aprueba o rechaza las cuentas de estudiantes y docentes pendientes.</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-ada-error-bg border border-ada-error/20 text-ada-error-text px-4 py-3 rounded-xl text-sm font-bold shadow-sm">
            ⚠️ {error}
          </div>
        )}

        {/* Contenedor de la tabla */}
        <div className="bg-white rounded-3xl shadow-sm border border-ada-bg-secondary overflow-hidden">
          {cargando ? (
            <div className="p-12 flex flex-col items-center justify-center gap-3">
              <div className="w-8 h-8 border-4 border-ada-purple border-t-transparent rounded-full animate-spin"></div>
              <p className="text-ada-text-secondary font-display font-bold">Cargando solicitudes...</p>
            </div>
          ) : pendientes.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-ada-text-secondary font-display font-bold text-lg">No hay cuentas pendientes de aprobación.</p>
              <p className="text-ada-text-secondary/70 text-sm mt-1">Todo está al día.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-ada-bg border-b border-ada-bg-secondary text-ada-text-secondary text-xs font-display uppercase tracking-widest">
                    <th className="p-6 font-bold">Nombre</th>
                    <th className="p-6 font-bold">Tipo</th>
                    <th className="p-6 font-bold">Datos requeridos</th>
                    <th className="p-6 font-bold text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ada-bg-secondary">
                  {pendientes.map((usuario) => (
                    <tr key={usuario.idusuario} className="hover:bg-ada-bg transition-colors">
                      <td className="p-6 font-display font-bold text-ada-text">{usuario.nombre}</td>
                      <td className="p-6">
                        <span className="px-3 py-1 rounded-full text-xs font-display font-bold bg-ada-purple-disabled text-ada-purple tracking-widest">
                          {usuario.tipousuario}
                        </span>
                      </td>
                      <td className="p-6">
                        {usuario.tipousuario === 'ESTUDIANTE' ? (
                          <select
                            value={seleccionGrupo[usuario.idusuario] || ''}
                            onChange={(e) =>
                              setSeleccionGrupo((prev) => ({ ...prev, [usuario.idusuario]: e.target.value }))
                            }
                            className="w-full md:w-64 border border-ada-bg-secondary rounded-xl px-4 py-2.5 text-sm font-medium text-ada-text bg-white focus:outline-none focus:border-ada-purple focus:ring-1 focus:ring-ada-purple transition-all"
                          >
                            <option value="">Selecciona un grupo...</option>
                            {grupos.map((grupo) => (
                              <option key={grupo.idgrupo} value={grupo.idgrupo}>
                                {grupo.nombre}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            value={seleccionColegio[usuario.idusuario] || ''}
                            onChange={(e) =>
                              setSeleccionColegio((prev) => ({ ...prev, [usuario.idusuario]: e.target.value }))
                            }
                            placeholder="Colegio (opcional)"
                            className="w-full md:w-64 border border-ada-bg-secondary rounded-xl px-4 py-2.5 text-sm font-medium text-ada-text bg-white focus:outline-none focus:border-ada-purple focus:ring-1 focus:ring-ada-purple transition-all"
                          />
                        )}
                      </td>
                      <td className="p-6">
                        <div className="flex justify-end gap-3">
                          <button
                            onClick={() => handleRechazar(usuario)}
                            disabled={procesando === usuario.idusuario}
                            className="px-5 py-2.5 bg-white hover:bg-ada-error-bg text-ada-error font-display font-bold text-xs rounded-xl border border-ada-error/30 transition-all focus:ring-2 focus:ring-ada-error/50 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Rechazar
                          </button>
                          <button
                            onClick={() => handleAprobar(usuario)}
                            disabled={procesando === usuario.idusuario}
                            className="px-5 py-2.5 bg-ada-purple hover:bg-ada-purple-hover active:bg-ada-purple-pressed text-white font-display font-bold text-xs rounded-xl shadow-sm transition-all focus:ring-2 focus:ring-ada-purple-light disabled:opacity-50 disabled:cursor-not-allowed min-w-[100px]"
                          >
                            {procesando === usuario.idusuario ? '...' : 'Aprobar'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Grupos y Docentes: crear/asignar un grupo (grado + nombre) a un docente ya aprobado */}
        <div className="mt-8 bg-white rounded-3xl shadow-sm border border-ada-bg-secondary p-8">
          <h2 className="text-xl font-display font-black text-ada-text mb-1">Grupos y Docentes</h2>
          <p className="text-sm text-ada-text-secondary font-medium mb-6">
            Un docente aprobado no ve estudiantes hasta que tenga un grupo asignado. Créalo aquí.
          </p>

          {errorGrupo && (
            <div className="mb-4 bg-ada-error-bg border border-ada-error/20 text-ada-error-text px-4 py-3 rounded-xl text-sm font-bold">
              ⚠️ {errorGrupo}
            </div>
          )}

          <form onSubmit={handleCrearGrupo} className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-8">
            <select
              value={formGrupo.idGrado}
              onChange={(e) => setFormGrupo((prev) => ({ ...prev, idGrado: e.target.value }))}
              className="border border-ada-bg-secondary rounded-xl px-4 py-2.5 text-sm font-medium text-ada-text bg-white focus:outline-none focus:border-ada-purple focus:ring-1 focus:ring-ada-purple"
            >
              <option value="">Grado...</option>
              {grados.map((g) => (
                <option key={g.idgrado} value={g.idgrado}>{g.nombregrado}</option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Nombre del grupo (ej. Sexto B)"
              value={formGrupo.nombre}
              onChange={(e) => setFormGrupo((prev) => ({ ...prev, nombre: e.target.value }))}
              className="border border-ada-bg-secondary rounded-xl px-4 py-2.5 text-sm font-medium text-ada-text bg-white focus:outline-none focus:border-ada-purple focus:ring-1 focus:ring-ada-purple"
            />

            <select
              value={formGrupo.idDocente}
              onChange={(e) => setFormGrupo((prev) => ({ ...prev, idDocente: e.target.value }))}
              className="border border-ada-bg-secondary rounded-xl px-4 py-2.5 text-sm font-medium text-ada-text bg-white focus:outline-none focus:border-ada-purple focus:ring-1 focus:ring-ada-purple"
            >
              <option value="">Docente...</option>
              {docentes.map((d) => (
                <option key={d.iddocente} value={d.iddocente}>{d.nombre} — {d.correo}</option>
              ))}
            </select>

            <button
              type="submit"
              disabled={creandoGrupo}
              className="bg-ada-purple hover:bg-ada-purple-hover active:bg-ada-purple-pressed text-white font-display font-bold text-sm rounded-xl shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {creandoGrupo ? 'Creando...' : 'Crear grupo'}
            </button>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-ada-bg border-b border-ada-bg-secondary text-ada-text-secondary text-xs font-display uppercase tracking-widest">
                  <th className="p-4 font-bold">Grupo</th>
                  <th className="p-4 font-bold">Grado</th>
                  <th className="p-4 font-bold">Docente</th>
                  <th className="p-4 font-bold">Código</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ada-bg-secondary">
                {gruposConDocente.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="p-6 text-center text-ada-text-secondary">
                      Aún no hay grupos creados.
                    </td>
                  </tr>
                ) : (
                  gruposConDocente.map((g) => (
                    <tr key={g.idgrupo}>
                      <td className="p-4 font-display font-bold text-ada-text">{g.nombre}</td>
                      <td className="p-4 text-ada-text-secondary">{nombreGrado(g.idgrado)}</td>
                      <td className="p-4 text-ada-text-secondary">
                        {g.iddocente ? (
                          nombreDocente(g.iddocente)
                        ) : (
                          <span className="text-ada-warning-text font-bold">Sin asignar</span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className="font-mono text-xs bg-ada-bg-secondary text-ada-purple px-2 py-1 rounded-lg">
                          {g.codigoacceso || '—'}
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