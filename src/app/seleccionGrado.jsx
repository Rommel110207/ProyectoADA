import React from 'react';
import { useNavigate } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';

export default function SeleccionGrado() {
  const navigate = useNavigate();

  const grados = [
    { id: '4to', nombre: '4.º Grado', nivel: 'PRIMARIA' },
    { id: '5to', nombre: '5.º Grado', nivel: 'PRIMARIA' },
    { id: '6to', nombre: '6.º Grado', nivel: 'PRIMARIA' },
  ];

  const handleSeleccionarGrado = (nombreGrado) => {
    // Guardamos la selección para mostrarla en el perfil
    localStorage.setItem('ada_grado', nombreGrado);
    navigate('/rutaAprendizaje');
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {grados.map((grado) => (
            <div 
              key={grado.id}
              onClick={() => handleSeleccionarGrado(grado.nombre)}
              className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200/80 hover:border-indigo-400 hover:shadow-md transition-all cursor-pointer flex flex-col items-center justify-between h-52 group"
            >
              <span className="bg-indigo-50 text-indigo-600 font-bold text-xs px-3 py-1 rounded-full uppercase tracking-wider">
                {grado.nivel}
              </span>
              <h3 className="text-2xl font-black text-slate-800 group-hover:text-indigo-600 transition-colors">
                {grado.nombre}
              </h3>
              <span className="text-xs text-indigo-500 font-bold">Comenzar ruta →</span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}