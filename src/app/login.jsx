import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import logoAda from '../assets/logo-ada-vertical.svg';
import AuthLayout from '../components/layout/AuthLayout';
import { iniciarSesion, obtenerPerfilUsuario } from '../features/auth/authService';
import { supabase } from '../lib/supabaseClient';

const TITULOS_ACCESO = {
  ESTUDIANTE: 'Acceso Estudiante',
  DOCENTE: 'Acceso Docente',
};

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const rolEsperado = location.state?.rolEsperado; // string, array de strings, o undefined
  const rolesPermitidos = rolEsperado
    ? (Array.isArray(rolEsperado) ? rolEsperado : [rolEsperado])
    : null;

  const tituloAcceso = Array.isArray(rolEsperado)
    ? 'Acceso Institucional'
    : TITULOS_ACCESO[rolEsperado] || 'Iniciar Sesión';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMensaje, setErrorMensaje] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMensaje(null);

    try {
      // 1. Validar usuario y contraseña
      const { data, error } = await iniciarSesion({ email, password });
      if (error) throw error;

      // 2. Buscar el perfil en la base
      const { data: perfil, error: perfilError } = await obtenerPerfilUsuario(data.user.id);
      if (perfilError || !perfil) {
        throw new Error("No se pudo obtener el perfil del usuario.");
      }

      // 3. Validar si la cuenta está activa
      if (perfil.activo === false) {
        await supabase.auth.signOut();
        setErrorMensaje("Tu cuenta está siendo revisada. Espera a que un administrador la active.");
        return;
      }

      // 4. El guardia de seguridad: la puerta por la que entró debe coincidir con su rol real
      if (rolesPermitidos && !rolesPermitidos.includes(perfil.tipousuario)) {
        await supabase.auth.signOut();
        setErrorMensaje('Tus credenciales son correctas, pero esta no es tu puerta de acceso.');
        return;
      }

      // 5. Redirección basada en el rol de la base de datos
      if (perfil.tipousuario === 'ESTUDIANTE') {
        navigate('/seleccionGrado');
      } else if (perfil.tipousuario === 'DOCENTE') {
        navigate('/panelDocente');
      } else if (perfil.tipousuario === 'ADMINISTRADOR') {
        navigate('/panelAdmin');
      } else if (perfil.tipousuario === 'AUDITOR') {
        navigate('/auditoria');
      } else {
        throw new Error("Rol de usuario desconocido.");
      }
    } catch (err) {
      setErrorMensaje(err.message || "Correo o contraseña incorrectos. ¡Inténtalo de nuevo!");
      await supabase.auth.signOut();
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-100 w-full max-w-md">
        

        <div className="text-center mb-8">
          <div className="flex justify-center mb-3">
            <img src={logoAda} alt="Logo ADA" className="h-24 w-auto" />
          </div>
          <p className="text-slate-500 text-sm font-bold">{tituloAcceso}</p>
        </div>

        

        {errorMensaje && (
          <div className="mb-6 bg-ada-error-bg border border-ada-error/20 text-ada-error-text px-4 py-3 rounded-xl text-sm font-bold text-center">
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
              loading ? 'bg-ada-purple/60 cursor-not-allowed' : 'bg-ada-purple hover:bg-ada-purple-hover'
            }`}
          >
            {loading ? 'Iniciando sesión...' : 'Entrar'}
          </button>
        </form>

      </div>
    </AuthLayout>
  );
}
