import React, { useState, useEffect } from 'react';

const datosPorDefecto = {
  titulo: '🔍 Sopa de Letras: Derechos de la Mujer',
  palabras: ['RESPETO', 'IGUALDAD', 'DIGNIDAD', 'DERECHO', 'VALIENTE'],
  tamanoGrid: 8
};

function generarGrid(palabras, tamano) {
  let grid = Array(tamano).fill(null).map(() => Array(tamano).fill(''));
  
  palabras.forEach(palabra => {
    let colocada = false;
    let intentos = 0;
    while (!colocada && intentos < 50) {
      const direccion = Math.random() < 0.5 ? 'H' : 'V';
      const filaInicio = Math.floor(Math.random() * (tamano - (direccion === 'V' ? palabra.length : 0)));
      const colInicio = Math.floor(Math.random() * (tamano - (direccion === 'H' ? palabra.length : 0)));
      
      let sePuede = true;
      for (let i = 0; i < palabra.length; i++) {
        const fila = filaInicio + (direccion === 'V' ? i : 0);
        const col = colInicio + (direccion === 'H' ? i : 0);
        if (grid[fila][col] !== '' && grid[fila][col] !== palabra[i]) {
          sePuede = false;
          break;
        }
      }
      
      if (sePuede) {
        for (let i = 0; i < palabra.length; i++) {
          const fila = filaInicio + (direccion === 'V' ? i : 0);
          const col = colInicio + (direccion === 'H' ? i : 0);
          grid[fila][col] = palabra[i];
        }
        colocada = true;
      }
      intentos++;
    }
  });

  const letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let r = 0; r < tamano; r++) {
    for (let c = 0; c < tamano; c++) {
      if (grid[r][c] === '') {
        grid[r][c] = letras[Math.floor(Math.random() * letras.length)];
      }
    }
  }

  return grid;
}

export default function SopaDeLetras({ datos, onFinalizar }) {
  const datosJuego = datos || datosPorDefecto;
  const [grid, setGrid] = useState([]);
  const [seleccion, setSeleccion] = useState([]);
  const [encontradas, setEncontradas] = useState([]);
  const [juegoTerminado, setJuegoTerminado] = useState(false);
  const [puntos, setPuntos] = useState(0);

  useEffect(() => {
    setGrid(generarGrid(datosJuego.palabras, datosJuego.tamanoGrid));
  }, [datosJuego]);

  const manejarClickLetra = (fila, col) => {
    if (juegoTerminado) return;
    
    const index = seleccion.findIndex(c => c.fila === fila && c.col === col);
    if (index !== -1) {
      setSeleccion(seleccion.filter((_, i) => i !== index));
    } else {
      const nuevaSeleccion = [...seleccion, { fila, col, letra: grid[fila][col] }];
      setSeleccion(nuevaSeleccion);
      
      const palabraFormada = nuevaSeleccion.map(c => c.letra).join('');
      
      const esPalabraValida = datosJuego.palabras.find(p => {
        if (encontradas.includes(p)) return false;
        
        const sortedP = p.split('').sort().join('');
        const sortedSel = palabraFormada.split('').sort().join('');
        return sortedP === sortedSel;
      });

      if (esPalabraValida) {
        setEncontradas([...encontradas, esPalabraValida]);
        setSeleccion([]);
        setPuntos(prev => prev + 10);
      }
    }
  };

  useEffect(() => {
    if (encontradas.length > 0 && encontradas.length === datosJuego.palabras.length && !juegoTerminado) {
      setJuegoTerminado(true);
    }
  }, [encontradas, datosJuego, juegoTerminado]);

  const finalizarJuego = () => {
    if (onFinalizar) {
      onFinalizar({ puntos, insignia: '🔍 Gran Detective' });
    }
  };

  if (juegoTerminado) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-slate-50 rounded-3xl min-h-[400px]">
        <h2 className="text-4xl font-black text-indigo-600 mb-6 text-center">¡Felicidades! 🎉</h2>
        <p className="text-xl font-bold text-slate-700 mb-8 text-center">Has encontrado todas las palabras.</p>
        <div className="text-6xl mb-8">🌟⭐🌟</div>
        <div className="text-2xl font-bold text-emerald-600 mb-8">Puntos: {puntos}</div>
        <button 
          onClick={finalizarJuego}
          className="py-4 px-8 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xl font-bold shadow-lg transition-colors"
        >
          Continuar ➡️
        </button>
      </div>
    );
  }

  if (grid.length === 0) return null;

  return (
    <div className="flex flex-col items-center p-6 bg-slate-50 rounded-3xl">
      <h2 className="text-3xl font-black text-indigo-600 mb-6 text-center">{datosJuego.titulo}</h2>
      
      <div className="mb-6 flex flex-col items-center w-full max-w-md">
        <div className="flex justify-between w-full mb-4 px-4">
          <span className="font-bold text-slate-600 text-lg">Palabras: {encontradas.length} / {datosJuego.palabras.length}</span>
          <span className="font-bold text-amber-500 text-lg">Puntos: {puntos}</span>
        </div>
        
        <div className="flex flex-wrap gap-2 justify-center mb-6">
          {datosJuego.palabras.map((palabra, idx) => (
            <span 
              key={idx} 
              className={`px-3 py-1 rounded-full font-bold text-sm ${encontradas.includes(palabra) ? 'bg-emerald-100 text-emerald-600 line-through' : 'bg-white text-slate-700 shadow-sm border border-slate-200'}`}
            >
              {palabra}
            </span>
          ))}
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm w-full mb-4 min-h-[80px] flex flex-col items-center justify-center border-2 border-indigo-100">
          <span className="text-sm font-bold text-slate-400 mb-2 uppercase tracking-wider">Palabra actual:</span>
          <div className="text-2xl font-black text-indigo-600 tracking-[0.2em] h-8">
            {seleccion.map(s => s.letra).join('')}
          </div>
        </div>
        
        {seleccion.length > 0 && (
          <button 
            onClick={() => setSeleccion([])}
            className="mb-6 py-2 px-6 bg-rose-100 hover:bg-rose-200 text-rose-600 font-bold rounded-xl transition-colors"
          >
            ❌ Borrar selección
          </button>
        )}
      </div>

      <div className="bg-white p-4 rounded-3xl shadow-md border-4 border-indigo-50">
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${datosJuego.tamanoGrid}, minmax(0, 1fr))` }}>
          {grid.map((fila, rIdx) => 
            fila.map((letra, cIdx) => {
              const estaSeleccionada = seleccion.some(s => s.fila === rIdx && s.col === cIdx);
              return (
                <button
                  key={`${rIdx}-${cIdx}`}
                  onClick={() => manejarClickLetra(rIdx, cIdx)}
                  className={`
                    w-10 h-10 sm:w-14 sm:h-14 flex items-center justify-center rounded-xl text-xl sm:text-2xl font-black transition-all
                    ${estaSeleccionada 
                      ? 'bg-amber-300 text-amber-900 scale-105 shadow-md' 
                      : 'bg-indigo-50 text-indigo-900 hover:bg-indigo-100'
                    }
                  `}
                >
                  {letra}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
