import React, { useState } from 'react';

const tareas = ['Lavar los platos', 'Ordenar los juguetes', 'Preparar la merienda', 'Cuidar las plantas'];
export default function ClasificarTareas({ onFinalizar }) {
  const [seleccionadas, setSeleccionadas] = useState({});
  const categorias = ['En casa', 'En comunidad'];
  const clasificar = (tarea, categoria) => setSeleccionadas((actual) => ({ ...actual, [tarea]: categoria }));
  const finalizar = () => onFinalizar?.({ puntos: Object.keys(seleccionadas).length * 25, completado: Object.keys(seleccionadas).length === tareas.length });
  return <div className="space-y-6"><div><p className="text-sm text-gray-500">Ordena las responsabilidades con justicia.</p><h2 className="text-2xl font-bold text-gray-800">Tareas para compartir</h2></div><div className="grid gap-3">{tareas.map((tarea) => <div key={tarea} className="rounded-xl border border-gray-100 bg-purple-50/60 p-4"><p className="mb-3 font-semibold text-gray-800">{tarea}</p><div className="flex flex-wrap gap-2">{categorias.map((categoria) => <button key={categoria} type="button" onClick={() => clasificar(tarea, categoria)} className={`rounded-xl border-2 px-4 py-2 text-sm transition-all ${seleccionadas[tarea] === categoria ? 'border-[#5B46E0] bg-[#5B46E0] text-white' : 'border-gray-100 bg-white hover:border-[#5B46E0]'}`}>{categoria}</button>)}</div></div>)}</div><button type="button" onClick={finalizar} className="rounded-xl bg-[#5B46E0] px-6 py-3 font-semibold text-white hover:bg-[#4A36C4]">Comprobar clasificación</button></div>;
}

