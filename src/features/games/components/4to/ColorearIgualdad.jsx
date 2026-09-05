import { useCallback, useEffect, useRef, useState } from 'react';
import escenaColorear from '../../../../assets/games/colorear-igualdad-lineas.svg';
import { obtenerMinijuegoPorId, registrarResultadoMinijuego } from '../../gameService';

const ANCHO_DIBUJO = 2134;
const ALTO_DIBUJO = 1599;
const UMBRAL_PINTADO = 20; // % minimo del lienzo pintado para habilitar "Terminar dibujo"
const PUNTOS_POR_DEFECTO = 50;
const MAX_HISTORIAL = 15;
const LADO_MUESTRA = 120; // lienzo reducido para estimar el % pintado sin recorrer cada pixel

const COLORES = [
  '#5B2DBD',
  '#7C4FFF',
  '#18AFA5',
  '#FFC857',
  '#FF6B8A',
  '#4BA3FF',
  '#63C174',
  '#FF914D',
  '#8B5E3C',
  '#202033',
];

const TAMANOS_PINCEL = [
  { id: 'pequeno', etiqueta: 'Pequeño', valor: 26 },
  { id: 'mediano', etiqueta: 'Mediano', valor: 54 },
  { id: 'grande', etiqueta: 'Grande', valor: 100 },
];

