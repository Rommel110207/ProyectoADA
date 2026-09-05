import React, { useState, useEffect, useRef, useCallback } from 'react';

// ── Data ──────────────────────────────────────────────────────────────────────
const RIGHTS = [
  {
    id: 'educacion',
    title: 'Derecho a\nla educación',
    desc: 'Todas las personas tienen derecho a aprender.',
    emoji: '📘',
    iconBg: '#EDE9FE',
    lineColor: '#7C3AED',
    dotColor: '#7C3AED',
  },
  {
    id: 'salud',
    title: 'Derecho a\nla salud',
    desc: 'Todas las personas tienen derecho a estar sanas.',
    emoji: '❤️',
    iconBg: '#FCE7F3',
    lineColor: '#EC4899',
    dotColor: '#EC4899',
  },
  {
    id: 'expresion',
    title: 'Derecho a\nexpresarse',
    desc: 'Todas las personas tienen derecho a decir lo que piensan.',
    emoji: '📢',
    iconBg: '#EDE9FE',
    lineColor: '#4F46E5',
    dotColor: '#4F46E5',
  },
];

const ACTIONS_BASE = [
  {
    id: 'aprender',
    title: 'Aprender y respetar',
    desc: 'Estudiar, hacer tareas y respetar a quienes enseñan.',
    emoji: '📚',
    iconBg: '#CCFBF1',
  },
  {
    id: 'cuidar',
    title: 'Cuidarse y pedir ayuda',
    desc: 'Llevar hábitos saludables y pedir ayuda cuando la necesito.',
    emoji: '🛡️',
    iconBg: '#CCFBF1',
  },
  {
    id: 'escuchar',
    title: 'Escuchar ideas\ncon respeto',
    desc: 'Expresar mis opiniones y escuchar las de los demás.',
    emoji: '💬',
    iconBg: '#CCFBF1',
  },
];

const CORRECT = {
  educacion: 'aprender',
  salud: 'cuidar',
  expresion: 'escuchar',
};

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

