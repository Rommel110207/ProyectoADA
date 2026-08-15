import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate('/seleccion-grado');
  };
  
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm">
        <h1 className="text-xl font-black text-indigo-700 tracking-tight">ADA</h1>
        <button 
          onClick={() => navigate('/')} 
          className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors"
        >
          ← Volver
        </button>
      </header>

      {/* Login Card */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl p-8 border-2 border-indigo-100 shadow-xl">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-black text-slate-900">Iniciar sesión</h2>
            <p className="text-xs font-extrabold text-indigo-600 uppercase tracking-wide mt-1">
              Acceso como estudiante
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-black text-slate-700 uppercase mb-1">
                Correo o usuario
              </label>
              <input
                type="text"
                required
                placeholder="Escribe tu correo o usuario"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                className="w-full rounded-2xl border-2 border-slate-200 p-3 text-sm font-semibold focus:border-indigo-500 focus:outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-700 uppercase mb-1">
                Contraseña
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl border-2 border-slate-200 p-3 text-sm font-semibold focus:border-indigo-500 focus:outline-none transition-all"
              />
              <div className="text-right mt-1">
                <a href="#forgot" className="text-xs font-bold text-indigo-600 hover:underline">
                  ¿Olvidaste tu contraseña?
                </a>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-base rounded-2xl shadow-md border-b-4 border-indigo-800 transition-active active:scale-95 mt-2"
            >
              Entrar
            </button>
          </form>

          <p className="text-xs text-slate-400 text-center font-medium mt-6">
            ¿Primera vez? <span className="text-slate-600 font-bold">Pide apoyo a tu docente.</span>
          </p>
        </div>
      </main>
    </div>
  );
}