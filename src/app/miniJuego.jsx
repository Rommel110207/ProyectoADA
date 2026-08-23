import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logoHorizontal from '../assets/logo-ada-horizontal.svg';

export default function MiniJuego() {
  const navigate = useNavigate();

  // Detectar grado seleccionado o por defecto 4.º
  const gradoActual = localStorage.getItem('ada_grado') || '4.º Grado';

  // Banco de preguntas adaptadas por grado escolar
  const preguntasPorGrado = {
    '4.º Grado': [
      {
        pregunta: 'Tu compañero de clase se siente solo en el recreo. ¿Qué deberías hacer?',
        opciones: [
          { texto: 'Ignorarlo y seguir jugando.', correcta: false },
          { texto: 'Invitarlo a unirse al juego.', correcta: true },
          { texto: 'Burlarte por estar solo.', correcta: false }
        ],
        retroalimentacion: '¡Excelente! La empatía nos ayuda a convivir mejor.'
      }
    ],
    '5.º Grado': [
      {
        pregunta: 'Un amigo te pide prestado tu trabajo para copiarlo. ¿Qué decisión es adecuada?',
        opciones: [
          { texto: 'Prestarlo sin decir nada.', correcta: false },
          { texto: 'Explicarle el tema para que lo resuelva él mismo.', correcta: true },
          { texto: 'Enojarte y gritarle.', correcta: false }
        ],
        retroalimentacion: '¡Exacto! Ayudar a aprender es mejor que dejar copiar.'
      }
    ],
    '6.º Grado': [
      {
        pregunta: 'Ves que en un grupo de chats están excluyendo a un compañero. ¿Cómo actúas?',
        opciones: [
          { texto: 'Unirte al grupo y burlarte también.', correcta: false },
          { texto: 'Reportar la situación con un docente o adulto responsable.', correcta: true },
          { texto: 'Eliminar tu cuenta y no hacer nada.', correcta: false }
        ],
        retroalimentacion: '¡Muy bien! Acudir a un referente adulto previene el acoso.'
      }
    ]
  };

  // Carga las preguntas según el grado (fallback a 4.º si no coincide exacto)
  const listaPreguntas = preguntasPorGrado[gradoActual] || preguntasPorGrado['4.º Grado'];

  const [indicePregunta, setIndicePregunta] = useState(0);
  const [opcionSeleccionada, setOpcionSeleccionada] = useState(null);
  const [validado, setValidado] = useState(false);
  const [puntos, setPuntos] = useState(0);
  const [completado, setCompletado] = useState(false);

  const preguntaActual = listaPreguntas[indicePregunta];

  const handleSeleccionar = (index) => {
    if (validado) return; // Evitar cambiar respuesta tras validar
    setOpcionSeleccionada(index);
  };

  const handleValidarRespuesta = () => {
    if (opcionSeleccionada === null) return;
    setValidado(true);

    if (preguntaActual.opciones[opcionSeleccionada].correcta) {
      setPuntos(prev => prev + 100);
    }
  };

  const handleSiguiente = () => {
    if (indicePregunta + 1 < listaPreguntas.length) {
      setIndicePregunta(prev => prev + 1);
      setOpcionSeleccionada(null);
      setValidado(false);
    } else {
      // Guardar estadísticas volátiles en localStorage para el Perfil
      const puntosPrevios = Number(localStorage.getItem('ada_puntos')) || 0;
      const insigniasPrevias = Number(localStorage.getItem('ada_insignias')) || 0;

      localStorage.setItem('ada_puntos', puntosPrevios + puntos + 100);
      localStorage.setItem('ada_insignias', insigniasPrevias + 1);
      localStorage.setItem('ada_avance', 'Unidad 1: Completada');

      setCompletado(true);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 flex flex-col items-center font-sans">
      <div className="w-full max-w-4xl bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
        
        {/* Encabezado con Logo ADA */}
        <header className="flex justify-between items-center pb-6 border-b border-slate-100 mb-8">
          <img src={logoHorizontal} alt="ADA Logo" className="h-9 w-auto object-contain" />
          <span className="text-xs font-bold bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full uppercase">
            {gradoActual}
          </span>
        </header>

        {!completado ? (
          <div>
            <div className="mb-6">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Pregunta {indicePregunta + 1} de {listaPreguntas.length}
              </span>
              <h2 className="text-2xl font-black text-slate-800 mt-2">
                {preguntaActual.pregunta}
              </h2>
            </div>

            {/* Opciones de respuesta */}
            <div className="space-y-4 mb-8">
              {preguntaActual.opciones.map((opcion, index) => {
                let estiloBoton = "bg-slate-50 border-slate-200 text-slate-700 hover:border-indigo-400";
                
                if (opcionSeleccionada === index) {
                  estiloBoton = "bg-indigo-50 border-indigo-500 text-indigo-900 font-bold";
                }

                if (validado) {
                  if (opcion.correcta) {
                    estiloBoton = "bg-emerald-100 border-emerald-500 text-emerald-900 font-bold";
                  } else if (opcionSeleccionada === index && !opcion.correcta) {
                    estiloBoton = "bg-rose-100 border-rose-500 text-rose-900 font-bold";
                  }
                }

                return (
                  <button
                    key={index}
                    onClick={() => handleSeleccionar(index)}
                    className={`w-full text-left p-5 rounded-2xl border-2 transition-all flex justify-between items-center ${estiloBoton}`}
                  >
                    <span>{opcion.texto}</span>
                    {validado && opcion.correcta && <span>✅</span>}
                    {validado && opcionSeleccionada === index && !opcion.correcta && <span>❌</span>}
                  </button>
                );
              })}
            </div>

            {/* Mensaje de retroalimentación */}
            {validado && (
              <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900 mb-6 text-sm font-medium">
                💡 {preguntaActual.retroalimentacion}
              </div>
            )}

            {/* Botones de acción */}
            <div className="flex justify-end gap-4">
              {!validado ? (
                <button
                  onClick={handleValidarRespuesta}
                  disabled={opcionSeleccionada === null}
                  className={`px-6 py-3 rounded-xl font-black text-sm transition-all ${
                    opcionSeleccionada !== null
                      ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  Comprobar respuesta
                </button>
              ) : (
                <button
                  onClick={handleSiguiente}
                  className="bg-amber-400 hover:bg-amber-300 text-indigo-950 font-black px-6 py-3 rounded-xl transition-all shadow-md"
                >
                  Finalizar actividad →
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Pantalla de Actividad Completada */
          <div className="text-center py-10">
            <span className="text-6xl mb-4 block">🎉</span>
            <h2 className="text-3xl font-black text-slate-800 mb-2">¡Excelente Trabajo!</h2>
            <p className="text-slate-500 mb-6">Has completado la lección de {gradoActual}.</p>
            
            <div className="inline-flex gap-6 bg-slate-50 p-6 rounded-2xl border border-slate-200/60 mb-8">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase">Puntos ganados</span>
                <p className="text-2xl font-black text-amber-600">+100 pts</p>
              </div>
              <div className="border-r border-slate-200"></div>
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase">Insignia obtenida</span>
                <p className="text-2xl font-black text-purple-600">🥇 Decisión Sabia</p>
              </div>
            </div>

            <div>
              <button
                onClick={() => navigate('/perfil')}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-8 py-3 rounded-xl transition-all shadow-md"
              >
                Ver mis estadísticas en mi Perfil →
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}