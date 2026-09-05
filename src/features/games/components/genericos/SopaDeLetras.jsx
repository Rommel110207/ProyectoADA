import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import adiIdea from '../../../../assets/adi_idea.svg';
import adiSaludando from '../../../../assets/adi_saludando.svg';
import { registrarResultadoMinijuego } from '../../gameService';

const LETRAS_RELLENO = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
const DIRECCIONES = [
  { fila: 0, col: 1 },
  { fila: 1, col: 0 },
  { fila: 1, col: 1 },
];

const DATOS_POR_DEFECTO = {
  titulo: 'Sopa de derechos',
  descripcion: 'Encuentra palabras clave relacionadas con derechos, respeto e igualdad.',
  palabras: ['RESPETO', 'IGUALDAD', 'EQUIDAD', 'DERECHOS', 'PAZ'],
  tamanoGrid: 10,
};

const GRID_DERECHOS = [
  ['Q', 'R', 'E', 'S', 'P', 'E', 'T', 'O', 'C', 'D'],
  ['E', 'M', 'B', 'C', 'D', 'F', 'G', 'H', 'I', 'E'],
  ['I', 'G', 'U', 'A', 'L', 'D', 'A', 'D', 'K', 'R'],
  ['X', 'E', 'C', 'V', 'B', 'N', 'M', 'F', 'W', 'E'],
  ['Y', 'Z', 'Q', 'W', 'K', 'J', 'L', 'T', 'B', 'C'],
  ['T', 'F', 'K', 'U', 'J', 'K', 'N', 'Z', 'X', 'H'],
  ['O', 'B', 'R', 'N', 'I', 'H', 'O', 'S', 'V', 'O'],
  ['M', 'K', 'L', 'D', 'N', 'D', 'W', 'E', 'R', 'S'],
  ['H', 'V', 'X', 'A', 'O', 'P', 'A', 'U', 'J', 'W'],
  ['C', 'P', 'A', 'Z', 'Q', 'F', 'D', 'D', 'G', 'N'],
];

const UBICACIONES_DERECHOS = [
  { palabra: 'RESPETO', celdas: [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7]] },
  { palabra: 'IGUALDAD', celdas: [[2, 0], [2, 1], [2, 2], [2, 3], [2, 4], [2, 5], [2, 6], [2, 7]] },
  { palabra: 'EQUIDAD', celdas: [[3, 1], [4, 2], [5, 3], [6, 4], [7, 5], [8, 6], [9, 7]] },
  { palabra: 'DERECHOS', celdas: [[0, 9], [1, 9], [2, 9], [3, 9], [4, 9], [5, 9], [6, 9], [7, 9]] },
  { palabra: 'PAZ', celdas: [[9, 1], [9, 2], [9, 3]] },
];

const COLORES_PALABRAS = [
  { color: '#6D35D7', suave: '#EEE9FF' },
  { color: '#18AFA5', suave: '#D8F6F2' },
  { color: '#F4B400', suave: '#FFF0B8' },
  { color: '#EC4899', suave: '#FFE1F0' },
  { color: '#8ACBFF', suave: '#E7F4FF' },
];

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
const claveCelda = (fila, col) => `${fila}-${col}`;

const conColor = (ubicaciones) => ubicaciones.map((ubicacion, indice) => ({
  ...ubicacion,
  celdas: ubicacion.celdas.map((celda) => (
    Array.isArray(celda) ? { fila: celda[0], col: celda[1] } : celda
  )),
  ...COLORES_PALABRAS[indice % COLORES_PALABRAS.length],
}));

