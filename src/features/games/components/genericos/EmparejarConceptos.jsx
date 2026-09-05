import React, { useState, useEffect, useRef, useCallback } from 'react';
import { obtenerPasosEmparejamiento, responderReactivoEmparejar, registrarResultadoMinijuego } from '../../gameService';

const VISUAL_CONFIG = [
  { emoji: '📘', iconBg: '#EDE9FE', lineColor: '#7C3AED' },
  { emoji: '❤️', iconBg: '#FCE7F3', lineColor: '#EC4899' },
  { emoji: '📢', iconBg: '#E0E7FF', lineColor: '#4F46E5' },
  { emoji: '🛡️', iconBg: '#D1FAE5', lineColor: '#059669' },
  { emoji: '💡', iconBg: '#FEF3C7', lineColor: '#D97706' },
  { emoji: '🌍', iconBg: '#CCFBF1', lineColor: '#0D9488' },
  { emoji: '🌟', iconBg: '#EDE9FE', lineColor: '#7C3AED' },
];

function Leaves({ flip = false }) {
  return (
    <svg
      width="80" height="90"
      viewBox="0 0 80 90"
      fill="none"
      style={{ transform: flip ? 'scaleX(-1)' : undefined }}
    >
      <path d="M20 80 C5 60 0 30 25 10 C40 35 45 65 20 80Z" fill="#7C3AED" opacity="0.85"/>
      <path d="M35 75 C25 55 28 30 50 20 C55 45 48 68 35 75Z" fill="#5B21B6" opacity="0.7"/>
      <path d="M50 70 C42 52 48 32 65 28 C68 50 62 66 50 70Z" fill="#7C3AED" opacity="0.5"/>
    </svg>
  );
}

