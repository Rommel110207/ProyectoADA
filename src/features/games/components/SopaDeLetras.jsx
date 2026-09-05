import React, { useEffect, useMemo, useState } from 'react';
import { registrarResultadoMinijuego } from '../gameService';

const LETRAS_RELLENO = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
const DIRECCIONES = [
  { fila: 0, col: 1 },
  { fila: 1, col: 0 },
  { fila: 1, col: 1 },
];

const DATOS_POR_DEFECTO = {
  titulo: 'Sopa de letras: derechos y valores',
  palabras: ['RESPETO', 'IGUALDAD', 'DIGNIDAD', 'DERECHO', 'DIALOGO'],
  tamanoGrid: 8,
};

const obtenerTextoReactivo = (reactivo) => (
  reactivo?.textopregunta ||
  reactivo?.enunciado ||
  reactivo?.pregunta ||
  ''
);

const normalizarPalabra = (texto) => (
  texto
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-ZÑ0-9]/g, '')
);

const mezclar = (items) => [...items].sort(() => Math.random() - 0.5);

function generarGrid(palabras, tamano) {
  const grid = Array.from({ length: tamano }, () => Array(tamano).fill(''));
  const ubicaciones = [];

  palabras.forEach((palabra) => {
    const direcciones = mezclar(DIRECCIONES);
    let colocada = false;
    let intentos = 0;

    while (!colocada && intentos < 150) {
      const direccion = direcciones[intentos % direcciones.length];
      const filaMax = tamano - 1 - direccion.fila * (palabra.length - 1);
      const colMax = tamano - 1 - direccion.col * (palabra.length - 1);

      const filaInicio = Math.floor(Math.random() * (filaMax + 1));
      const colInicio = Math.floor(Math.random() * (colMax + 1));

      const celdas = palabra.split('').map((letra, i) => ({
        fila: filaInicio + direccion.fila * i,
        col: colInicio + direccion.col * i,
        letra,
      }));

      const sePuede = celdas.every(({ fila, col, letra }) => (
        grid[fila][col] === '' || grid[fila][col] === letra
      ));

      if (sePuede) {
        celdas.forEach(({ fila, col, letra }) => {
          grid[fila][col] = letra;
        });
        ubicaciones.push({ palabra, celdas });
        colocada = true;
      }

      intentos += 1;
    }
  });

  for (let fila = 0; fila < tamano; fila += 1) {
    for (let col = 0; col < tamano; col += 1) {
      if (grid[fila][col] === '') {
        grid[fila][col] = LETRAS_RELLENO[Math.floor(Math.random() * LETRAS_RELLENO.length)];
      }
    }
  }

  return { grid, ubicaciones };
}

const mismaSecuencia = (seleccion, celdas) => {
  if (seleccion.length !== celdas.length) return false;
  return seleccion.every((celda, i) => (
    celda.fila === celdas[i].fila && celda.col === celdas[i].col
  ));
};

const coincideUbicacion = (seleccion, celdas) => (
  mismaSecuencia(seleccion, celdas) ||
  mismaSecuencia(seleccion, [...celdas].reverse())
);