function generarGrid(palabras, tamano) {
  const grid = Array.from({ length: tamano }, () => Array(tamano).fill(''));
  const ubicaciones = [];

  palabras.forEach((palabra) => {
    const direcciones = mezclar(DIRECCIONES);
    let colocada = false;
    let intentos = 0;

    while (!colocada && intentos < 200) {
      const direccion = direcciones[intentos % direcciones.length];
      const filaMax = tamano - 1 - direccion.fila * (palabra.length - 1);
      const colMax = tamano - 1 - direccion.col * (palabra.length - 1);
      const filaInicio = Math.floor(Math.random() * (filaMax + 1));
      const colInicio = Math.floor(Math.random() * (colMax + 1));

      const celdas = palabra.split('').map((letra, indice) => ({
        fila: filaInicio + direccion.fila * indice,
        col: colInicio + direccion.col * indice,
        letra,
      }));

      const sePuedeColocar = celdas.every(({ fila, col, letra }) => (
        grid[fila][col] === '' || grid[fila][col] === letra
      ));

      if (sePuedeColocar) {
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

  return { grid, ubicaciones: conColor(ubicaciones) };
}

const mismaSecuencia = (seleccion, celdas) => {
  if (seleccion.length !== celdas.length) return false;
  return seleccion.every((celda, indice) => (
    celda.fila === celdas[indice].fila && celda.col === celdas[indice].col
  ));
};

const coincideUbicacion = (seleccion, celdas) => (
  mismaSecuencia(seleccion, celdas) ||
  mismaSecuencia(seleccion, [...celdas].reverse())
);

function obtenerCeldasEntre(inicio, fin) {
  const dr = fin.fila - inicio.fila;
  const dc = fin.col - inicio.col;

  if (dr === 0 && dc === 0) return [inicio];
  if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) return null;

  const longitud = Math.max(Math.abs(dr), Math.abs(dc));
  const pasoFila = dr === 0 ? 0 : dr / Math.abs(dr);
  const pasoCol = dc === 0 ? 0 : dc / Math.abs(dc);

  return Array.from({ length: longitud + 1 }, (_, indice) => ({
    fila: inicio.fila + pasoFila * indice,
    col: inicio.col + pasoCol * indice,
  }));
}

function CheckIcon({ color }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="11" fill={color} />
      <path d="m6.5 11.3 3 3 6-7" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconoLapiz() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 19h4.2L19.5 8.7a2.2 2.2 0 0 0 0-3.1l-1.1-1.1a2.2 2.2 0 0 0-3.1 0L5 14.8V19Z" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m13.8 6 4.2 4.2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function IconoBombillo() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.7.5 1 1.2 1 2.1V17h6v-.2c0-.9.4-1.6 1-2.1A7 7 0 0 0 12 2Z" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconoMedalla() {
  return (
    <svg width="58" height="58" viewBox="0 0 58 58" fill="none" aria-hidden="true">
      <path d="M21 35h16l-2.3 17-5.7-4.2L23.3 52 21 35Z" fill="#22C55E" />
      <path d="M29 0 33.4 7.4 42 5.5l1.1 8.8 8.1 3.3-3.8 7.9 5.2 7-7.4 4.5.4 8.8-8.7 1.1L32 54l-7-5.2-7.9 3.8-3.3-8.1-8.8-1.1 1.9-8.6L0 29l6.9-5.8L5 14.6l8.8-1.1 3.3-8.1L25 9.2 29 0Z" fill="#FFC857" />
      <circle cx="29" cy="29" r="13" fill="#F59E0B" />
      <path d="m29 18 3.1 6.2 6.9 1-5 4.8 1.2 6.8L29 33.6l-6.2 3.2L24 30l-5-4.8 6.9-1L29 18Z" fill="#FFE9A8" />
    </svg>
  );
}

function IconoCorazon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 21s-7.5-4.7-9.6-9.4C.7 7.8 2.9 4 6.9 4c2 0 3.8 1 5.1 2.8C13.3 5 15.1 4 17.1 4c4 0 6.2 3.8 4.5 7.6C19.5 16.3 12 21 12 21Z" />
    </svg>
  );
}

function DecoracionHojas() {
  return (
    <svg viewBox="0 0 120 100" className="pointer-events-none absolute bottom-0 right-0 h-24 w-28 text-ada-purple opacity-75" fill="none" aria-hidden="true">
      <path d="M79 96C65 58 75 23 113 0c17 43 0 79-34 96Z" fill="currentColor" opacity="0.75" />
      <path d="M54 96C48 58 22 38 0 31c6 44 26 66 54 65Z" fill="currentColor" opacity="0.55" />
      <path d="M72 96C73 58 55 31 32 16c-4 45 12 72 40 80Z" fill="currentColor" opacity="0.9" />
    </svg>
  );
}

export default function SopaDeLetras({
  datos,
  grado = '5to',
  idMinijuego,
  reactivosBD,
  tituloActividad,
  descripcionActividad,
  onFinalizar,
}) {
  const navigate = useNavigate();
  const palabras = useMemo(() => {
    const origen = reactivosBD?.length
      ? reactivosBD.map((reactivo) => obtenerTextoReactivo(reactivo))
      : (datos?.palabras || DATOS_POR_DEFECTO.palabras);

    return [...new Set(origen.map(normalizarPalabra).filter(Boolean))];
  }, [datos, reactivosBD]);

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

  const tamanoGrid = useMemo(() => {
    const palabraMasLarga = Math.max(...palabras.map((palabra) => palabra.length), 0);
    return Math.max(datos?.tamanoGrid || DATOS_POR_DEFECTO.tamanoGrid, palabraMasLarga);
  }, [datos, palabras]);

  const juego = useMemo(() => {
    const palabrasDerechos = DATOS_POR_DEFECTO.palabras.every((palabra) => palabras.includes(palabra)) &&
      palabras.length === DATOS_POR_DEFECTO.palabras.length;

    if (palabrasDerechos) {
      return {
        grid: GRID_DERECHOS,
        ubicaciones: conColor(UBICACIONES_DERECHOS),
      };
    }

    return generarGrid(palabras, tamanoGrid);
  }, [palabras, tamanoGrid]);

  const [seleccion, setSeleccion] = useState([]);
  const [encontradas, setEncontradas] = useState([]);
  const [inicioArrastre, setInicioArrastre] = useState(null);
  const [arrastrando, setArrastrando] = useState(false);
  const [flashFound, setFlashFound] = useState('');
  const [mensajeAyuda, setMensajeAyuda] = useState('');
  const [mostrarPista, setMostrarPista] = useState(false);
  const [finalizando, setFinalizando] = useState(false);
  const seleccionRef = useRef([]);
  const arrastrandoRef = useRef(false);
  const arrastreRealRef = useRef(false);
  const ignorarClickPorArrastreRef = useRef(false);
  const punteroActivoRef = useRef(null);
  const gridRef = useRef(null);

  const actualizarSeleccion = useCallback((celdas) => {
    seleccionRef.current = celdas;
    setSeleccion(celdas);
  }, []);

  useEffect(() => {
    actualizarSeleccion([]);
    setEncontradas([]);
    setFlashFound('');
    setMensajeAyuda('');
  }, [juego, actualizarSeleccion]);

  useEffect(() => {
    if (!flashFound) return undefined;
    const timer = setTimeout(() => setFlashFound(''), 1500);
    return () => clearTimeout(timer);
  }, [flashFound]);

  const celdasEncontradas = useMemo(() => {
    const claves = new Map();
    juego.ubicaciones
      .filter((ubicacion) => encontradas.includes(ubicacion.palabra))
      .forEach((ubicacion) => {
        ubicacion.celdas.forEach((celda) => {
          claves.set(claveCelda(celda.fila, celda.col), ubicacion);
        });
      });
    return claves;
  }, [encontradas, juego]);

  const progreso = juego.ubicaciones.length
    ? Math.round((encontradas.length / juego.ubicaciones.length) * 100)
    : 0;
  const completo = juego.ubicaciones.length > 0 && encontradas.length === juego.ubicaciones.length;
  const puntajeActual = Object.keys(puntajePorPalabra).length
    ? encontradas.reduce((total, palabra) => total + (puntajePorPalabra[palabra] || 0), 0)
    : Math.round((encontradas.length / Math.max(juego.ubicaciones.length, 1)) * puntajeMaximo);
  const titulo = datos?.titulo || tituloActividad || DATOS_POR_DEFECTO.titulo;
  const descripcion = datos?.descripcion || descripcionActividad || DATOS_POR_DEFECTO.descripcion;
  const gradoEtiqueta = datos?.gradoEtiqueta || `${grado.replace('to', 'to')} grado`;
  // Sin un `datos` explicito (ruta generica desde GameLayout) no hay unidad real
  // disponible: mejor omitirla que mostrar una etiqueta de unidad inventada.
  const unidadEtiqueta = datos?.unidadEtiqueta;
  const columnas = juego.grid[0]?.length || 1;
  const totalPalabras = juego.ubicaciones.length;
  const progresoTexto = `${encontradas.length}/${totalPalabras} palabras`;

  const obtenerEstiloTrazo = (celdas, color) => {
    if (celdas.length < 2) return null;
    const inicio = celdas[0];
    const fin = celdas[celdas.length - 1];
    const dx = fin.col - inicio.col;
    const dy = fin.fila - inicio.fila;
    const distancia = Math.hypot(dx, dy) + 1;

    return {
      left: `${((inicio.col + 0.5) / columnas) * 100}%`,
      top: `${((inicio.fila + 0.5) / columnas) * 100}%`,
      width: `${(distancia / columnas) * 100}%`,
      height: `${68 / columnas}%`,
      backgroundColor: color,
      transform: `translateX(-${(0.5 / distancia) * 100}%) translateY(-50%) rotate(${Math.atan2(dy, dx)}rad)`,
      transformOrigin: 'left center',
    };
  };

  const marcarSeleccion = useCallback((celdas = seleccionRef.current) => {
    if (celdas.length < 2) {
      setMensajeAyuda('Selecciona la primera y la última letra de una palabra.');
      return false;
    }

    const ubicacionEncontrada = juego.ubicaciones.find((ubicacion) => (
      !encontradas.includes(ubicacion.palabra) &&
      coincideUbicacion(celdas, ubicacion.celdas)
    ));

    if (!ubicacionEncontrada) {
      setMensajeAyuda('Esa selección no coincide con una palabra pendiente.');
      actualizarSeleccion([]);
      return false;
    }

    setEncontradas((actuales) => (
      actuales.includes(ubicacionEncontrada.palabra)
        ? actuales
        : [...actuales, ubicacionEncontrada.palabra]
    ));
    setFlashFound(ubicacionEncontrada.palabra);
    setMensajeAyuda('');
    actualizarSeleccion([]);
    return true;
  }, [actualizarSeleccion, encontradas, juego]);

  const manejarClickCelda = (fila, col) => {
    if (ignorarClickPorArrastreRef.current) {
      ignorarClickPorArrastreRef.current = false;
      return;
    }

    const celda = { fila, col };
    const seleccionActual = seleccionRef.current;

    if (seleccionActual.length !== 1) {
      actualizarSeleccion([celda]);
      setMensajeAyuda('');
      return;
    }

    const siguiente = obtenerCeldasEntre(seleccionActual[0], celda);
    if (!siguiente || siguiente.length < 2) {
      actualizarSeleccion([celda]);
      return;
    }

    marcarSeleccion(siguiente);
  };

  // Pointer Events (no mouse-only): unifica mouse, touch y lapiz para que
  // arrastrar con el dedo en una tablet/celular funcione igual que con mouse.
  const iniciarArrastre = (event, fila, col) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    punteroActivoRef.current = event.pointerId;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    arrastreRealRef.current = false;
    ignorarClickPorArrastreRef.current = false;
    arrastrandoRef.current = true;
    setArrastrando(true);
    setInicioArrastre({ fila, col });
    setMensajeAyuda('');
  };

  const actualizarArrastre = (fila, col) => {
    if (!arrastrandoRef.current || !inicioArrastre) return;
    const celdas = obtenerCeldasEntre(inicioArrastre, { fila, col });
    if (!celdas) return;
    if (celdas.length > 1) arrastreRealRef.current = true;
    actualizarSeleccion(celdas);
  };

  // Con el puntero capturado, pointermove sigue disparando sobre el elemento
  // donde inicio el arrastre (no donde esta el dedo/cursor ahora), asi que
  // hay que ubicar la celda real bajo el puntero por coordenadas.
  const manejarMovimientoPuntero = (event) => {
    if (!arrastrandoRef.current || punteroActivoRef.current !== event.pointerId) return;
    const elemento = document.elementFromPoint(event.clientX, event.clientY);
    const celdaElemento = elemento?.closest?.('[data-fila][data-col]');
    if (!celdaElemento || !gridRef.current?.contains(celdaElemento)) return;
    actualizarArrastre(Number(celdaElemento.dataset.fila), Number(celdaElemento.dataset.col));
  };

  const finalizarArrastre = useCallback((event) => {
    if (!arrastrandoRef.current) return;
    if (event && event.pointerId !== undefined && punteroActivoRef.current !== event.pointerId) return;
    arrastrandoRef.current = false;
    punteroActivoRef.current = null;
    setArrastrando(false);
    setInicioArrastre(null);
    const huboArrastre = arrastreRealRef.current;
    arrastreRealRef.current = false;

    if (huboArrastre) {
      ignorarClickPorArrastreRef.current = true;
      marcarSeleccion();
      window.setTimeout(() => {
        ignorarClickPorArrastreRef.current = false;
      }, 0);
    }
  }, [marcarSeleccion]);

  // Respaldo: si el puntero se suelta o se cancela fuera del componente
  // (o el navegador nunca dispara el evento ahí), esto igual cierra el
  // arrastre para que la seleccion no se quede pegada en pantalla.
  useEffect(() => {
    if (!arrastrando) return undefined;
    window.addEventListener('pointerup', finalizarArrastre);
    window.addEventListener('pointercancel', finalizarArrastre);
    return () => {
      window.removeEventListener('pointerup', finalizarArrastre);
      window.removeEventListener('pointercancel', finalizarArrastre);
    };
  }, [arrastrando, finalizarArrastre]);

  const finalizarJuego = async () => {
    if (!completo) {
      marcarSeleccion();
      return;
    }

    if (finalizando) return;
    setFinalizando(true);

    try {
      const res = idMinijuego
        ? await registrarResultadoMinijuego(idMinijuego, puntajeActual)
        : null;

      onFinalizar?.({
        puntos: puntajeActual,
        completado: res?.completado ?? true,
        insignia: res?.completado ? (res?.nombre_insignia || null) : null,
        yaRegistrado: true,
      });
    } catch (error) {
      console.error('Error guardando sopa de letras', error);
      onFinalizar?.({ puntos: puntajeActual, completado: true });
    } finally {
      setFinalizando(false);
    }
  };

  if (palabras.length === 0 || juego.grid.length === 0) {
    return <div className="rounded-2xl bg-ada-warning-bg p-5 font-bold text-ada-warning-text">Preparando sopa de letras...</div>;
  }

  return (
    <div className="relative mx-auto w-full max-w-[1480px] space-y-7 overflow-hidden px-1 pb-6">
      {flashFound && (
        <div className="fixed left-1/2 top-6 z-[60] -translate-x-1/2 rounded-2xl bg-ada-purple px-6 py-3 text-sm font-black text-white shadow-lg">
          Encontraste {flashFound}
        </div>
      )}

      <header className="relative min-h-[178px] overflow-hidden rounded-[28px] bg-gradient-to-br from-white via-purple-50/75 to-white px-4 py-7 sm:px-8 lg:px-12 lg:py-9 xl:pr-[380px]">
        <img
          src={adiSaludando}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-14 top-1 hidden h-40 object-contain drop-shadow-2xl xl:block 2xl:right-20"
        />

        <div className="relative z-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-ada-purple-disabled px-4 py-2 text-sm font-black text-ada-purple">
            {gradoEtiqueta}
            {unidadEtiqueta && (
              <>
                <span aria-hidden="true">·</span>
                {unidadEtiqueta}
              </>
            )}
          </span>
          <h2 className="mt-4 max-w-4xl text-3xl font-black leading-tight text-ada-text sm:text-5xl">
            {titulo}
          </h2>
          <p className="mt-3 max-w-3xl text-base leading-7 text-ada-text-secondary sm:text-lg">
            {descripcion}
          </p>
        </div>
      </header>

      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_370px]">
        <section className="rounded-[28px] bg-white px-4 py-5 shadow-[0_18px_45px_rgba(91,70,224,0.08)] ring-1 ring-purple-100/80 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px] xl:grid-cols-[minmax(0,1fr)_300px] xl:gap-8">
            <div className="flex min-w-0 justify-center overflow-x-auto pb-2">
              <div className="w-full min-w-[420px] max-w-[720px] rounded-[26px] border border-ada-bg-secondary bg-white p-4 shadow-inner sm:min-w-[460px] sm:p-6 xl:p-7">
                <div
                  ref={gridRef}
                  className="relative grid aspect-square w-full touch-none gap-2 sm:gap-2.5"
                  onPointerMove={manejarMovimientoPuntero}
                  style={{
                    gridTemplateColumns: `repeat(${columnas}, minmax(0, 1fr))`,
                    gridTemplateRows: `repeat(${juego.grid.length}, minmax(0, 1fr))`,
                  }}
                >
                  <div className="pointer-events-none absolute inset-0 z-0">
                    {juego.ubicaciones
                      .filter((ubicacion) => encontradas.includes(ubicacion.palabra))
                      .map((ubicacion) => (
                        <span
                          key={ubicacion.palabra}
                          className="absolute rounded-full opacity-65"
                          style={obtenerEstiloTrazo(ubicacion.celdas, ubicacion.suave)}
                        />
                      ))}
                    {seleccion.length > 1 && (
                      <span
                        className="absolute rounded-full bg-ada-warning/70"
                        style={obtenerEstiloTrazo(seleccion, '#FDE68A')}
                      />
                    )}
                  </div>

                  {juego.grid.map((fila, filaIndice) => (
                    fila.map((letra, colIndice) => {
                      const clave = claveCelda(filaIndice, colIndice);
                      const estaSeleccionada = seleccion.some((celda) => celda.fila === filaIndice && celda.col === colIndice);
                      const encontrada = celdasEncontradas.get(clave);
                      const colorTexto = estaSeleccionada
                        ? '#8A5A00'
                        : encontrada?.color || '#202033';

                      return (
                        <button
                          key={clave}
                          type="button"
                          data-fila={filaIndice}
                          data-col={colIndice}
                          onPointerDown={(event) => iniciarArrastre(event, filaIndice, colIndice)}
                          onPointerUp={finalizarArrastre}
                          onClick={() => manejarClickCelda(filaIndice, colIndice)}
                          className="relative z-10 flex aspect-square min-h-0 w-full touch-none select-none items-center justify-center rounded-xl bg-transparent text-lg font-black leading-none transition-all hover:bg-ada-purple-disabled/60 focus:outline-none focus:ring-2 focus:ring-ada-purple sm:text-2xl 2xl:text-[28px]"
                          style={{ color: colorTexto }}
                          aria-label={`Letra ${letra}, fila ${filaIndice + 1}, columna ${colIndice + 1}`}
                        >
                          {letra}
                        </button>
                      );
                    })
                  ))}
                </div>
              </div>
            </div>

            <aside className="flex flex-col justify-between gap-7 border-ada-bg-secondary lg:border-l lg:pl-7 xl:pl-8">
              <div>
                <h3 className="mb-5 text-lg font-black text-ada-text">Palabras a encontrar</h3>
                <div className="space-y-4">
                  {juego.ubicaciones.map((ubicacion) => (
                    <div
                      key={ubicacion.palabra}
                      className="flex min-h-[54px] items-center gap-3 rounded-[18px] border border-ada-bg-secondary bg-white px-4 py-3 shadow-sm xl:min-h-[58px] xl:gap-4 xl:px-5"
                    >
                      <span className="h-4 w-4 shrink-0 rounded-full" style={{ backgroundColor: ubicacion.color }} />
                      <span className="min-w-0 break-words text-base font-black leading-tight text-ada-text">{ubicacion.palabra}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                {mensajeAyuda && (
                  <p className="mb-3 rounded-2xl bg-ada-warning-bg px-4 py-3 text-sm font-bold text-ada-warning-text">
                    {mensajeAyuda}
                  </p>
                )}
                {seleccion.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      actualizarSeleccion([]);
                      setMensajeAyuda('');
                    }}
                    className="mb-3 w-full rounded-[18px] border-2 border-ada-bg-secondary px-4 py-3 text-sm font-bold text-ada-text-secondary transition-colors hover:border-ada-purple hover:text-ada-purple"
                  >
                    Cancelar selección
                  </button>
                )}
                <button
                  type="button"
                  onClick={finalizarJuego}
                  disabled={finalizando}
                  className="flex min-h-[62px] w-full items-center justify-center gap-3 rounded-[18px] bg-ada-purple px-6 py-4 text-base font-black text-white shadow-[0_12px_22px_rgba(91,70,224,0.25)] transition-colors hover:bg-ada-purple-hover disabled:cursor-not-allowed disabled:bg-gray-300"
                >
                  <IconoLapiz />
                  {completo ? (finalizando ? 'Guardando...' : 'Continuar') : 'Marcar palabras'}
                </button>
              </div>
            </aside>
          </div>
        </section>

        <aside className="space-y-5">
          <div className="relative overflow-hidden rounded-[26px] bg-white p-6 shadow-[0_18px_45px_rgba(91,70,224,0.10)] ring-1 ring-purple-100/90">
            <div className="absolute -right-10 -top-12 h-28 w-28 rounded-full bg-ada-purple-disabled/70" aria-hidden="true" />
            <div className="relative z-10 flex items-start justify-between gap-4">
              <div>
                <h3 className="text-2xl font-black leading-tight text-ada-text">Tu progreso</h3>
                <p className="mt-1 text-sm font-bold text-ada-text-secondary">{progresoTexto}</p>
              </div>
              <span className="rounded-full bg-ada-purple-disabled px-4 py-2 text-lg font-black text-ada-purple">
                {progreso}%
              </span>
            </div>

            <div className="relative z-10 mt-6">
              <div className="h-4 overflow-hidden rounded-full bg-ada-purple-disabled shadow-inner">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-ada-purple to-ada-purple-light transition-all duration-300"
                  style={{ width: `${progreso}%` }}
                />
              </div>
            </div>

            <div className="relative z-10 mt-5 flex items-center justify-between gap-4">
              <p className="text-base font-bold text-ada-text-secondary">
                {completo ? '¡Completaste la sopa!' : '¡Vas por buen camino!'}
              </p>
              <IconoMedalla />
            </div>
          </div>

          <div className="relative min-h-[220px] overflow-hidden rounded-[26px] bg-white p-6 shadow-[0_18px_45px_rgba(91,70,224,0.08)] ring-1 ring-purple-100/80">
            <DecoracionHojas />
            <h3 className="mb-5 text-xl font-black text-ada-text">Palabras encontradas</h3>
            <div className="relative z-10 space-y-4">
              {juego.ubicaciones.map((ubicacion) => {
                const encontrada = encontradas.includes(ubicacion.palabra);
                return (
                  <div key={ubicacion.palabra} className="flex items-center gap-4">
                    {encontrada ? (
                      <CheckIcon color={ubicacion.color} />
                    ) : (
                      <span className="h-[22px] w-[22px] rounded-full border-2 border-gray-200 bg-white" />
                    )}
                    <span className={`min-w-0 break-words text-base font-black leading-tight ${encontrada ? 'text-ada-text' : 'text-gray-400'}`}>
                      {ubicacion.palabra}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative min-h-[160px] overflow-hidden rounded-[26px] bg-white p-6 shadow-[0_18px_45px_rgba(91,70,224,0.08)] ring-1 ring-purple-100/80">
            <DecoracionHojas />
            <div className="relative z-10 flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ada-purple-disabled text-ada-purple">
                <IconoCorazon />
              </div>
              <div>
                <h3 className="text-xl font-black text-ada-text">Recordatorio</h3>
                <p className="mt-2 text-sm leading-6 text-ada-text-secondary">
                  Nuestros derechos nos permiten vivir con dignidad, respeto e igualdad. ¡Todos tenemos los mismos!
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-[26px] bg-ada-purple-disabled p-6 shadow-[0_18px_45px_rgba(91,70,224,0.08)]">
            <div className="flex items-center gap-4">
              <img src={adiIdea} alt="Adi te acompaña" className="h-24 w-24 shrink-0 object-contain" />
              <div>
                <h3 className="text-lg font-black text-ada-purple">¿Necesitas una idea?</h3>
                <p className="mt-2 text-sm leading-6 text-ada-text-secondary">
                  Usa la pista para recibir una ayuda.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMostrarPista((valor) => !valor)}
              className="mt-5 flex min-h-[56px] w-full items-center justify-center gap-3 rounded-[18px] border-2 border-ada-purple bg-white px-5 py-3 text-base font-black text-ada-purple transition-colors hover:bg-purple-50"
            >
              <IconoBombillo />
              Ver pista
            </button>
            {mostrarPista && (
              <p className="mt-4 rounded-2xl bg-white/80 px-4 py-3 text-sm font-bold leading-6 text-ada-purple">
                Busca primero las palabras que están en línea recta: horizontal, vertical o diagonal.
              </p>
            )}
          </div>
        </aside>
      </div>

      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-3 px-1 py-2 text-base font-black text-ada-purple transition-colors hover:text-ada-purple-hover"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M19 12H5m6-6-6 6 6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Volver a actividades
      </button>
    </div>
  );
}

SopaDeLetras.titulo = 'Sopa de derechos';
SopaDeLetras.descripcion = 'Encuentra palabras clave relacionadas con derechos, respeto e igualdad.';
SopaDeLetras.pantallaCompleta = true;
