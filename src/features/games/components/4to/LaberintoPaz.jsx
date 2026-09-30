import React, { useState } from 'react';
export default function LaberintoPaz({ onFinalizar }) {
  const caminos = ['Escuchar', 'Gritar', 'Dialogar', 'Ignorar', 'Buscar ayuda', 'Compartir'];
  const [camino, setCamino] = useState([]);
  const elegir = (paso) => !camino.includes(paso) && setCamino((actual) => [...actual, paso]);
  const finalizar = () => onFinalizar?.({ puntos: camino.includes('Escuchar') && camino.includes('Dialogar') ? 100 : camino.length * 10, completado: camino.includes('Escuchar') && camino.includes('Dialogar') });
  return <div className="space-y-6"><div><p className="text-sm text-gray-500">Elige los pasos que llevan a una solución pacífica.</p><h2 className="text-2xl font-bold text-gray-800">Laberinto de la paz</h2></div><div className="rounded-xl border border-purple-100 bg-purple-50/60 p-4 text-gray-800">Dos compañeras tienen un desacuerdo. ¿Qué camino ayuda a resolverlo?</div><div className="grid grid-cols-2 gap-3 md:grid-cols-3">{caminos.map((paso, indice) => <button key={paso} type="button" onClick={() => elegir(paso)} className={`rounded-xl border-2 p-4 text-left transition-all ${camino.includes(paso) ? 'border-[#5B46E0] bg-purple-50 text-[#5B46E0]' : 'border-gray-100 hover:border-[#5B46E0] hover:bg-purple-50/50'}`}><span className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#5B46E0] text-sm font-bold text-white">{indice + 1}</span>{paso}</button>)}</div><p className="text-sm text-gray-500">Ruta elegida: {camino.join(' → ') || 'aún no elegida'}</p><button type="button" onClick={finalizar} className="rounded-xl bg-[#5B46E0] px-6 py-3 font-semibold text-white hover:bg-[#4A36C4]">Llegar a la solución</button></div>;
}

