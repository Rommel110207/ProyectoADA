import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function App() {
  const [gradoSeleccionado, setGradoSeleccionado] = useState('4');

  // Datos de ejemplo para la interfaz
  const unidades = [
    {
      id: 1,
      titulo: 'Unidad 1: Equidad e Igualdad de Derechos',
      descripcion: 'Aprende sobre la dignidad, el respeto y la igualdad para todos.',
      progreso: 75,
      color: 'bg-purple-500',
      borde: 'border-purple-600',
      icono: '💜',
      juegos: ['Trivia de Valores', 'Emparejar Conceptos']
    },
    {
      id: 2,
      titulo: 'Unidad 2: Mujeres en la Historia y el Arte',
      descripcion: 'Descubre grandes referentes como Ada Lovelace y heroínas nacionales.',
      progreso: 30,
      color: 'bg-indigo-500',
      borde: 'border-indigo-600',
      icono: '⭐',
      juegos: ['Línea del Tiempo', 'Arrastrar y Soltar']
    },
    {
      id: 3,
      titulo: 'Unidad 3: Prevención y Convivencia Armónica',
      descripcion: 'Herramientas para identificar y prevenir situaciones de violencia.',
      progreso: 0,
      color: 'bg-pink-500',
      borde: 'border-pink-600',
      icono: '🛡️',
      juegos: ['Cuestionario Didáctico']
    }
  ];

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800">
      {/* BARRA DE NAVEGACIÓN PRINCIPAL */}
      <header className="sticky top-0 z-50 bg-white shadow-md border-b-4 border-indigo-500 px-4 py-3">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          {/* Logo del Proyecto */}
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 text-2xl font-black text-white shadow-lg">
              ADA
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-indigo-900">
                Plataforma ADA 🚀
              </h1>
              <p className="text-xs font-bold text-purple-600">
                Derechos y Dignidad de la Mujer
              </p>
            </div>
          </div>

          {/* Widgets de Gamificación (Puntos, Estrellas, Perfil) */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-full bg-amber-100 border-2 border-amber-400 px-3 py-1 font-extrabold text-amber-700 shadow-sm">
              <span>⭐</span>
              <span>350 pts</span>
            </div>

            <div className="flex items-center gap-1.5 rounded-full bg-emerald-100 border-2 border-emerald-400 px-3 py-1 font-extrabold text-emerald-700 shadow-sm">
              <span>🏆</span>
              <span>Nivel 3</span>
            </div>

            {/* Perfil del Estudiante */}
            <div className="flex items-center gap-2 rounded-2xl bg-slate-100 border-2 border-slate-300 p-1.5 pl-3">
              <span className="hidden text-sm font-bold text-slate-700 sm:inline">
                Nazarena (4.º Grado)
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-600 text-lg text-white font-bold">
                👧
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL */}
      <main className="mx-auto max-w-6xl px-4 py-8">
        {/* BANNER DE BIENVENIDA */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-500 p-6 text-white shadow-xl sm:p-8">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-block rounded-full bg-white/20 backdrop-blur-md px-3 py-1 text-xs font-black uppercase tracking-wider text-yellow-300 mb-2">
              ¡Aprende Jugando! 🎮
            </span>
            <h2 className="text-3xl font-black sm:text-4xl">
              ¡Hola, Aventurero/a! 👋
            </h2>
            <p className="mt-2 text-base text-purple-100 sm:text-lg">
              Supera los minijuegos de cada unidad, acumula insignias y demuestra todo lo que sabes sobre igualdad y respeto.
            </p>
          </div>
          {/* Decoración visual */}
          <div className="absolute -right-8 -bottom-10 text-9xl opacity-20 pointer-events-none">
            👾
          </div>
        </section>

        {/* SELECTOR DE GRADO ESCOLAR */}
        <section className="mt-8">
          <h3 className="text-lg font-black text-slate-700 mb-3 flex items-center gap-2">
            <span>📚</span> Selecciona tu Grado Escolar:
          </h3>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
            {['4', '5', '6', '7', '8', '9', '10', '11'].map((grado) => (
              <button
                key={grado}
                onClick={() => setGradoSeleccionado(grado)}
                className={`flex-shrink-0 rounded-2xl px-5 py-2.5 font-extrabold text-sm transition-all transform active:scale-95 ${
                  gradoSeleccionado === grado
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-300 -translate-y-0.5'
                    : 'bg-white text-slate-600 hover:bg-slate-200 border-2 border-slate-200'
                }`}
              >
                {grado}.º Grado
              </button>
            ))}
          </div>
        </section>

        {/* ESTRUCTURA CURRICULAR / UNIDADES */}
        <section className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-2xl font-black text-slate-800 flex items-center gap-2">
              <span>🎯</span> Módulos de {gradoSeleccionado}.º Grado
            </h3>
            <span className="text-sm font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
              3 Unidades disponibles
            </span>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {unidades.map((unidad) => (
              <div
                key={unidad.id}
                className="flex flex-col justify-between rounded-3xl bg-white border-2 border-slate-200 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all"
              >
                <div>
                  {/* Encabezado de la Tarjeta */}
                  <div className="flex items-start justify-between">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl text-white shadow-md ${unidad.color}`}>
                      {unidad.icono}
                    </div>
                    <span className="text-xs font-black uppercase text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
                      Unidad {unidad.id}
                    </span>
                  </div>

                  {/* Título y Descripción */}
                  <h4 className="mt-4 text-xl font-black text-slate-800 leading-snug">
                    {unidad.titulo}
                  </h4>
                  <p className="mt-2 text-sm font-medium text-slate-600 leading-relaxed">
                    {unidad.descripcion}
                  </p>

                  {/* Barra de Progreso de la Unidad */}
                  <div className="mt-5">
                    <div className="flex justify-between text-xs font-bold text-slate-500 mb-1">
                      <span>Progreso completado</span>
                      <span>{unidad.progreso}%</span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-slate-100 border border-slate-200 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-500 ${unidad.color}`}
                        style={{ width: `${unidad.progreso}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Minijuegos y Botón de Acción */}
                <div className="mt-6 pt-4 border-t border-slate-100">
                  <p className="text-xs font-bold text-slate-400 uppercase mb-2">
                    Minijuegos incluidos:
                  </p>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {unidad.juegos.map((juego, idx) => (
                      <span key={idx} className="text-xs font-bold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md">
                        🎮 {juego}
                      </span>
                    ))}
                  </div>

                  <Link
                    to="/prueba"
                    className={`block w-full text-center py-3 rounded-2xl font-black text-white shadow-lg transition-transform active:scale-95 border-b-4 ${unidad.color} ${unidad.borde}`}
                  >
                    {unidad.progreso > 0 ? '¡CONTINUAR RETO!' : '¡EMPEZAR AHORA!'}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECCIÓN DE LOGROS / INSIGNIAS */}
        <section className="mt-12 rounded-3xl bg-amber-50 border-2 border-amber-200 p-6">
          <h3 className="text-xl font-black text-amber-900 flex items-center gap-2">
            <span>🏅</span> Tus Insignias Desbloqueadas
          </h3>
          <p className="text-sm font-medium text-amber-800 mt-1">
            Completa minijuegos con alto puntaje para coleccionar todas las medallas[cite: 1, 2].
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="flex items-center gap-3 rounded-2xl bg-white border border-amber-200 p-3 shadow-sm">
              <span className="text-3xl">🧩</span>
              <div>
                <p className="text-xs font-black text-slate-800">Mente Ágil</p>
                <p className="text-[10px] font-bold text-emerald-600">¡Obtenido!</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-white border border-amber-200 p-3 shadow-sm">
              <span className="text-3xl">Ada Lovelace</span>
              <div>
                <p className="text-xs font-black text-slate-800">Pionera STEM</p>
                <p className="text-[10px] font-bold text-emerald-600">¡Obtenido!</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-white/50 border border-slate-200 p-3 opacity-60">
              <span className="text-3xl grayscale">🛡️</span>
              <div>
                <p className="text-xs font-black text-slate-500">Defensora</p>
                <p className="text-[10px] font-bold text-slate-400">Bloqueado</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-white/50 border border-slate-200 p-3 opacity-60">
              <span className="text-3xl grayscale">👑</span>
              <div>
                <p className="text-xs font-black text-slate-500">Campeona ADA</p>
                <p className="text-[10px] font-bold text-slate-400">Bloqueado</p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}