export default function ColorearIgualdad({ idMinijuego, onFinalizar }) {
  const canvasRef = useRef(null);
  const dibujandoRef = useRef(false);
  const ultimaPosicionRef = useRef(null);
  const historialRef = useRef([]);

  const [minijuego, setMinijuego] = useState(null);
  const [colorSeleccionado, setColorSeleccionado] = useState(COLORES[0]);
  const [herramienta, setHerramienta] = useState('pincel');
  const [tamanoPincel, setTamanoPincel] = useState(TAMANOS_PINCEL[1].valor);
  const [porcentajePintado, setPorcentajePintado] = useState(0);
  const [puedeDeshacer, setPuedeDeshacer] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!idMinijuego) return;
    obtenerMinijuegoPorId(idMinijuego).then(setMinijuego).catch(() => {});
  }, [idMinijuego]);

  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.width = ANCHO_DIBUJO;
    canvas.height = ALTO_DIBUJO;
  }, []);

  const obtenerPosicion = (evento) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (evento.clientX - rect.left) * (canvas.width / rect.width),
      y: (evento.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const trazarSegmento = (desde, hasta) => {
    const ctx = canvasRef.current.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = tamanoPincel;
    ctx.globalCompositeOperation = herramienta === 'borrador' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = colorSeleccionado;
    ctx.beginPath();
    ctx.moveTo(desde.x, desde.y);
    // Un desplazamiento minimo garantiza que un simple toque tambien pinte un punto.
    ctx.lineTo(hasta.x + 0.01, hasta.y + 0.01);
    ctx.stroke();
  };

  const calcularPorcentajePintado = useCallback(() => {
    const muestra = document.createElement('canvas');
    muestra.width = LADO_MUESTRA;
    muestra.height = LADO_MUESTRA;
    const ctxMuestra = muestra.getContext('2d');
    ctxMuestra.drawImage(canvasRef.current, 0, 0, LADO_MUESTRA, LADO_MUESTRA);
    const { data } = ctxMuestra.getImageData(0, 0, LADO_MUESTRA, LADO_MUESTRA);

    let pintados = 0;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] > 10) pintados += 1;
    }
    const porcentaje = Math.min(100, Math.round((pintados / (LADO_MUESTRA * LADO_MUESTRA)) * 100));
    setPorcentajePintado(porcentaje);
  }, []);

  const guardarEnHistorial = () => {
    historialRef.current.push(canvasRef.current.toDataURL());
    if (historialRef.current.length > MAX_HISTORIAL) historialRef.current.shift();
    setPuedeDeshacer(true);
  };

  const iniciarTrazo = (evento) => {
    evento.preventDefault();
    canvasRef.current.setPointerCapture?.(evento.pointerId);
    guardarEnHistorial();
    dibujandoRef.current = true;
    const posicion = obtenerPosicion(evento);
    ultimaPosicionRef.current = posicion;
    trazarSegmento(posicion, posicion);
  };

  const moverTrazo = (evento) => {
    if (!dibujandoRef.current) return;
    const posicion = obtenerPosicion(evento);
    trazarSegmento(ultimaPosicionRef.current, posicion);
    ultimaPosicionRef.current = posicion;
  };

  const terminarTrazo = () => {
    if (!dibujandoRef.current) return;
    dibujandoRef.current = false;
    calcularPorcentajePintado();
  };

  const deshacer = () => {
    if (historialRef.current.length === 0) return;
    const anterior = historialRef.current.pop();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const imagen = new Image();
    imagen.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(imagen, 0, 0);
      calcularPorcentajePintado();
    };
    imagen.src = anterior;
    setPuedeDeshacer(historialRef.current.length > 0);
  };

  const reiniciar = () => {
    const canvas = canvasRef.current;
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    historialRef.current = [];
    setPuedeDeshacer(false);
    setPorcentajePintado(0);
  };

  const actividadLista = porcentajePintado >= UMBRAL_PINTADO;

  const finalizarActividad = async () => {
    if (guardando || !actividadLista) return;
    setGuardando(true);
    setError('');
    const puntos = Number(minijuego?.puntosrecompensa) || PUNTOS_POR_DEFECTO;

    try {
      // La actividad es de participacion libre, sin respuesta correcta: el
      // cliente solo decide CUANDO habilitar el boton (umbral pintado).
      // Si hubo insignia y el resultado quedo "completado" lo decide el
      // servidor, nunca este componente.
      const resultado = idMinijuego ? await registrarResultadoMinijuego(idMinijuego, puntos) : null;
      onFinalizar?.({
        puntos,
        completado: resultado?.completado ?? true,
        insignia: resultado?.insignia_otorgada ? (resultado?.nombre_insignia || null) : null,
        primeraVez: resultado?.primera_vez ?? true,
        yaRegistrado: true,
      });
    } catch (err) {
      console.error('Error guardando Colorea la cultura de paz', err);
      setError('No se pudo guardar tu dibujo. Intenta de nuevo.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-normal text-gray-500">Actividad creativa · Cultura de paz</p>
          <h2 className="text-2xl font-bold text-gray-800">Colorea la cultura de paz</h2>
          <p className="mt-1 text-sm text-gray-500">Dale vida a la escena y representa una convivencia basada en el respeto y el diálogo.</p>
        </div>
        <span className="shrink-0 self-start rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-[#5B46E0] sm:self-auto">{porcentajePintado}% pintado</span>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_260px]">
        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
          <div
            className="relative w-full touch-none select-none overflow-hidden rounded-xl border border-purple-100 bg-white"
            style={{ aspectRatio: `${ANCHO_DIBUJO} / ${ALTO_DIBUJO}` }}
          >
            <canvas
              ref={canvasRef}
              role="img"
              aria-label="Lienzo para colorear la escena de convivencia escolar"
              className="absolute inset-0 h-full w-full touch-none"
              onPointerDown={iniciarTrazo}
              onPointerMove={moverTrazo}
              onPointerUp={terminarTrazo}
              onPointerLeave={terminarTrazo}
              onPointerCancel={terminarTrazo}
            />
            <img
              src={escenaColorear}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
              style={{ objectFit: 'contain' }}
            />
          </div>
          {error && <p className="mt-3 text-sm font-semibold text-red-600">{error}</p>}
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h3 className="mb-3 text-lg font-bold text-gray-800">Elige un color</h3>
            <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Paleta de colores">
              {COLORES.map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`Color ${color}`}
                  aria-pressed={herramienta === 'pincel' && colorSeleccionado === color}
                  onClick={() => {
                    setColorSeleccionado(color);
                    setHerramienta('pincel');
                  }}
                  className={`h-9 w-9 rounded-full border-4 transition-transform hover:scale-105 ${herramienta === 'pincel' && colorSeleccionado === color ? 'border-[#202033] ring-2 ring-[#5B46E0] ring-offset-2' : 'border-white shadow ring-1 ring-gray-200'}`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h3 className="mb-3 text-lg font-bold text-gray-800">Pincel</h3>
            <div className="grid grid-cols-3 gap-2">
              {TAMANOS_PINCEL.map((tamano) => (
                <button
                  key={tamano.id}
                  type="button"
                  aria-pressed={tamanoPincel === tamano.valor}
                  onClick={() => setTamanoPincel(tamano.valor)}
                  className={`rounded-lg px-2 py-2 text-xs font-semibold transition-colors ${tamanoPincel === tamano.valor ? 'bg-[#5B46E0] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  {tamano.etiqueta}
                </button>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-gray-100 p-1">
              <button
                type="button"
                onClick={() => setHerramienta('pincel')}
                aria-pressed={herramienta === 'pincel'}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${herramienta === 'pincel' ? 'bg-white text-[#5B46E0] shadow-sm' : 'text-gray-500 hover:text-gray-800'}`}
              >
                Pintar
              </button>
              <button
                type="button"
                onClick={() => setHerramienta('borrador')}
                aria-pressed={herramienta === 'borrador'}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${herramienta === 'borrador' ? 'bg-white text-[#5B46E0] shadow-sm' : 'text-gray-500 hover:text-gray-800'}`}
              >
                Borrador
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={deshacer}
                disabled={!puedeDeshacer}
                className="rounded-lg bg-gray-100 px-3 py-2 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ↶ Deshacer
              </button>
              <button
                type="button"
                onClick={reiniciar}
                className="rounded-lg bg-gray-100 px-3 py-2 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-200"
              >
                ⟲ Reiniciar
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-purple-50/60 p-5 text-sm text-[#4A36C4]">
            Colorea libremente. Mientras pintas, piensa en cómo podemos convivir con respeto en la escuela.
          </div>

          <button
            type="button"
            onClick={finalizarActividad}
            disabled={!actividadLista || guardando}
            className={`w-full rounded-xl px-6 py-3 font-semibold transition-colors ${actividadLista && !guardando ? 'bg-[#5B46E0] text-white hover:bg-[#4A36C4]' : 'cursor-not-allowed bg-gray-300 text-gray-500'}`}
          >
            {guardando ? 'Guardando...' : actividadLista ? 'Terminar dibujo' : `Pinta al menos ${UMBRAL_PINTADO}% para terminar`}
          </button>
        </aside>
      </div>
    </div>
  );
}

ColorearIgualdad.pantallaCompleta = true;
