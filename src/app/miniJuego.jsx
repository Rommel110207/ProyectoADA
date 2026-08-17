import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../components/layout/Mainlayout';

export default function MiniJuego() {
  const navigate = useNavigate();
  const [preguntaActualIndex, setPreguntaActualIndex] = useState(0);
  const [opcionSeleccionada, setOpcionSeleccionada] = useState(null);

 
  const preguntas = [
    {
      id: 1,
      texto: "Si en la escuela se está formando un equipo para un concurso de ciencias, ¿quienes tienen derecho a participar?",
      opciones: [
        { id: 'A', valor: 'Solo los niños, porque se les dan mejor las ciencias.' },
        { id: 'B', valor: 'Niñas y niños por igual, todos tenemos las mismas capacidades.' },
        { id: 'C', valor: 'Solo las niñas, para compensar el pasado.' },
        { id: 'D', valor: 'Solo los maestros pueden decidir quién tiene talento.' }
      ]
    },
    {
      id: 2,
      texto: "Un compañero en clase dice que las niñas no deberían jugar fútbol en el recreo. ¿Cuál es la respuesta correcta?",
      opciones: [
        { id: 'A', valor: 'Tiene razón, los deportes en la cancha son solo para niños.' },
        { id: 'B', valor: 'Las niñas deben jugar únicamente cuando ningún niño quiera la cancha.' },
        { id: 'C', valor: 'Todos los deportes son para cualquier persona, sin importar su género.' },
        { id: 'D', valor: 'Hay que dejar de jugar fútbol para no pelear.' }
      ]
    },
    {
      id: 3,
      texto: "¿Qué significa el concepto de 'Dignidad' cuando hablamos de derechos humanos?",
      opciones: [
        { id: 'A', valor: 'Ganar un trofeo o medalla importante en la escuela.' },
        { id: 'B', valor: 'El valor único de cada persona por el simple hecho de existir, mereciendo respeto siempre.' },
        { id: 'C', valor: 'Tener más privilegios o beneficios que los demás.' },
        { id: 'D', valor: 'Obedecer todas las normas sin opinar.' }
      ]
    },
    {
      id: 4,
      texto: "Históricamente, ¿por qué es tan importante recordar a mujeres científicas, líderes y artistas?",
      opciones: [
        { id: 'A', valor: 'Porque demuestra que las mujeres siempre han sido capaces de cambiar el mundo cuando tienen espacio.' },
        { id: 'B', valor: 'Porque es una regla obligatoria del libro de historia.' },
        { id: 'C', valor: 'Solo para memorizar sus nombres en los exámenes.' },
        { id: 'D', valor: 'Para demostrar que las mujeres eran mejores que los hombres.' }
      ]
    }
  ];

  const pregunta = preguntas[preguntaActualIndex];

  const handleSiguiente = () => {
    if (preguntaActualIndex < preguntas.length - 1) {
      setPreguntaActualIndex(preguntaActualIndex + 1);
      setOpcionSeleccionada(null);
    } else {
      navigate('/perfil');
    }
  };

  return (
    <MainLayout>
      <div className="flex flex-col items-center justify-center w-full mt-4 md:mt-8">
        
        {/* Barra de Progreso del Reto */}
        <div className="w-full max-w-2xl mb-8 flex items-center justify-between">
          <span className="text-slate-500 font-bold text-sm">
            Reto {preguntaActualIndex + 1} de {preguntas.length}
          </span>
          <div className="flex-1 mx-4 h-3 bg-slate-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-ada-teal rounded-full transition-all duration-300" 
              style={{ width: `${((preguntaActualIndex + 1) / preguntas.length) * 100}%` }}
            ></div>
          </div>
          <span className="text-ada-teal font-extrabold">⭐ {(preguntaActualIndex + 1) * 100} pts</span>
        </div>

        {/* Tarjeta de la Pregunta */}
        <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-100 w-full max-w-2xl text-center mb-8">
          <h2 className="text-xl md:text-2xl font-extrabold text-slate-800 mb-8 leading-snug">
            {pregunta.texto}
          </h2>

          <div className="grid grid-cols-1 gap-4">
            {pregunta.opciones.map((opcion) => {
              const isSelected = opcionSeleccionada === opcion.id;
              return (
                <button
                  key={opcion.id}
                  onClick={() => setOpcionSeleccionada(opcion.id)}
                  className={`py-4 px-6 text-left rounded-2xl text-lg font-bold border-2 transition-all duration-200 ${
                    isSelected 
                      ? 'border-ada-purple bg-ada-lightPurple text-ada-purple shadow-md' 
                      : 'border-slate-100 bg-white text-slate-600 hover:border-ada-purple/40'
                  }`}
                >
                  <span className="inline-block mr-3 text-slate-400 text-sm font-black">{opcion.id})</span>
                  {opcion.valor}
                </button>
              );
            })}
          </div>
        </div>

        {}
        <div className="w-full max-w-2xl flex justify-end">
          <button 
            onClick={handleSiguiente}
            disabled={!opcionSeleccionada}
            className={`px-10 py-4 rounded-full font-bold text-lg shadow-sm transition-all duration-300 ${
              opcionSeleccionada 
                ? 'bg-ada-purple text-white hover:bg-indigo-700 hover:shadow-md' 
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            {preguntaActualIndex < preguntas.length - 1 ? 'Siguiente pregunta →' : 'Finalizar y ver logros 🏆'}
          </button>
        </div>

      </div>
    </MainLayout>
  );
}