import React, { useEffect, useState } from 'react';
import MainLayout from '../components/layout/Mainlayout';
import { obtenerUsuariosPendientes, aprobarUsuario, rechazarUsuario } from '../features/admin/adminService';
import { obtenerGrupos } from '../features/catalog/catalogoService';

export default function PanelAdmin() {
  const [pendientes, setPendientes] = useState([]);
  const [grupos, setGrupos] = useState([]);
  const [seleccionGrupo, setSeleccionGrupo] = useState({});
  const [seleccionColegio, setSeleccionColegio] = useState({});
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(null);
  const [error, setError] = useState('');

  const cargarDatos = async () => {
    setCargando(true);
    setError('');

    const [resultUsuarios, resultGrupos] = await Promise.allSettled([
      obtenerUsuariosPendientes(),
      obtenerGrupos(),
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

    if (errores.length > 0) {
      setError(errores.join(' · '));
    }

    setCargando(false);
  };

  useEffect(() => {
    cargarDatos();
  }, []);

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
    <MainLayout>
      <div className="w-full max-w-5xl mx-auto mt-6">

        <div className="bg-ada-purple rounded-3xl p-8 text-white mb-8 shadow-sm">
          <h1 className="text-3xl font-extrabold mb-2">Panel de Administración</h1>
          <p className="text-ada-purple-disabled">Aprueba las cuentas de estudiantes y docentes pendientes.</p>
        </div>

        {error && (
          <div className="mb-6 bg-ada-error-bg border border-ada-error/20 text-ada-error-text px-4 py-3 rounded-xl text-sm font-bold text-center">
            {error}
          </div>
        )}

        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          {cargando ? (
            <p className="p-6 text-ada-text-secondary text-center">Cargando solicitudes...</p>
          ) : pendientes.length === 0 ? (
            <p className="p-6 text-ada-text-secondary text-center">No hay cuentas pendientes de aprobación.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-ada-text-secondary text-sm uppercase tracking-wider">
                    <th className="p-6 font-bold">Nombre</th>
                    <th className="p-6 font-bold">Tipo</th>
                    <th className="p-6 font-bold">Datos requeridos</th>
                    <th className="p-6 font-bold">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pendientes.map((usuario) => (
                    <tr key={usuario.idusuario} className="hover:bg-slate-50 transition-colors">
                      <td className="p-6 font-bold text-ada-text">{usuario.nombre}</td>
                      <td className="p-6">
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-ada-purple-disabled text-ada-purple">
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
                            className="border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-ada-text focus:outline-none focus:border-ada-purple"
                          >
                            <option value="">Selecciona un grupo</option>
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
                            className="border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-ada-text focus:outline-none focus:border-ada-purple"
                          />
                        )}
                      </td>
                      <td className="p-6">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleAprobar(usuario)}
                            disabled={procesando === usuario.idusuario}
                            className="px-4 py-2 bg-ada-purple hover:bg-ada-purple-hover text-white font-bold text-xs rounded-xl shadow border-b-2 border-ada-purple-pressed transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {procesando === usuario.idusuario ? 'Procesando...' : 'Aprobar'}
                          </button>
                          <button
                            onClick={() => handleRechazar(usuario)}
                            disabled={procesando === usuario.idusuario}
                            className="px-4 py-2 bg-white hover:bg-ada-error-bg text-ada-error border border-ada-error/40 font-bold text-xs rounded-xl transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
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
        </div>

      </div>
    </MainLayout>
  );
}