export default function EmparejarConceptos({ idMinijuego, reactivosBD, onFinalizar }) {
  const [indiceActual, setIndiceActual] = useState(0);
  const [conceptos, setConceptos] = useState([]);
  const [definiciones, setDefiniciones] = useState([]);
  const [cargandoPasos, setCargandoPasos] = useState(true);

  const [seleccionConcepto, setSeleccionConcepto] = useState(null);
  const [seleccionDefinicion, setSeleccionDefinicion] = useState(null);
  const [parejas, setParejas] = useState([]);

  const [comprobado, setComprobado] = useState(false);
  const [esCorrecto, setEsCorrecto] = useState(false);
  const [mensajeAdi, setMensajeAdi] = useState('');
  const [explicacion, setExplicacion] = useState('');
  const [puntos, setPuntos] = useState(0);
  const [juegoTerminado, setJuegoTerminado] = useState(false);
  const [procesando, setProcesando] = useState(false);

  const containerRef = useRef(null);
  const leftDotRefs = useRef({});
  const rightDotRefs = useRef({});
  const [lines, setLines] = useState([]);

  const reactivoActual = reactivosBD?.[indiceActual];
  const totalReactivos = reactivosBD?.length || 0;

  useEffect(() => {
    const cargar = async () => {
      if (!reactivoActual) return;
      setCargandoPasos(true);
      try {
        const data = await obtenerPasosEmparejamiento(reactivoActual.idreactivo);
        setConceptos(data?.conceptos || []);
        setDefiniciones(data?.definiciones || []);
        setParejas([]);
        setSeleccionConcepto(null);
        setSeleccionDefinicion(null);
        setComprobado(false);
        setEsCorrecto(false);
      } catch (error) {
        console.error('Error al cargar conceptos y definiciones', error);
      } finally {
        setCargandoPasos(false);
      }
    };
    cargar();
  }, [reactivoActual]);

  const recalcLines = useCallback(() => {
    if (!containerRef.current) return;
    const cRect = containerRef.current.getBoundingClientRect();
    const newLines = [];
    parejas.forEach(({ id_concepto, token_definicion }) => {
      const l = leftDotRefs.current[id_concepto];
      const r = rightDotRefs.current[token_definicion];
      if (!l || !r) return;
      const lr = l.getBoundingClientRect();
      const rr = r.getBoundingClientRect();
      
      const idx = conceptos.findIndex(c => c.id_concepto === id_concepto);
      const color = VISUAL_CONFIG[idx % VISUAL_CONFIG.length]?.lineColor || '#7C3AED';

      newLines.push({
        leftId: id_concepto,
        rightId: token_definicion,
        x1: lr.left + lr.width / 2 - cRect.left,
        y1: lr.top + lr.height / 2 - cRect.top,
        x2: rr.left + rr.width / 2 - cRect.left,
        y2: rr.top + rr.height / 2 - cRect.top,
        color,
      });
    });
    setLines(newLines);
  }, [parejas, conceptos]);

  useEffect(() => {
    recalcLines();
    window.addEventListener('resize', recalcLines);
    return () => window.removeEventListener('resize', recalcLines);
  }, [recalcLines]);

  useEffect(() => {
    const timer = setTimeout(recalcLines, 50);
    return () => clearTimeout(timer);
  }, [conceptos, definiciones, recalcLines]);

  const quitarPareja = (idConcepto) => {
    if (comprobado) return;
    setParejas((prev) => prev.filter((p) => p.id_concepto !== idConcepto));
  };

  const conceptosEmparejados = new Set(parejas.map((p) => p.id_concepto));
  const definicionesEmparejadas = new Set(parejas.map((p) => p.token_definicion));

  const manejarSeleccionConcepto = (id) => {
    if (comprobado) return;
    if (conceptosEmparejados.has(id)) {
      quitarPareja(id);
      return;
    }
    if (seleccionDefinicion !== null) {
      setParejas(prev => [...prev, { id_concepto: id, token_definicion: seleccionDefinicion }]);
      setSeleccionDefinicion(null);
    } else {
      setSeleccionConcepto(prev => prev === id ? null : id);
    }
  };

  const manejarSeleccionDefinicion = (token) => {
    if (comprobado) return;
    if (definicionesEmparejadas.has(token)) {
      setParejas(prev => prev.filter((p) => p.token_definicion !== token));
      return;
    }
    if (seleccionConcepto !== null) {
      setParejas(prev => [...prev, { id_concepto: seleccionConcepto, token_definicion: token }]);
      setSeleccionConcepto(null);
    } else {
      setSeleccionDefinicion(prev => prev === token ? null : token);
    }
  };

  const comprobarParejas = async () => {
    if (procesando || parejas.length !== conceptos.length) return;
    setProcesando(true);
    try {
      const resultado = await responderReactivoEmparejar(reactivoActual.idreactivo, parejas);
      setComprobado(true);
      setEsCorrecto(resultado.es_correcta);
      setMensajeAdi(resultado.mensaje);
      setExplicacion(resultado.explicacion);
      if (resultado.es_correcta) {
        setPuntos((prev) => prev + resultado.puntaje_obtenido);
      }
    } catch (error) {
      console.error('Error al validar las parejas', error);
    } finally {
      setProcesando(false);
    }
  };

  const reintentar = () => {
    setComprobado(false);
    setEsCorrecto(false);
    setMensajeAdi('');
    setExplicacion('');
    setParejas([]);
    setSeleccionConcepto(null);
    setSeleccionDefinicion(null);
  };

  const siguienteReactivo = () => {
    if (indiceActual + 1 < totalReactivos) {
      setIndiceActual((prev) => prev + 1);
    } else {
      finalizarJuego();
    }
  };

  const finalizarJuego = async () => {
    try {
      const res = await registrarResultadoMinijuego(idMinijuego, puntos);
      setJuegoTerminado(true);
      if (onFinalizar) {
        onFinalizar({
          puntos,
          completado: res?.completado,
          insignia: res?.insignia_otorgada ? (res?.nombre_insignia || null) : null,
          primeraVez: res?.primera_vez ?? true,
          yaRegistrado: true,
        });
      }
    } catch (error) {
      console.error('Error guardando el resultado final', error);
      setJuegoTerminado(true);
      if (onFinalizar) onFinalizar({ puntos, completado: false });
    }
  };

  if (!reactivosBD || reactivosBD.length === 0) {
    return <div className="p-4 bg-amber-50 rounded-xl text-amber-800">Cargando reactivos del servidor...</div>;
  }
  if (juegoTerminado) return null;

  return (
    <div className="flex flex-col gap-6 font-['Nunito',sans-serif]">
      
      <div className="flex flex-col md:flex-row justify-between items-center bg-white p-4 rounded-2xl shadow-sm gap-4">
        <h2 className="text-xl font-black" style={{ color: '#1E1B4B' }}>🔗 Empareja los Conceptos</h2>
        <div className="flex gap-4 text-sm">
          <div className="bg-indigo-100 px-4 py-2 rounded-xl font-bold" style={{ color: '#4F46E5' }}>
            ⭐ {puntos} pts
          </div>
          <div className="bg-gray-50 px-4 py-2 rounded-xl border border-gray-200 font-bold text-gray-600">
            Parejas: {parejas.length}/{conceptos.length || 0}
          </div>
        </div>
      </div>

      {reactivoActual?.enunciado && (
        <p className="text-gray-600 italic text-center font-semibold text-lg">{reactivoActual.enunciado}</p>
      )}

      {cargandoPasos ? (
        <div className="text-center text-gray-400 font-bold py-10">Cargando...</div>
      ) : (
        <div className="bg-white rounded-3xl shadow-sm p-6 md:p-8 relative overflow-hidden">
          
          <div className="flex mb-6 relative z-20">
            <div className="flex-1 text-center">
              <span className="text-xs font-black tracking-widest uppercase" style={{ color: '#7C3AED' }}>
                Conceptos
              </span>
            </div>
            <div className="w-16 md:w-32 flex-shrink-0"/>
            <div className="flex-1 text-center">
              <span className="text-xs font-black tracking-widest uppercase" style={{ color: '#0D9488' }}>
                Definiciones
              </span>
            </div>
          </div>

          <div ref={containerRef} className="relative">
            
            <svg
              className="absolute inset-0 pointer-events-none"
              style={{ width: '100%', height: '100%', overflow: 'visible', zIndex: 10 }}
            >
              {lines.map(l => (
                <g key={`${l.leftId}-${l.rightId}`}>
                  <path
                    d={`M ${l.x1} ${l.y1} C ${(l.x1 + l.x2) / 2} ${l.y1}, ${(l.x1 + l.x2) / 2} ${l.y2}, ${l.x2} ${l.y2}`}
                    stroke={l.color} 
                    strokeWidth="3.5" 
                    strokeLinecap="round"
                    fill="none"
                    strokeDasharray={comprobado && !esCorrecto ? '8,8' : undefined}
                    className="transition-all duration-300"
                  />
                </g>
              ))}
            </svg>

            <div className="flex justify-between relative z-20">
              
              <div className="flex flex-col gap-4 flex-1">
                {conceptos.map((item, idx) => {
                  const visual = VISUAL_CONFIG[idx % VISUAL_CONFIG.length];
                  const isSelected = seleccionConcepto === item.id_concepto;
                  const isConnected = conceptosEmparejados.has(item.id_concepto);
                  
                  return (
                    <div key={item.id_concepto} className="flex items-center">
                      <div
                        className="flex-1 flex items-center gap-3 p-3 md:p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 select-none bg-white hover:scale-[1.02]"
                        style={{
                          borderColor: isSelected ? visual.lineColor : isConnected ? visual.lineColor + '60' : '#E5E7EB',
                          boxShadow: isSelected ? `0 0 0 3px ${visual.lineColor}30` : undefined,
                        }}
                        onClick={() => manejarSeleccionConcepto(item.id_concepto)}
                      >
                        <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center text-xl md:text-2xl flex-shrink-0"
                          style={{ background: visual.iconBg }}>
                          {visual.emoji}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm md:text-base font-bold leading-tight" style={{ color: '#111827' }}>
                            {item.texto}
                          </p>
                        </div>
                      </div>

                      <div className="flex-shrink-0 -mr-2 z-20 ml-3 md:ml-4">
                        <div
                          ref={el => { leftDotRefs.current[item.id_concepto] = el }}
                          className="w-4 h-4 rounded-full border-2 transition-colors"
                          style={{
                            background: isConnected ? visual.lineColor : 'white',
                            borderColor: visual.lineColor,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="w-12 md:w-24 flex-shrink-0"/>

              <div className="flex flex-col gap-4 flex-1">
                {definiciones.map((item) => {
                  const pareja = parejas.find(p => p.token_definicion === item.token_definicion);
                  let connectedColor = '#0D9488';
                  
                  if (pareja) {
                    const cIdx = conceptos.findIndex(c => c.id_concepto === pareja.id_concepto);
                    if (cIdx !== -1) {
                      connectedColor = VISUAL_CONFIG[cIdx % VISUAL_CONFIG.length].lineColor;
                    }
                  }

                  const isSelected = seleccionDefinicion === item.token_definicion;
                  const isConnected = !!pareja;

                  return (
                    <div key={item.token_definicion} className="flex items-center">
                      <div className="flex-shrink-0 -ml-2 z-20 mr-3 md:mr-4">
                        <div
                          ref={el => { rightDotRefs.current[item.token_definicion] = el }}
                          className="w-4 h-4 rounded-full border-2 transition-colors"
                          style={{
                            background: isConnected ? connectedColor : '#0D9488',
                            borderColor: isConnected ? connectedColor : '#0D9488',
                          }}
                        />
                      </div>

                      <div
                        className="flex-1 flex items-center gap-3 p-3 md:p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 select-none bg-white hover:scale-[1.02]"
                        style={{
                          borderColor: isSelected ? '#0D9488' : isConnected ? connectedColor + '60' : '#E5E7EB',
                          boxShadow: isSelected ? '0 0 0 3px #0D948830' : undefined,
                        }}
                        onClick={() => manejarSeleccionDefinicion(item.token_definicion)}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-xs md:text-sm font-semibold leading-snug" style={{ color: '#4B5563' }}>
                            {item.texto}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>

            <div className="absolute bottom-0 left-0 opacity-40 pointer-events-none -translate-x-4 translate-y-4">
              <Leaves />
            </div>
            <div className="absolute bottom-0 right-0 opacity-40 pointer-events-none translate-x-4 translate-y-4">
              <Leaves flip />
            </div>
          </div>

          {comprobado && (
             <div className={`mt-8 p-5 rounded-2xl border-2 relative z-20 ${esCorrecto ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
               <p className="font-bold text-lg mb-1">{esCorrecto ? '🎉 ¡Excelente trabajo!' : '❌ Algunas parejas no son correctas.'}</p>
               <p className="text-sm">{mensajeAdi}</p>
               {explicacion && <p className="text-sm mt-2 opacity-80">{explicacion}</p>}
             </div>
          )}

          <div className="mt-8 flex justify-center gap-4 relative z-20">
            {!comprobado ? (
              <button
                onClick={comprobarParejas}
                disabled={parejas.length !== conceptos.length || procesando}
                className="px-10 py-4 rounded-2xl text-white text-base font-black transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                style={{ background: 'linear-gradient(135deg,#5B21B6,#7C3AED)' }}
              >
                {procesando ? 'Comprobando...' : 'Comprobar parejas'}
              </button>
            ) : (
              <>
                {!esCorrecto && (
                  <button
                    onClick={reintentar}
                    className="px-10 py-4 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-900 text-base font-black transition-all duration-200 active:scale-95 shadow-md"
                  >
                    Reintentar 🔄
                  </button>
                )}
                {esCorrecto && (
                  <button
                    onClick={siguienteReactivo}
                    className="px-10 py-4 rounded-2xl text-white text-base font-black transition-all duration-200 active:scale-95 shadow-md"
                    style={{ background: 'linear-gradient(135deg,#10B981,#059669)' }}
                  >
                    {indiceActual + 1 < totalReactivos ? 'Siguiente ➡️' : 'Terminar 🏁'}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