export default function ParejasDerechos({ onFinalizar }) {
  const [shuffledActions] = useState(() => [...ACTIONS_BASE].sort(() => Math.random() - 0.5));
  const [selected, setSelected] = useState(null);
  const [connections, setConnections] = useState({});
  const [result, setResult] = useState(null);

  const containerRef = useRef(null);
  const leftDotRefs = useRef({});
  const rightDotRefs = useRef({});
  const [lines, setLines] = useState([]);

  const recalcLines = useCallback(() => {
    if (!containerRef.current) return;
    const cRect = containerRef.current.getBoundingClientRect();
    const newLines = [];
    Object.entries(connections).forEach(([leftId, rightId]) => {
      const l = leftDotRefs.current[leftId];
      const r = rightDotRefs.current[rightId];
      if (!l || !r) return;
      const lr = l.getBoundingClientRect();
      const rr = r.getBoundingClientRect();
      const rightDef = RIGHTS.find(x => x.id === leftId);
      newLines.push({
        leftId, rightId,
        x1: lr.left + lr.width / 2 - cRect.left,
        y1: lr.top + lr.height / 2 - cRect.top,
        x2: rr.left + rr.width / 2 - cRect.left,
        y2: rr.top + rr.height / 2 - cRect.top,
        color: rightDef?.lineColor ?? '#7C3AED',
      });
    });
    setLines(newLines);
  }, [connections]);

  useEffect(() => {
    recalcLines();
    window.addEventListener('resize', recalcLines);
    return () => window.removeEventListener('resize', recalcLines);
  }, [recalcLines]);

  useEffect(() => {
    const timer = setTimeout(recalcLines, 100);
    return () => clearTimeout(timer);
  }, [recalcLines]);

  const handleLeftClick = (id) => {
    if (result) return;
    setSelected(prev => prev === id ? null : id);
  };

  const handleRightClick = (actionId) => {
    if (result) return;
    if (!selected) return;
    setConnections(prev => {
      const next = { ...prev };
      Object.keys(next).forEach(k => { if (next[k] === actionId) delete next[k]; });
      if (next[selected] === actionId) {
        delete next[selected];
      } else {
        next[selected] = actionId;
      }
      return next;
    });
    setSelected(null);
  };

  const handleCheck = () => {
    const allCorrect = RIGHTS.every(r => connections[r.id] === CORRECT[r.id]);
    setResult(allCorrect ? 'correct' : 'incorrect');
    
    if (allCorrect) {
       setTimeout(() => {
           onFinalizar({ puntos: 100, completado: true });
       }, 2500);
    }
  };

  const reintentar = () => {
    setResult(null);
    setConnections({});
    setSelected(null);
  };

  const connectedCount = Object.keys(connections).length;

  return (
    <div className="font-['Nunito',sans-serif] bg-white rounded-3xl shadow-sm p-6 relative overflow-hidden">
      
      {result && (
        <div className={`mb-6 p-4 rounded-2xl border-2 relative z-20 ${result === 'correct' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
          <p className="font-bold text-lg mb-1">{result === 'correct' ? '🎉 ¡Todas las parejas son correctas!' : '❌ Algunas parejas no son correctas. ¡Inténtalo de nuevo!'}</p>
        </div>
      )}

      {/* Column headers */}
      <div className="flex mb-4 relative z-20">
        <div className="flex-1 text-center">
          <span className="text-xs font-black tracking-widest uppercase" style={{ color: '#7C3AED' }}>
            Derechos
          </span>
        </div>
        <div className="w-16 md:w-32 flex-shrink-0"/>
        <div className="flex-1 text-center">
          <span className="text-xs font-black tracking-widest uppercase" style={{ color: '#0D9488' }}>
            Acciones Diarias
          </span>
        </div>
      </div>

      {/* Cards + SVG container */}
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
                strokeDasharray={result === 'incorrect' && CORRECT[l.leftId] !== l.rightId ? '8,8' : undefined}
                className="transition-all duration-300"
              />
            </g>
          ))}
        </svg>

        <div className="flex justify-between relative z-20">
          <div className="flex flex-col gap-4 flex-1">
            {RIGHTS.map((right) => {
              const isSelected = selected === right.id;
              const isConnected = !!connections[right.id];

              return (
                <div key={right.id} className="flex items-center">
                  <div
                    className="flex-1 flex items-center gap-3 p-3 md:p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 select-none bg-white hover:scale-[1.02]"
                    style={{
                      borderColor: isSelected ? right.lineColor : isConnected ? right.lineColor + '60' : '#E5E7EB',
                      boxShadow: isSelected ? `0 0 0 3px ${right.lineColor}30` : undefined,
                    }}
                    onClick={() => handleLeftClick(right.id)}
                  >
                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center text-xl md:text-2xl flex-shrink-0"
                      style={{ background: right.iconBg }}>
                      {right.emoji}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm md:text-base font-bold leading-tight mb-1" style={{ color: '#111827' }}>
                        {right.title.split('\n').map((line, i) => (
                          <span key={i}>{line}{i === 0 && right.title.includes('\n') ? <br/> : ''}</span>
                        ))}
                      </p>
                      <p className="text-xs leading-snug hidden md:block" style={{ color: '#9CA3AF' }}>{right.desc}</p>
                    </div>
                  </div>

                  <div className="flex-shrink-0 -mr-2 z-20 ml-3 md:ml-4">
                    <div
                      ref={el => { leftDotRefs.current[right.id] = el }}
                      className="w-4 h-4 rounded-full border-2 transition-colors"
                      style={{
                        background: isConnected ? right.lineColor : 'white',
                        borderColor: right.lineColor,
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="w-12 md:w-24 flex-shrink-0"/>

          <div className="flex flex-col gap-4 flex-1">
            {shuffledActions.map((action) => {
              const connectedRightId = Object.keys(connections).find(k => connections[k] === action.id);
              const rightDef = connectedRightId ? RIGHTS.find(r => r.id === connectedRightId) : null;
              const connectedColor = rightDef ? rightDef.lineColor : '#0D9488';
              
              const isSelected = !!selected;
              const isConnected = !!connectedRightId;

              return (
                <div key={action.id} className="flex items-center">
                  <div className="flex-shrink-0 -ml-2 z-20 mr-3 md:mr-4">
                    <div
                      ref={el => { rightDotRefs.current[action.id] = el }}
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
                      borderColor: (selected && !isConnected) ? '#0D9488' : isConnected ? connectedColor + '60' : '#E5E7EB',
                      boxShadow: (selected && !isConnected) ? '0 0 0 3px #0D948830' : undefined,
                    }}
                    onClick={() => handleRightClick(action.id)}
                  >
                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center text-xl md:text-2xl flex-shrink-0"
                      style={{ background: action.iconBg }}>
                      {action.emoji}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm md:text-base font-bold leading-tight mb-1" style={{ color: '#111827' }}>
                        {action.title.split('\n').map((line, j) => (
                          <span key={j}>{line}{j === 0 && action.title.includes('\n') ? <br/> : ''}</span>
                        ))}
                      </p>
                      <p className="text-xs leading-snug hidden md:block" style={{ color: '#9CA3AF' }}>{action.desc}</p>
                    </div>
                  </div>
                </div>
              )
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

      <div className="mt-8 flex justify-center relative z-20">
        {result === 'incorrect' ? (
          <button
            onClick={reintentar}
            className="px-10 py-4 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-900 text-base font-black transition-all duration-200 active:scale-95 shadow-md"
          >
            Reintentar 🔄
          </button>
        ) : (
          <button
            onClick={handleCheck}
            disabled={connectedCount < RIGHTS.length || result === 'correct'}
            className="px-10 py-4 rounded-2xl text-white text-base font-black transition-all duration-200 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
            style={{ background: result === 'correct' ? '#10B981' : 'linear-gradient(135deg,#5B21B6,#7C3AED)' }}
          >
            {result === 'correct' ? '¡Completado! 🎉' : 'Comprobar parejas'}
          </button>
        )}
      </div>
    </div>
  )
}
