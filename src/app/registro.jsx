import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';
import { registrarUsuario, obtenerPerfilUsuario } from '../features/auth/authService';
import { supabase } from '../lib/supabaseClient';

const DESTINO_POR_ROL = {
    ESTUDIANTE: '/seleccionGrado',
    DOCENTE: '/panelDocente',
    ADMINISTRADOR: '/panelAdmin',
    AUDITOR: '/auditoria',
};

export default function Registro() {
    const navigate = useNavigate();

    useEffect(() => {
        const verificarSesion = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (user) {
                    const { data: perfil } = await obtenerPerfilUsuario(user.id);
                    if (perfil && perfil.activo !== false) {
                        const destino = DESTINO_POR_ROL[perfil.tipousuario] || '/seleccionGrado';
                        navigate(destino, { replace: true });
                    }
                }
            } catch (err) {
                console.error('Error al verificar sesión activa:', err);
            }
        };

        verificarSesion();
    }, [navigate]);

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
            <div className="min-h-screen bg-ada-bg flex flex-col justify-center items-center p-6 font-body">
              <div className="max-w-md w-full bg-white rounded-3xl p-10 border border-ada-bg-secondary shadow-sm text-center">
                <div className="w-20 h-20 bg-ada-success-bg text-ada-success-text rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">
                  ✓
                </div>
                <h2 className="text-2xl font-display font-black text-ada-text tracking-tight mb-3">¡Cuenta creada!</h2>
                
                <p className="text-sm text-ada-text-secondary font-medium leading-relaxed mb-8">
                    Un administrador debe aprobar tu acceso antes de que puedas ingresar. Te avisaremos cuando esté listo.
                </p>

                <button
                    onClick={() => navigate('/login')}
                    className="w-full bg-ada-purple hover:bg-ada-purple-hover active:bg-ada-purple-pressed text-white font-display font-bold py-3.5 px-4 rounded-xl shadow-sm transition-all focus:ring-2 focus:ring-ada-purple-light"
                >
                  Ir a iniciar sesión
                </button>
              </div>
            </div>
        );
    }

  return (
    <div className="min-h-screen bg-ada-bg flex flex-col justify-center items-center p-6 font-body">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-ada-bg-secondary shadow-sm">

        <div className="flex flex-col items-center mb-8">
          <img src={logoHorizontal} alt="ADA Logo" className="h-10 w-auto mb-6" />
          <h2 className="text-2xl font-display font-black text-ada-text tracking-tight">Crear cuenta</h2>
          <p className="text-sm text-ada-text-secondary font-medium mt-1 text-center">
            Regístrate para empezar
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="block text-xs font-display font-bold text-ada-text uppercase tracking-widest mb-2">
              Nombre completo
            </label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full bg-ada-bg border border-ada-bg-secondary rounded-xl px-4 py-3.5 text-ada-text text-sm font-medium focus:outline-none focus:border-ada-purple focus:ring-1 focus:ring-ada-purple transition-all"
              placeholder="Tu nombre"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-display font-bold text-ada-text uppercase tracking-widest mb-2">
              Correo
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-ada-bg border border-ada-bg-secondary rounded-xl px-4 py-3.5 text-ada-text text-sm font-medium focus:outline-none focus:border-ada-purple focus:ring-1 focus:ring-ada-purple transition-all"
              placeholder="tucorreo@ejemplo.com"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-display font-bold text-ada-text uppercase tracking-widest mb-2">
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-ada-bg border border-ada-bg-secondary rounded-xl px-4 py-3.5 text-ada-text text-sm font-medium focus:outline-none focus:border-ada-purple focus:ring-1 focus:ring-ada-purple transition-all"
              placeholder="••••••••"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-display font-bold text-ada-text uppercase tracking-widest mb-2">
              Soy
            </label>
            <select
              value={tipoSolicitado}
              onChange={(e) => setTipoSolicitado(e.target.value)}
              className="w-full bg-ada-bg border border-ada-bg-secondary rounded-xl px-4 py-3.5 text-ada-text text-sm font-medium focus:outline-none focus:border-ada-purple focus:ring-1 focus:ring-ada-purple transition-all"
            >
              <option value="ESTUDIANTE">Estudiante</option>
              <option value="DOCENTE">Docente</option>
            </select>
          </div>

          {error && (
            <div className="bg-ada-error-bg text-ada-error-text text-sm font-bold p-4 rounded-xl text-center border border-ada-error/20">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-ada-purple hover:bg-ada-purple-hover active:bg-ada-purple-pressed text-white font-display font-bold py-4 px-4 rounded-xl shadow-sm transition-all focus:ring-2 focus:ring-ada-purple-light mt-4"
          >
            Registrarme
          </button>

        </form>

        <div className="mt-8 pt-6 border-t border-ada-bg-secondary text-center">
          <button
            onClick={() => navigate('/login')}
            className="text-sm font-display font-bold text-ada-text-secondary hover:text-ada-purple transition-colors"
          >
            ← Ya tengo cuenta
          </button>
        </div>

      </div>
    </div>
  );
}