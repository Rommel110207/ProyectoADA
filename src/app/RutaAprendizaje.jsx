import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { obtenerUnidadesPorGrado } from '../features/catalog/catalogoService';

export default function RutaAprendizaje() {
  const navigate = useNavigate();
  const location = useLocation();
  const { idGrado, nombreGrado } = location.state || {};

  const [unidades, setUnidades] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!idGrado) {
      setError('No se seleccionó ningún grado. Vuelve a elegir uno.');
      setCargando(false);
      return;
    }

    const cargarUnidades = async () => {
      try {
        const data = await obtenerUnidadesPorGrado(idGrado);
        setUnidades(data);
      } catch (err) {
        setError(err.message || 'No se pudieron cargar las unidades.');
      } finally {
        setCargando(false);
      }
    };

    cargarUnidades();
  }, [idGrado]);

  const handleVerUnidad = (unidad) => {
    navigate('/contenido-educativo', {
      state: { idUnidad: unidad.idunidad, tituloUnidad: unidad.titulo, idGrado, nombreGrado },
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm">
        <h1 className="text-xl font-black text-indigo-700 tracking-tight">ADA</h1>
        <div className="flex gap-4 text-sm font-bold">
          <button onClick={() => navigate('/seleccionGrado')} className="text-slate-600 hover:text-indigo-600">Inicio</button>
          <button onClick={() => navigate('/perfil')} className="text-slate-600 hover:text-indigo-600">Perfil</button>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto p-6">
        <div className="mb-6">
          <h2 className="text-3xl font-black text-slate-900">Mi ruta de aprendizaje</h2>
          {nombreGrado && (
            <p className="text-slate-500 text-sm font-medium mt-1">{nombreGrado} · Derechos y Dignidad de la Mujer</p>
          )}
        </div>

        {cargando && (
          <p className="text-slate-500 font-medium">Cargando unidades...</p>
        )}

        {error && (
          <p className="text-ada-error-text font-bold">{error}</p>
        )}

        {!cargando && !error && unidades.length === 0 && (
          <p className="text-slate-500 font-medium">Este grado todavía no tiene unidades publicadas.</p>
        )}

        {!cargando && !error && unidades.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-lg font-black text-slate-800">Selecciona una unidad</h3>

              {unidades.map((unidad) => (
                <div
                  key={unidad.idunidad}
                  className="bg-white p-5 rounded-3xl border-2 border-indigo-200 shadow-sm flex items-center justify-between"
                >
                  <div>
                    <span className="text-xs font-black text-indigo-600 uppercase">Unidad {unidad.orden}</span>
                    <h4 className="text-lg font-black text-slate-900">{unidad.titulo}</h4>
                  </div>
                  <button
                    onClick={() => handleVerUnidad(unidad)}
                    className="px-6 py-2.5 bg-indigo-600 text-white font-black rounded-xl shadow border-b-4 border-indigo-800 hover:bg-indigo-700 transition-all active:scale-95"
                  >
                    Ver unidad
                  </button>
                </div>
              ))}
            </div>

            <div className="bg-white p-6 rounded-3xl border-2 border-indigo-100 shadow-lg flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-black text-slate-900 mb-4">Tu avance</h3>
                <div className="bg-indigo-50 rounded-2xl p-6 text-center border border-indigo-100 mb-4">
                  <span className="text-4xl">📊</span>
                  <p className="text-xs font-bold text-indigo-700 mt-2">{unidades.length} unidad(es) disponibles</p>
                </div>
              </div>

              <button onClick={() => navigate('/perfil')} className="mt-6 w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black rounded-xl text-sm transition-colors">
                Ver perfil completo
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
