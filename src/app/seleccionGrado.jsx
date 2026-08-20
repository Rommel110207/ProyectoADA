import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import { obtenerGrados } from '../features/catalog/catalogoService';

const COLORES_POR_NIVEL = {
  PRIMARIA: { borde: 'border-indigo-200 hover:border-indigo-500', badge: 'bg-indigo-100 text-indigo-700' },
  SECUNDARIA: { borde: 'border-purple-200 hover:border-purple-500', badge: 'bg-purple-100 text-purple-700' },
};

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

  const handleSeleccionar = (grado) => {
    navigate('/rutaAprendizaje', {
      state: { idGrado: grado.idgrado, nombreGrado: grado.nombregrado },
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col justify-between">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-xs">
        <img src={logoHorizontal} alt="ADA Logo" className="h-9 w-auto object-contain" />
        <button
          onClick={() => navigate('/')}
          className="text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors"
        >
          ← Cambiar Perfil
        </button>
      </header>

      {/* Contenido principal */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-10 flex flex-col justify-center">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-black text-slate-900 tracking-tight mt-3">
            Selecciona tu grado escolar
          </h2>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Elige tu nivel para comenzar tu ruta de aprendizaje
          </p>
        </div>

        {cargando && (
          <p className="text-center text-slate-500 font-medium">Cargando grados...</p>
        )}

        {error && (
          <p className="text-center text-ada-error-text font-bold">{error}</p>
        )}

        {!cargando && !error && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {grados.map((g) => {
              const colores = COLORES_POR_NIVEL[g.niveleducativo] || COLORES_POR_NIVEL.PRIMARIA;
              return (
                <div
                  key={g.idgrado}
                  onClick={() => handleSeleccionar(g)}
                  className={`bg-white rounded-3xl p-6 border-2 ${colores.borde} shadow-lg shadow-slate-200/50 hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer group active:scale-95`}
                >
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider ${colores.badge}`}>
                        {g.niveleducativo}
                      </span>
                    </div>

                    <h3 className="text-2xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                      {g.nombregrado}
                    </h3>
                  </div>

                  <div className="space-y-2 border-t border-slate-100 pt-4">
                    <p className="text-[10px] text-slate-400 font-bold text-right mt-1">
                      Nueva partida
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <footer className="py-4 text-center text-xs text-slate-400 font-medium bg-white border-t border-slate-200">
        ADA · Cobertura Curricular 4.º a 11.º Grado
      </footer>
    </div>
  );
}
