import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';

export default function Login() {
  const navigate = useNavigate();
  
  // Estados para guardar lo que el usuario escribe
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Función que decide a dónde ir según la contraseña
  const handleLogin = (e) => {
    e.preventDefault(); // Evita que la página se recargue

    // Limpiamos errores previos
    setError('');

    // Lógica de redirección basada en credenciales
    if (usuario === 'estudiante' && password === '1234') {
      navigate('/seleccionGrado');
    } 
    else if (usuario === 'docente' && password === '5678') {
      navigate('/panelDocente');
    } 
    else if (usuario === 'admin' && password === 'admin') {
      navigate('/auditoria');
    } 
    else {
      // Si escriben mal la contraseña, mostramos error
      setError('Usuario o contraseña incorrectos. Intenta de nuevo.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-6">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border-2 border-slate-200 shadow-xl shadow-slate-200/50">
        
        {/* Logo y Encabezado */}
        <div className="flex flex-col items-center mb-8">
          <img src={logoHorizontal} alt="ADA Logo" className="h-12 w-auto mb-6" />
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Iniciar Sesión</h2>
          <p className="text-sm text-slate-500 font-medium mt-1 text-center">
            Ingresa tus credenciales para continuar
          </p>
        </div>

        {/* Formulario */}
        <form onSubmit={handleLogin} className="space-y-5">
          
          {/* Campo Usuario */}
          <div>
            <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
              Usuario
            </label>
            <input 
              type="text" 
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-bold focus:outline-none focus:border-indigo-500 transition-colors"
              placeholder="Ej: estudiante"
              required
            />
          </div>

          {/* Campo Contraseña */}
          <div>
            <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
              Contraseña
            </label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-bold focus:outline-none focus:border-indigo-500 transition-colors"
              placeholder="••••••••"
              required
            />
          </div>

          {/* Mensaje de Error */}
          {error && (
            <div className="bg-red-50 text-red-600 text-xs font-bold p-3 rounded-lg text-center border border-red-200">
              {error}
            </div>
          )}

          {/* Botón de Ingreso */}
          <button 
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3.5 px-4 rounded-xl shadow-md border-b-4 border-indigo-800 active:scale-95 transition-all mt-4"
          >
            Entrar a la Plataforma
          </button>

        </form>

        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          <button 
            onClick={() => navigate('/')} 
            className="text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors"
          >
            ← Volver al inicio
          </button>
        </div>

      </div>
    </div>
  );
}