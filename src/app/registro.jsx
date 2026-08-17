import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import { registrarUsuario } from '../features/auth/authService';

export default function Registro() {
    const navigate = useNavigate();

    const [nombre, setNombre] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [tipoSolicitado, setTipoSolicitado] = useState('ESTUDIANTE');
    const [error, setError] = useState('');
    const [exito, setExito] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const { error } = await registrarUsuario({ email, password, nombre, tipoSolicitado });

        if (error) {
            setError(error.message);
            return;
        }

        setExito(true);
    };

    if (exito) {
        return (
            <div className="min-h-screen bg-ada-bg flex flex-col justify-center items-center p-6">
            <div className="max-w-md w-full bg-white rounded-3xl p-8 border-2 border-slate-200 shadow-xl shadow-slate-200/50 text-center">
            <h2 className="text-2xl font-black text-ada-text tracking-tight mb-4">¡Cuenta creada!</h2>
            
            <p className="text-sm text-ada-text-secondary font-medium">
                Un administrador debe aprobar tu acceso antes de que puedas ingresar. Te avisaremos cuando esté listo.
            </p>

            <button
                onClick={() => navigate('/login')}
                className="mt-6 w-full bg-ada-purple hover:bg-ada-purple-hover text-white font-black py-3 px-4 rounded-xl shadow-md border-b-4 border-ada-purple-pressed active:scale-95 transition-all"
            >
            Ir a iniciar sesión
            </button>
            </div>
            </div>
        );
    }

  return (
    <div className="min-h-screen bg-ada-bg flex flex-col justify-center items-center p-6">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border-2 border-slate-200 shadow-xl shadow-slate-200/50">

        <div className="flex flex-col items-center mb-8">
          <img src={logoHorizontal} alt="ADA Logo" className="h-12 w-auto mb-6" />
          <h2 className="text-2xl font-black text-ada-text tracking-tight">Crear cuenta</h2>
          <p className="text-sm text-ada-text-secondary font-medium mt-1 text-center">
            Regístrate para empezar
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="block text-xs font-black text-ada-text uppercase tracking-wider mb-2">
              Nombre completo
            </label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 text-ada-text font-bold focus:outline-none focus:border-ada-purple transition-colors"
              placeholder="Tu nombre"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-black text-ada-text uppercase tracking-wider mb-2">
              Correo
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 text-ada-text font-bold focus:outline-none focus:border-ada-purple transition-colors"
              placeholder="tucorreo@ejemplo.com"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-black text-ada-text uppercase tracking-wider mb-2">
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 text-ada-text font-bold focus:outline-none focus:border-ada-purple transition-colors"
              placeholder="••••••••"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-black text-ada-text uppercase tracking-wider mb-2">
              Soy
            </label>
            <select
              value={tipoSolicitado}
              onChange={(e) => setTipoSolicitado(e.target.value)}
              className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 text-ada-text font-bold focus:outline-none focus:border-ada-purple transition-colors"
            >
              <option value="ESTUDIANTE">Estudiante</option>
              <option value="DOCENTE">Docente</option>
            </select>
          </div>

          {error && (
            <div className="bg-ada-error-bg text-ada-error-text text-xs font-bold p-3 rounded-lg text-center border border-ada-error/20">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-ada-purple hover:bg-ada-purple-hover text-white font-black py-3.5 px-4 rounded-xl shadow-md border-b-4 border-ada-purple-pressed active:scale-95 transition-all mt-4"
          >
            Registrarme
          </button>

        </form>

        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          <button
            onClick={() => navigate('/login')}
            className="text-xs font-bold text-ada-text-secondary hover:text-ada-purple transition-colors"
          >
            ← Ya tengo cuenta
          </button>
        </div>

      </div>
    </div>
  );
}