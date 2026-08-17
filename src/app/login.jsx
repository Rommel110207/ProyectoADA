import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../components/layout/AuthLayout';


import { iniciarSesion } from '../features/auth/authService'; 

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [errorMensaje, setErrorMensaje] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMensaje(null);

    // Llamada real al Supabase de tu amigo
    const { data, error } = await iniciarSesion({ email, password });

    setLoading(false);

    if (error) {
      setErrorMensaje("Correo o contraseña incorrectos. ¡Inténtalo de nuevo!");
    } else {
      navigate('/seleccionGrado'); 
    }
  };

  return (
    <AuthLayout>
      <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-100 w-full max-w-md">
        
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-ada-purple mb-2">ADA</h1>
          <p className="text-slate-500 text-sm font-bold">Tu voz, tu poder, tus derechos.</p>
        </div>

        {errorMensaje && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm font-bold text-center">
            {errorMensaje}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Correo Electrónico</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ejemplo@correo.com"
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-ada-purple focus:border-transparent transition-all bg-slate-50 text-slate-700"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-ada-purple focus:border-transparent transition-all bg-slate-50 text-slate-700"
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className={`w-full text-white font-bold py-3 md:py-4 rounded-full transition-colors shadow-sm mt-4 ${
              loading ? 'bg-indigo-400 cursor-not-allowed' : 'bg-ada-purple hover:bg-indigo-700'
            }`}
          >
            {loading ? 'Iniciando sesión...' : 'Entrar'}
          </button>
        </form>

      </div>
    </AuthLayout>
  );
}