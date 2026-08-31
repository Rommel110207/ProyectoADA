import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import { obtenerGrados } from '../features/catalog/catalogoService';

export default function SeleccionGrado() {
  const navigate = useNavigate();
  const [grados, setGrados] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const cargarGrados = async () => {
      try {
        const data = await obtenerGrados();
        setGrados(data);
      } catch (err) {
        setError(err.message || 'No se pudieron cargar los grados.');
      } finally {
        setCargando(false);
      }
    };

    cargarGrados();
  }, []);

  const handleSeleccionarGrado = (grado) => {
    // Guardamos la selección en localStorage para que RutaAprendizaje.jsx
    // pueda recuperarla aunque se recargue la página directamente ahí.
    localStorage.setItem('ada_grado', grado.nombregrado);
    localStorage.setItem('ada_idgrado', String(grado.idgrado));
    navigate('/rutaAprendizaje', {
      state: { idGrado: grado.idgrado, nombreGrado: grado.nombregrado },
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 flex flex-col items-center font-sans">
      <header className="w-full max-w-5xl flex justify-between items-center py-4 mb-8">
        <img src={logoHorizontal} alt="ADA Logo" className="h-9 w-auto object-contain" />
        <button
          onClick={() => navigate('/')}
          className="text-slate-500 font-bold hover:text-indigo-600 text-sm transition-colors"
        >
          ← Cambiar Perfil
        </button>
      </header>

      <main className="w-full max-w-4xl text-center">
        <h2 className="text-3xl font-extrabold text-slate-800 mb-2">Selecciona tu grado escolar</h2>
        <p className="text-slate-500 mb-10 font-medium">Elige tu nivel para comenzar tu ruta de aprendizaje</p>

        {cargando && (
          <p className="text-slate-500 font-medium">Cargando grados...</p>
        )}

        {error && (
          <p className="text-rose-600 font-bold">{error}</p>
        )}

        {!cargando && !error && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {grados.map((grado) => (
              <div
                key={grado.idgrado}
                onClick={() => handleSeleccionarGrado(grado)}
                className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200/80 hover:border-indigo-400 hover:shadow-md transition-all cursor-pointer flex flex-col items-center justify-between h-52 group"
              >
                <span className="bg-indigo-50 text-indigo-600 font-bold text-xs px-3 py-1 rounded-full uppercase tracking-wider">
                  {grado.niveleducativo}
                </span>
                <h3 className="text-2xl font-black text-slate-800 group-hover:text-indigo-600 transition-colors">
                  {grado.nombregrado}
                </h3>
                <span className="text-xs text-indigo-500 font-bold">Comenzar ruta →</span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
