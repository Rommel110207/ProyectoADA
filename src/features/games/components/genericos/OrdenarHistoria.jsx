import React, { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import adiSaludando from '../../../../assets/adi_saludando.svg';
import adiIdea from '../../../../assets/adi_idea.svg';
import adiCelebrando from '../../../../assets/adi_celebrando.svg';
import adiAlerta from '../../../../assets/adi_alerta.svg';
import { useNavigate } from 'react-router-dom';
import { obtenerPasosReactivo, responderReactivoOrden, registrarResultadoMinijuego } from '../../gameService';

const VISUAL_CONFIG = [
  { emoji: '📘', iconBg: '#EDE9FE', accent: '#7C3AED' },
  { emoji: '❤️', iconBg: '#FCE7F3', accent: '#EC4899' },
  { emoji: '📢', iconBg: '#E0E7FF', accent: '#4F46E5' },
  { emoji: '🛡️', iconBg: '#D1FAE5', accent: '#059669' },
  { emoji: '💡', iconBg: '#FEF3C7', accent: '#D97706' },
  { emoji: '🌍', iconBg: '#CCFBF1', accent: '#0D9488' },
];

function Leaves({ flip = false }) {
  return (
    <svg
      width="80" height="90"
      viewBox="0 0 80 90"
      fill="none"
      style={{ transform: flip ? 'scaleX(-1)' : undefined }}
    >
      <path d="M20 80 C5 60 0 30 25 10 C40 35 45 65 20 80Z" fill="#7C3AED" opacity="0.85" />
      <path d="M35 75 C25 55 28 30 50 20 C55 45 48 68 35 75Z" fill="#5B21B6" opacity="0.7" />
      <path d="M50 70 C42 52 48 32 65 28 C68 50 62 66 50 70Z" fill="#7C3AED" opacity="0.5" />
    </svg>
  );
}

export default function OrdenarHistoria({ grado, idMinijuego, reactivosBD, tituloActividad, descripcionActividad, onFinalizar }) {
  const navigate = useNavigate();
  const [indiceActual, setIndiceActual] = useState(0);
  const [pasos, setPasos] = useState([]);
  const [slots, setSlots] = useState([]);
  const [cargandoPasos, setCargandoPasos] = useState(true);
  const [errorPasos, setErrorPasos] = useState('');
  const [seleccion, setSeleccion] = useState(null); // { idOpcion, origen: 'pool' | slotIndex }
  const [arrastrando, setArrastrando] = useState(null);
  const [slotSobre, setSlotSobre] = useState(null);

  const [comprobado, setComprobado] = useState(false);
  const [esCorrecto, setEsCorrecto] = useState(false);
  const [mensajeAdi, setMensajeAdi] = useState('');
  const [explicacion, setExplicacion] = useState('');
  const [puntos, setPuntos] = useState(0);
  const [historiasCompletadas, setHistoriasCompletadas] = useState(0);
  const [juegoTerminado, setJuegoTerminado] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [mostrarPista, setMostrarPista] = useState(false);

  const dragIdRef = useRef(null);
  const dragOrigenRef = useRef('pool');

  const historiaActual = reactivosBD?.[indiceActual];
  const totalHistorias = reactivosBD?.length || 0;
  const totalPasos = pasos.length;
  const progreso = totalHistorias ? Math.min(100, Math.round((historiasCompletadas / totalHistorias) * 100)) : 0;

  useEffect(() => {
    const cargarPasos = async () => {
      if (!historiaActual) return;
      setCargandoPasos(true);
      setPasos([]);
      setSlots([]);
      setSeleccion(null);
      setComprobado(false);
      setEsCorrecto(false);
      setMensajeAdi('');
      setExplicacion('');
      try {
        setErrorPasos('');
        const data = await obtenerPasosReactivo(historiaActual.idreactivo);
        setPasos(data || []);
        setSlots(Array((data || []).length).fill(null));
      } catch (error) {
        console.error('Error al cargar los pasos', error);
        setPasos([]);
        setErrorPasos('No se pudieron cargar los pasos de esta historia.');
      } finally {
        setCargandoPasos(false);
      }
    };
    cargarPasos();
  }, [historiaActual]);

  const visualPorId = {};
  pasos.forEach((paso, indice) => { visualPorId[paso.idopcion] = VISUAL_CONFIG[indice % VISUAL_CONFIG.length]; });

  const colocarEnSlot = (idOpcion, origen, destino) => {
    if (comprobado) return;
    setSlots((prev) => {
      const siguiente = [...prev];
      if (typeof origen === 'number') siguiente[origen] = null;
      siguiente[destino] = idOpcion;
      return siguiente;
    });
    setSeleccion(null);
  };

  const regresarAlBanco = (slotIndice) => {
    if (comprobado) return;
    setSlots((prev) => {
      const siguiente = [...prev];
      siguiente[slotIndice] = null;
      return siguiente;
    });
    setSeleccion(null);
  };

  const manejarClickBanco = (idOpcion) => {
    if (comprobado) return;
    setSeleccion((actual) => (actual?.idOpcion === idOpcion ? null : { idOpcion, origen: 'pool' }));
  };

  const manejarClickSlot = (slotIndice) => {
    if (comprobado) return;
    const idEnSlot = slots[slotIndice];
    if (seleccion) {
      colocarEnSlot(seleccion.idOpcion, seleccion.origen, slotIndice);
      return;
    }
    if (idEnSlot) setSeleccion({ idOpcion: idEnSlot, origen: slotIndice });
  };

  const manejarDragStart = (idOpcion, origen) => {
    dragIdRef.current = idOpcion;
    dragOrigenRef.current = origen;
    setArrastrando(idOpcion);
  };

  const manejarDropSlot = (slotIndice) => {
    const idOpcion = dragIdRef.current;
    if (!idOpcion) return;
    colocarEnSlot(idOpcion, dragOrigenRef.current, slotIndice);
    setArrastrando(null);
    setSlotSobre(null);
  };

  const manejarDropBanco = () => {
    const origen = dragOrigenRef.current;
    if (typeof origen === 'number') regresarAlBanco(origen);
    setArrastrando(null);
    setSlotSobre(null);
  };

  const filledCount = slots.filter(Boolean).length;
  const listoParaComprobar = totalPasos > 0 && filledCount === totalPasos && !comprobado && !procesando;

  const comprobarOrden = useCallback(async () => {
    if (!listoParaComprobar) return;
    setProcesando(true);
    try {
      const resultado = await responderReactivoOrden(historiaActual.idreactivo, slots);
      setComprobado(true);
      setEsCorrecto(resultado.es_correcta);
      setMensajeAdi(resultado.mensaje);
      setExplicacion(resultado.explicacion);
      if (resultado.es_correcta) setPuntos((prev) => prev + resultado.puntaje_obtenido);
    } catch (error) {
      console.error('Error al validar el orden', error);
    } finally {
      setProcesando(false);
    }
  }, [listoParaComprobar, historiaActual, slots]);

  const reintentar = () => {
    setComprobado(false);
    setEsCorrecto(false);
    setMensajeAdi('');
    setExplicacion('');
  };

  const finalizarJuego = useCallback(async (puntosFinal) => {
    try {
      const res = await registrarResultadoMinijuego(idMinijuego, puntosFinal);
      setJuegoTerminado(true);
      onFinalizar?.({
        puntos: puntosFinal,
        completado: res?.completado,
        insignia: res?.insignia_otorgada ? (res?.nombre_insignia || null) : null,
        primeraVez: res?.primera_vez ?? true,
        yaRegistrado: true,
      });
    } catch (error) {
      console.error('Error guardando el resultado final', error);
      setJuegoTerminado(true);
      onFinalizar?.({ puntos: puntosFinal, completado: false });
    }
  }, [idMinijuego, onFinalizar]);

  const siguienteHistoria = () => {
    const completadasAhora = historiasCompletadas + 1;
    setHistoriasCompletadas(completadasAhora);
    if (indiceActual + 1 < totalHistorias) {
      setIndiceActual((prev) => prev + 1);
    } else {
      finalizarJuego(puntos);
    }
  };

  if (!reactivosBD || reactivosBD.length === 0) {
    return <div className="rounded-2xl bg-amber-50 p-4 font-bold text-amber-800">Cargando reactivos del servidor...</div>;
  }
  if (juegoTerminado) return null;

  const gradoEtiqueta = grado ? `${grado} grado` : null;

  return (
    <div className="font-['Nunito',sans-serif]" style={{ background: '#F8F9FD' }}>

      {/* Encabezado */}
      <div className="mb-6 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          {gradoEtiqueta && (
            <span className="mb-3 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold" style={{ background: '#EDE9FE', color: '#5B21B6' }}>
              {gradoEtiqueta}
            </span>
          )}
          <h1 className="text-3xl font-black leading-tight sm:text-4xl" style={{ color: '#111827' }}>
            {tituloActividad || 'Ordena la historia'}
          </h1>
          <p className="mt-2 max-w-2xl text-base" style={{ color: '#6B7280' }}>
            {descripcionActividad || 'Arrastra cada tarjeta al lugar correcto para armar la secuencia.'}
          </p>
        </div>
        <div className="hidden items-end gap-4 lg:flex">
          <img src={adiSaludando} alt="Adi" className="h-24 w-24 object-contain drop-shadow-xl" />
          <div className="w-56 rounded-2xl bg-white p-4 shadow-sm">
            <p className="mb-2 text-sm font-bold" style={{ color: '#111827' }}>Tu progreso</p>
            <div className="flex items-center gap-2">
              <div className="h-3 flex-1 overflow-hidden rounded-full" style={{ background: '#E5E7EB' }}>
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${progreso}%`, background: 'linear-gradient(90deg,#7C3AED,#5B21B6)' }} />
              </div>
              <span className="text-sm font-bold" style={{ color: '#7C3AED' }}>{progreso}%</span>
            </div>
            <p className="mt-2 text-xs" style={{ color: '#6B7280' }}>¡Vas por buen camino! 🏅</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">

        {/* Area de la secuencia */}
        <div className="flex-1">
          <div className="relative overflow-hidden rounded-3xl bg-white p-6 shadow-sm">

            {comprobado && (
              <div className={`mb-5 flex items-center gap-3 rounded-2xl px-5 py-3 text-sm font-bold ${esCorrecto ? 'text-emerald-800' : 'text-red-800'}`} style={{ background: esCorrecto ? '#DCFCE7' : '#FEE2E2' }}>
                <img src={esCorrecto ? adiCelebrando : adiAlerta} alt="" className="h-10 w-10 object-contain" />
                <div>
                  <p>{mensajeAdi || (esCorrecto ? '¡El orden es correcto!' : 'El orden no es correcto todavía.')}</p>
                  {explicacion && <p className="mt-1 text-xs font-normal opacity-80">{explicacion}</p>}
                </div>
              </div>
            )}

            {errorPasos && (
              <div className="mb-5 rounded-2xl bg-red-50 px-5 py-3 text-sm font-bold text-red-800">{errorPasos}</div>
            )}

            <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold" style={{ background: '#EDE9FE', color: '#7C3AED' }}>
                Secuencia de {totalPasos || '...'} pasos
              </span>
              {totalHistorias > 1 && (
                <span className="rounded-full px-3 py-1.5 text-sm font-bold" style={{ background: '#F3F4F6', color: '#6B7280' }}>
                  Historia {indiceActual + 1} de {totalHistorias}
                </span>
              )}
            </div>

            {cargandoPasos ? (
              <div className="py-10 text-center font-bold" style={{ color: '#9CA3AF' }}>Cargando pasos...</div>
            ) : (
              <>
                {/* Slots */}
                <div
                  className="mb-8 grid items-center gap-2"
                  style={{ gridTemplateColumns: Array.from({ length: totalPasos }, () => '1fr').join(' auto ') }}
                >
                  {Array.from({ length: totalPasos }, (_, indice) => {
                    const idEnSlot = slots[indice];
                    const paso = pasos.find((p) => p.idopcion === idEnSlot);
                    const visual = idEnSlot ? visualPorId[idEnSlot] : null;
                    const isOver = slotSobre === indice;
                    const isSelectedDest = !!seleccion && !idEnSlot;

                    return (
                      <Fragment key={indice}>
                        <div className="relative flex flex-col items-center">
                          <div className="absolute -top-4 left-1/2 z-10 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full text-sm font-black text-white" style={{ background: '#5B21B6' }}>
                            {indice + 1}
                          </div>
                          <div
                            className="mt-2 flex h-36 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-all duration-200"
                            style={{
                              borderColor: isOver || isSelectedDest ? '#7C3AED' : '#C4B5FD',
                              background: isOver ? '#F5F3FF' : '#FAFAFA',
                            }}
                            onDragOver={(evento) => { evento.preventDefault(); setSlotSobre(indice); }}
                            onDragLeave={() => setSlotSobre(null)}
                            onDrop={() => manejarDropSlot(indice)}
                            onClick={() => manejarClickSlot(indice)}
                          >
                            {paso ? (
                              <div className="flex flex-col items-center gap-2 px-3 text-center">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl text-xl" style={{ background: visual.iconBg }}>
                                  {visual.emoji}
                                </div>
                                <p className="text-sm font-bold leading-tight" style={{ color: '#374151' }}>{paso.texto}</p>
                              </div>
                            ) : (
                              <span className="text-3xl" style={{ color: '#C4B5FD' }}>+</span>
                            )}
                          </div>
                        </div>
                        {indice < totalPasos - 1 && (
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="mt-2 flex-shrink-0">
                            <path d="M5 12h14M13 6l6 6-6 6" stroke="#C4B5FD" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </Fragment>
                    );
                  })}
                </div>

                <div className="mb-5 border-t" style={{ borderColor: '#F3F4F6' }} />

                {/* Banco de tarjetas */}
                <div onDragOver={(evento) => evento.preventDefault()} onDrop={manejarDropBanco}>
                  <div className="mb-4 flex items-center gap-2">
                    <span className="text-lg">👆</span>
                    <p className="text-sm font-semibold" style={{ color: '#7C3AED' }}>
                      Pasos disponibles <span style={{ color: '#9CA3AF', fontWeight: 400 }}>(arrastra cada tarjeta a su lugar)</span>
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {pasos.map((paso) => {
                      const enBanco = !slots.includes(paso.idopcion);
                      const visual = visualPorId[paso.idopcion];
                      if (!enBanco) {
                        return <div key={paso.idopcion} className="h-20 rounded-2xl border-2 border-dashed" style={{ borderColor: '#E5E7EB' }} />;
                      }
                      const seleccionado = seleccion?.idOpcion === paso.idopcion;
                      return (
                        <div
                          key={paso.idopcion}
                          draggable={!comprobado}
                          onDragStart={() => manejarDragStart(paso.idopcion, 'pool')}
                          onDragEnd={() => setArrastrando(null)}
                          onClick={() => manejarClickBanco(paso.idopcion)}
                          className="flex cursor-grab select-none items-center gap-3 rounded-2xl border-2 px-4 py-4 transition-all duration-150 active:cursor-grabbing"
                          style={{
                            borderColor: seleccionado ? '#7C3AED' : '#E5E7EB',
                            boxShadow: seleccionado ? '0 0 0 3px #7C3AED30' : '0 1px 4px rgba(0,0,0,0.06)',
                            opacity: arrastrando === paso.idopcion ? 0.5 : 1,
                            background: seleccionado ? '#F5F3FF' : 'white',
                          }}
                        >
                          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl text-xl" style={{ background: visual.iconBg }}>
                            {visual.emoji}
                          </div>
                          <span className="flex-1 text-sm font-bold" style={{ color: '#374151' }}>{paso.texto}</span>
                        </div>
                      );
                    })}
                    {totalPasos > 0 && filledCount === totalPasos && (
                      <p className="col-span-full py-2 text-center text-sm italic" style={{ color: '#9CA3AF' }}>Todos los pasos están colocados.</p>
                    )}
                  </div>
                </div>

                <div className="relative mt-8 flex justify-end">
                  <div className="pointer-events-none absolute bottom-0 right-0 opacity-70">
                    <Leaves flip />
                  </div>
                  {!comprobado ? (
                    <button
                      onClick={comprobarOrden}
                      disabled={!listoParaComprobar}
                      className="relative z-10 rounded-2xl px-12 py-4 text-base font-black text-white transition-all duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                      style={{ background: 'linear-gradient(135deg,#5B21B6,#7C3AED)' }}
                    >
                      {procesando ? 'Comprobando...' : 'Comprobar orden'}
                    </button>
                  ) : esCorrecto ? (
                    <button
                      onClick={siguienteHistoria}
                      className="relative z-10 rounded-2xl px-12 py-4 text-base font-black text-white transition-all duration-200 active:scale-95"
                      style={{ background: 'linear-gradient(135deg,#10B981,#059669)' }}
                    >
                      {indiceActual + 1 < totalHistorias ? 'Siguiente ➡️' : 'Terminar 🏁'}
                    </button>
                  ) : (
                    <button
                      onClick={reintentar}
                      className="relative z-10 rounded-2xl bg-amber-400 px-12 py-4 text-base font-black text-amber-900 transition-all duration-200 hover:bg-amber-500 active:scale-95"
                    >
                      Reintentar 🔄
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="flex w-full flex-col gap-4 lg:w-72">
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <p className="mb-3 text-sm font-bold" style={{ color: '#111827' }}>Secuencia actual</p>
            <div className="flex flex-col gap-2">
              {Array.from({ length: totalPasos }, (_, indice) => {
                const idEnSlot = slots[indice];
                const paso = pasos.find((p) => p.idopcion === idEnSlot);
                return (
                  <div key={indice} className="flex items-center gap-3">
                    <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-black" style={{ background: paso ? '#5B21B6' : '#E5E7EB', color: paso ? 'white' : '#9CA3AF' }}>
                      {indice + 1}
                    </div>
                    <span className="truncate text-xs font-semibold" style={{ color: paso ? '#374151' : '#9CA3AF' }}>
                      {paso ? paso.texto : 'Vacío'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex gap-3">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl" style={{ background: '#EDE9FE' }}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M8 1C8 1 3 4 3 9a5 5 0 0010 0C13 4 8 1 8 1Z" fill="#7C3AED" />
                  <circle cx="8" cy="9" r="2" fill="white" />
                </svg>
              </div>
              <div>
                <p className="mb-1 text-sm font-bold" style={{ color: '#111827' }}>Recordatorio</p>
                <p className="text-xs leading-relaxed" style={{ color: '#6B7280' }}>{historiaActual?.enunciado || 'Piensa en qué acción debería pasar primero para actuar con respeto.'}</p>
              </div>
            </div>
            <div className="pointer-events-none absolute bottom-0 right-0 opacity-40">
              <Leaves flip />
            </div>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center gap-3">
              <img src={adiIdea} alt="Adi" className="h-10 w-10 flex-shrink-0 object-contain" />
              <p className="text-sm font-bold" style={{ color: '#111827' }}>¿Necesitas una pista?</p>
            </div>
            <p className="mb-3 text-xs" style={{ color: '#6B7280' }}>Fíjate en qué paso tendría que ocurrir antes que los demás para resolver la situación con respeto.</p>
            <button
              onClick={() => setMostrarPista((visible) => !visible)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border-2 px-4 py-2.5 text-sm font-bold transition-all duration-200 hover:bg-purple-50 active:scale-95"
              style={{ borderColor: '#7C3AED', color: '#7C3AED' }}
            >
              Ver pista
            </button>
            {mostrarPista && <p className="mt-3 text-xs font-semibold" style={{ color: '#5B21B6' }}>Ordena los pasos pensando en cuál ayuda primero a calmar la situación.</p>}
          </div>
        </div>
      </div>

      <div className="mt-8">
        <button
          onClick={() => navigate(grado ? `/ruta-aprendizaje/${grado}` : -1)}
          className="inline-flex items-center gap-2 text-sm font-semibold transition-opacity hover:opacity-70"
          style={{ color: '#7C3AED' }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M10 3L5 8l5 5" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Volver a actividades
        </button>
      </div>
    </div>
  );
}

OrdenarHistoria.pantallaCompleta = true;
