import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import adiIdea from '../assets/adi_idea.svg'; 
import { obtenerGrados } from '../features/catalog/catalogoService';
import { normalizarGrado } from '../utils/grados';

export default function SeleccionGrado() {
  const navigate = useNavigate();
  const [grados, setGrados] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');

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

  const esGradoHabilitado = (grado) => {
    const nombre = String(grado?.nombregrado || '').toLowerCase();
    return /(?:^|\D)(?:4|cuarto|cuarta)(?:\D|$)/.test(nombre)
      || /(?:^|\D)(?:5|quinto|quinta)(?:\D|$)/.test(nombre)
      || /(?:^|\D)(?:6|sexto|sexta)(?:\D|$)/.test(nombre);
  };

  const handleSeleccionarGrado = (grado) => {
    if (!esGradoHabilitado(grado)) {
      setAviso('🛠️ Esta sección estará disponible en próximas actualizaciones.');
      return;
    }

    // Lógica original intacta
    const gradoRuta = normalizarGrado(grado.nombregrado);
    localStorage.setItem('ada_grado', gradoRuta);
    localStorage.setItem('ada_idgrado', String(grado.idgrado));
    navigate(`/ruta-aprendizaje/${gradoRuta || '4to'}`, {
      state: { idGrado: grado.idgrado, nombreGrado: grado.nombregrado },
    });
  };

  return (
    <div className="min-h-screen bg-ada-bg p-6 flex flex-col items-center font-body">
      
      {/* Header */}
      <header className="w-full max-w-5xl flex justify-between items-center py-4 mb-4">
        <img src={logoHorizontal} alt="ADA Logo" className="h-9 w-auto object-contain" />
        <button
          onClick={() => navigate('/')}
          className="text-ada-text-secondary font-display font-bold hover:text-ada-purple text-sm transition-colors"
        >
          ← Cambiar Perfil
        </button>
      </header>

      <main className="w-full max-w-4xl text-center flex flex-col items-center">
        
        {/* Integración del personaje ADA */}
        <div className="mb-6 relative">
          <div className="absolute inset-0 bg-ada-purple/10 rounded-full blur-3xl scale-150 -z-10"></div>
          <img 
            src={adiIdea} 
            alt="ADA tiene una idea" 
            className="w-32 md:w-40 h-auto object-contain drop-shadow-md"
          />
        </div>

        <h2 className="text-3xl font-display font-bold text-ada-text mb-2">
          Selecciona tu grado escolar
        </h2>
        <p className="text-ada-text-secondary mb-10 font-medium max-w-md mx-auto">
          ¡Hola! Elige tu nivel para que podamos configurar tu ruta de aprendizaje ideal.
        </p>

        {cargando && (
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-4 border-ada-purple border-t-transparent rounded-full animate-spin"></div>
            <p className="text-ada-text-secondary font-display font-medium">Cargando grados...</p>
          </div>
        )}

        {aviso && (
          <div role="status" className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-6 py-4 font-bold text-amber-800">
            {aviso}
          </div>
        )}

        {error && (
          <div className="bg-ada-error-bg text-ada-error-text px-6 py-4 rounded-2xl font-bold border border-ada-error/20 inline-block">
            {error}
          </div>
        )}

        {!cargando && !error && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
            {grados.map((grado) => (
              <button
                key={grado.idgrado}
                onClick={() => handleSeleccionarGrado(grado)}
                type="button"
                aria-disabled={!esGradoHabilitado(grado)}
                className={`rounded-3xl p-8 shadow-sm border transition-all flex flex-col items-center justify-between h-52 group ${
                  esGradoHabilitado(grado)
                    ? 'bg-white border-ada-bg-secondary hover:border-ada-purple hover:shadow-md cursor-pointer'
                    : 'opacity-60 cursor-not-allowed select-none bg-gray-100 border-gray-200'
                }`}
              >
                <span className="bg-ada-purple-disabled text-ada-purple font-display font-bold text-xs px-3 py-1 rounded-full uppercase tracking-wider">
                  {grado.niveleducativo}
                </span>
                
                <h3 className="text-2xl font-display font-bold text-ada-text group-hover:text-ada-purple transition-colors">
                  {grado.nombregrado}
                </h3>
                
                <span className="text-xs font-display font-bold text-ada-teal group-hover:text-ada-purple-hover transition-colors">
                  {esGradoHabilitado(grado) ? 'Comenzar ruta →' : '🔒 Próximamente'}
                </span>
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}