export default function SopaDeLetras({ datos, idMinijuego, reactivosBD, onFinalizar }) {
  const palabras = useMemo(() => {
    const origen = reactivosBD?.length
      ? reactivosBD.map((reactivo) => obtenerTextoReactivo(reactivo))
      : (datos?.palabras || DATOS_POR_DEFECTO.palabras);

    const valores = origen.map(normalizarPalabra).filter(Boolean);
    return [...new Set(valores)];
  }, [datos, reactivosBD]);

  // Puntaje real por palabra: debe coincidir con el maximo que valida registrar_resultado_minijuego.
  const puntajePorPalabra = useMemo(() => {
    const mapa = {};
    (reactivosBD || []).forEach((reactivo) => {
      const palabra = normalizarPalabra(obtenerTextoReactivo(reactivo));
      if (palabra) mapa[palabra] = Number(reactivo.puntaje) || 10;
    });
    return mapa;
  }, [reactivosBD]);

  const puntajeMaximo = useMemo(
    () => Object.values(puntajePorPalabra).reduce((suma, valor) => suma + valor, 0) || 100,
    [puntajePorPalabra]
  );

  const titulo = datos?.titulo || 'Sopa de letras';

  const tamanoGrid = useMemo(() => {
    const palabraMasLarga = Math.max(...palabras.map((p) => p.length), 0);
    return Math.max(datos?.tamanoGrid || DATOS_POR_DEFECTO.tamanoGrid, palabraMasLarga);
  }, [datos, palabras]);

  const [grid, setGrid] = useState([]);
  const [ubicaciones, setUbicaciones] = useState([]);
  const [seleccion, setSeleccion] = useState([]);
  const [encontradas, setEncontradas] = useState([]);
  const [juegoTerminado, setJuegoTerminado] = useState(false);
  const [puntos, setPuntos] = useState(0);
  const [finalizando, setFinalizando] = useState(false);

  useEffect(() => {
    if (palabras.length === 0) return;
    const generado = generarGrid(palabras, tamanoGrid);
    setGrid(generado.grid);
    setUbicaciones(generado.ubicaciones);
    setSeleccion([]);
    setEncontradas([]);
    setJuegoTerminado(false);
    setPuntos(0);
  }, [palabras, tamanoGrid]);

  useEffect(() => {
    if (ubicaciones.length > 0 && encontradas.length === ubicaciones.length && !juegoTerminado) {
      setJuegoTerminado(true);
    }
  }, [encontradas, ubicaciones, juegoTerminado]);

  const celdasEncontradas = useMemo(() => {
    const claves = new Set();
    ubicaciones
      .filter((ubicacion) => encontradas.includes(ubicacion.palabra))
      .forEach((ubicacion) => {
        ubicacion.celdas.forEach((celda) => claves.add(`${celda.fila}-${celda.col}`));
      });
    return claves;
  }, [encontradas, ubicaciones]);

  const manejarClickLetra = (fila, col) => {
    if (juegoTerminado) return;

    const index = seleccion.findIndex((c) => c.fila === fila && c.col === col);
    if (index !== -1) {
      setSeleccion(seleccion.filter((_, i) => i !== index));
      return;
    }

    const nuevaSeleccion = [...seleccion, { fila, col, letra: grid[fila][col] }];
    const palabraValida = ubicaciones.find((ubicacion) => (
      !encontradas.includes(ubicacion.palabra) &&
      coincideUbicacion(nuevaSeleccion, ubicacion.celdas)
    ));

    if (palabraValida) {
      const nuevasEncontradas = [...encontradas, palabraValida.palabra];
      setEncontradas(nuevasEncontradas);
      setPuntos((prev) => prev + (puntajePorPalabra[palabraValida.palabra] ?? 10));
      setSeleccion([]);
      return;
    }

    setSeleccion(nuevaSeleccion);
  };

  const finalizarJuego = async () => {
    if (finalizando) return;

    setFinalizando(true);
    try {
      const res = idMinijuego
        ? await registrarResultadoMinijuego(idMinijuego, puntos)
        : null;

      onFinalizar?.({
        puntos,
        completado: res?.completado ?? puntos >= Math.ceil(puntajeMaximo * 0.6),
        insignia: res?.completado ? (res?.nombre_insignia || null) : null,
      });
    } catch (error) {
      console.error('Error guardando sopa de letras', error);
      onFinalizar?.({ puntos, completado: puntos >= Math.ceil(puntajeMaximo * 0.6) });
    } finally {
      setFinalizando(false);
    }
  };

  if (palabras.length === 0) {
    return <div className="p-4 bg-amber-50 rounded-xl text-amber-800">Cargando palabras del servidor...</div>;
  }

  if (grid.length === 0) {
    return <div className="p-4 bg-amber-50 rounded-xl text-amber-800">Preparando sopa de letras...</div>;
  }

  if (juegoTerminado) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-slate-50 rounded-3xl min-h-[400px]">
        <h2 className="text-4xl font-black text-indigo-600 mb-6 text-center">Felicidades</h2>
        <p className="text-xl font-bold text-slate-700 mb-8 text-center">Has encontrado todas las palabras.</p>
        <div className="text-2xl font-bold text-emerald-600 mb-8">Puntos: {puntos}</div>
        <button
          onClick={finalizarJuego}
          disabled={finalizando}
          className="py-4 px-8 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xl font-bold shadow-lg transition-colors disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {finalizando ? 'Guardando...' : 'Continuar'}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center p-6 bg-slate-50 rounded-3xl">
      <h2 className="text-3xl font-black text-indigo-600 mb-6 text-center">{titulo}</h2>

      <div className="mb-6 flex flex-col items-center w-full max-w-md">
        <div className="flex justify-between w-full mb-4 px-4">
          <span className="font-bold text-slate-600 text-lg">Palabras: {encontradas.length} / {ubicaciones.length}</span>
          <span className="font-bold text-amber-500 text-lg">Puntos: {puntos}</span>
        </div>

        <div className="flex flex-wrap gap-2 justify-center mb-6">
          {ubicaciones.map(({ palabra }) => (
            <span
              key={palabra}
              className={`px-3 py-1 rounded-full font-bold text-sm ${
                encontradas.includes(palabra)
                  ? 'bg-emerald-100 text-emerald-600 line-through'
                  : 'bg-white text-slate-700 shadow-sm border border-slate-200'
              }`}
            >
              {palabra}
            </span>
          ))}
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm w-full mb-4 min-h-[80px] flex flex-col items-center justify-center border-2 border-indigo-100">
          <span className="text-sm font-bold text-slate-400 mb-2 uppercase tracking-wider">Selección actual:</span>
          <div className="text-2xl font-black text-indigo-600 tracking-[0.2em] min-h-8">
            {seleccion.map((s) => s.letra).join('')}
          </div>
        </div>

        {seleccion.length > 0 && (
          <button
            onClick={() => setSeleccion([])}
            className="mb-6 py-2 px-6 bg-rose-100 hover:bg-rose-200 text-rose-600 font-bold rounded-xl transition-colors"
          >
            Borrar selección
          </button>
        )}
      </div>

      <div className="bg-white p-4 rounded-3xl shadow-md border-4 border-indigo-50">
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${tamanoGrid}, minmax(0, 1fr))` }}>
          {grid.map((fila, rIdx) =>
            fila.map((letra, cIdx) => {
              const clave = `${rIdx}-${cIdx}`;
              const estaSeleccionada = seleccion.some((s) => s.fila === rIdx && s.col === cIdx);
              const estaEncontrada = celdasEncontradas.has(clave);

              return (
                <button
                  key={clave}
                  onClick={() => manejarClickLetra(rIdx, cIdx)}
                  className={`
                    w-10 h-10 sm:w-14 sm:h-14 flex items-center justify-center rounded-xl text-xl sm:text-2xl font-black transition-all
                    ${estaEncontrada ? 'bg-emerald-300 text-emerald-900 shadow-md' : ''}
                    ${estaSeleccionada && !estaEncontrada ? 'bg-amber-300 text-amber-900 scale-105 shadow-md' : ''}
                    ${!estaSeleccionada && !estaEncontrada ? 'bg-indigo-50 text-indigo-900 hover:bg-indigo-100' : ''}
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
