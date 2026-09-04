import React, { useState } from 'react';

const COLORES = [
  { nombre: 'Violeta ADA', valor: '#5B46E0' },
  { nombre: 'Azul', valor: '#3B82F6' },
  { nombre: 'Verde', valor: '#10B981' },
  { nombre: 'Amarillo', valor: '#F59E0B' },
  { nombre: 'Rosa', valor: '#EC4899' },
  { nombre: 'Borrador', valor: '#FFFFFF' },
];

const ZONAS = [
  'sol',
  'nube',
  'camiseta-izquierda',
  'camiseta-derecha',
  'pantalon-izquierdo',
  'pantalon-derecho',
  'corazon',
  'cometa',
];

const COLOR_BASE = '#FFFFFF';

export default function ColorearIgualdad({ onFinalizar }) {
  const [colorSeleccionado, setColorSeleccionado] = useState('#5B46E0');
  const [herramienta, setHerramienta] = useState('pincel');
  const [zonasColoreadas, setZonasColoreadas] = useState({});

  const colorActivo = herramienta === 'borrador' ? COLOR_BASE : colorSeleccionado;
  const zonasPintadas = ZONAS.filter((zona) => zonasColoreadas[zona] && zonasColoreadas[zona] !== COLOR_BASE).length;
  const progreso = Math.round((zonasPintadas / ZONAS.length) * 100);

  const pintarZona = (zona) => {
    setZonasColoreadas((actuales) => ({ ...actuales, [zona]: colorActivo }));
  };

  const finalizarActividad = () => {
    onFinalizar?.({
      puntos: zonasPintadas * 10,
      completado: zonasPintadas === ZONAS.length,
    });
  };

  const relleno = (zona) => zonasColoreadas[zona] || COLOR_BASE;
  const estiloZona = {
    cursor: 'pointer',
    stroke: '#202033',
    strokeWidth: 3,
    strokeLinejoin: 'round',
    transition: 'fill 180ms ease',
  };

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-normal text-gray-500">Actividad creativa · Igualdad y paz</p>
          <h2 className="text-2xl font-bold text-gray-800">Pinta la paz</h2>
        </div>
        <div className="text-right text-sm font-semibold text-gray-500">
          <span className="text-[#5B46E0]">{zonasPintadas}</span>/{ZONAS.length} zonas pintadas
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_240px]">
        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-normal text-gray-500">Elige un color y toca cada parte del dibujo.</p>
            <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-[#5B46E0]">{progreso}%</span>
          </div>

          <div className="rounded-2xl bg-purple-50/60 p-3 sm:p-6">
            <svg
              viewBox="0 0 700 470"
              role="img"
              aria-label="Dibujo para colorear de dos niñas compartiendo un corazón de paz"
              className="h-auto w-full"
            >
              <rect x="8" y="8" width="684" height="454" rx="28" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="4" />

              <g onClick={() => pintarZona('sol')} role="button" tabIndex="0" aria-label="Colorear el sol" onKeyDown={(event) => event.key === 'Enter' && pintarZona('sol')}>
                <circle cx="110" cy="100" r="42" fill={relleno('sol')} style={estiloZona} />
                <path d="M110 42v-18M110 176v-18M52 100H34M186 100h-18M69 59 56 46M151 59l13-13M69 141l-13 13M151 141l13 13" fill="none" stroke="#202033" strokeWidth="4" strokeLinecap="round" />
              </g>

              <g onClick={() => pintarZona('nube')} role="button" tabIndex="0" aria-label="Colorear la nube" onKeyDown={(event) => event.key === 'Enter' && pintarZona('nube')}>
                <path d="M510 92c0-24 19-43 43-43 18 0 34 11 40 28 6-4 13-6 21-6 22 0 40 18 40 40 0 3 0 6-1 9H484c-3-8-2-17 2-25 5-10 14-17 24-20Z" fill={relleno('nube')} style={estiloZona} />
              </g>

              <path d="M60 390c115-46 196-28 286-4 106 28 190 35 294-4" fill="none" stroke="#D1D5DB" strokeWidth="5" strokeLinecap="round" />

              <g onClick={() => pintarZona('camiseta-izquierda')} role="button" tabIndex="0" aria-label="Colorear la camiseta izquierda" onKeyDown={(event) => event.key === 'Enter' && pintarZona('camiseta-izquierda')}>
                <path d="M198 244 157 274l24 43 31-19v92h111v-92l31 19 24-43-41-30-30-17h-73l-36 17Z" fill={relleno('camiseta-izquierda')} style={estiloZona} />
              </g>
              <g onClick={() => pintarZona('camiseta-derecha')} role="button" tabIndex="0" aria-label="Colorear la camiseta derecha" onKeyDown={(event) => event.key === 'Enter' && pintarZona('camiseta-derecha')}>
                <path d="m460 244-41 30 24 43 31-19v92h111v-92l31 19 24-43-41-30-30-17h-73l-36 17Z" fill={relleno('camiseta-derecha')} style={estiloZona} />
              </g>

              <g onClick={() => pintarZona('pantalon-izquierdo')} role="button" tabIndex="0" aria-label="Colorear el pantalón izquierdo" onKeyDown={(event) => event.key === 'Enter' && pintarZona('pantalon-izquierdo')}>
                <path d="M213 298h111l8 92-47 1-13-53-13 53h-47l8-93Z" fill={relleno('pantalon-izquierdo')} style={estiloZona} />
              </g>
              <g onClick={() => pintarZona('pantalon-derecho')} role="button" tabIndex="0" aria-label="Colorear el pantalón derecho" onKeyDown={(event) => event.key === 'Enter' && pintarZona('pantalon-derecho')}>
                <path d="M456 298h111l8 92h-47l-13-53-13 53h-47l8-92Z" fill={relleno('pantalon-derecho')} style={estiloZona} />
              </g>

              <circle cx="268" cy="204" r="35" fill="#FFF" style={{ ...estiloZona, cursor: 'default' }} />
              <circle cx="512" cy="204" r="35" fill="#FFF" style={{ ...estiloZona, cursor: 'default' }} />
              <path d="M255 214q13 12 26 0M499 214q13 12 26 0" fill="none" stroke="#202033" strokeWidth="3" strokeLinecap="round" />
              <circle cx="255" cy="197" r="3" fill="#202033" />
              <circle cx="281" cy="197" r="3" fill="#202033" />
              <circle cx="499" cy="197" r="3" fill="#202033" />
              <circle cx="525" cy="197" r="3" fill="#202033" />

              <g onClick={() => pintarZona('corazon')} role="button" tabIndex="0" aria-label="Colorear el corazón de la paz" onKeyDown={(event) => event.key === 'Enter' && pintarZona('corazon')}>
                <path d="M350 180c-24-34-78 1 0 71 78-70 24-105 0-71Z" fill={relleno('corazon')} style={estiloZona} />
              </g>

              <g onClick={() => pintarZona('cometa')} role="button" tabIndex="0" aria-label="Colorear la cometa" onKeyDown={(event) => event.key === 'Enter' && pintarZona('cometa')}>
                <path d="m602 291 42-42 34 34-42 42-34-34Z" fill={relleno('cometa')} style={estiloZona} />
                <path d="m602 291-35 50 39-27 11 42 19-61M636 325l19 20m-46-8-18 21" fill="none" stroke="#202033" strokeWidth="3" strokeLinecap="round" />
              </g>
            </svg>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-lg font-bold text-gray-800">Paleta de colores</h3>
            <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Paleta de colores">
              {COLORES.map((color) => (
                <button
                  key={color.valor}
                  type="button"
                  title={color.nombre}
                  aria-label={color.nombre}
                  aria-pressed={colorSeleccionado === color.valor && herramienta === 'pincel'}
                  onClick={() => {
                    setColorSeleccionado(color.valor);
                    setHerramienta(color.valor === COLOR_BASE ? 'borrador' : 'pincel');
                  }}
                  className={`h-11 w-11 rounded-full border-4 transition-transform hover:scale-105 ${colorSeleccionado === color.valor && herramienta === 'pincel' ? 'border-[#202033] ring-2 ring-[#5B46E0] ring-offset-2' : 'border-white shadow ring-1 ring-gray-200'}`}
                  style={{ backgroundColor: color.valor }}
                />
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-lg font-bold text-gray-800">Herramientas</h3>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-gray-100 p-1">
              {[
                { id: 'pincel', etiqueta: 'Pincel', icono: '✎' },
                { id: 'borrador', etiqueta: 'Borrador', icono: '⌫' },
              ].map((herramientaItem) => (
                <button
                  key={herramientaItem.id}
                  type="button"
                  onClick={() => setHerramienta(herramientaItem.id)}
                  aria-pressed={herramienta === herramientaItem.id}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${herramienta === herramientaItem.id ? 'bg-white text-[#5B46E0] shadow-sm' : 'text-gray-500 hover:text-gray-800'}`}
                >
                  <span aria-hidden="true">{herramientaItem.icono}</span> {herramientaItem.etiqueta}
                </button>
              ))}
            </div>
            <p className="mt-3 text-sm font-normal text-gray-500">Herramienta activa: <strong className="text-gray-800">{herramienta === 'pincel' ? 'Pincel' : 'Borrador'}</strong></p>
          </div>

          <button
            type="button"
            onClick={finalizarActividad}
            className="w-full bg-[#5B46E0] px-6 py-3 text-white rounded-xl hover:bg-[#4A36C4] font-semibold transition-colors"
          >
            Finalizar actividad
          </button>
        </aside>
      </div>
    </div>
  );
}

