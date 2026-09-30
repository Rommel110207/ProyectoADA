import React, { useState } from 'react';

const QUESTIONS = [
  { id: 1, color: '#FFB6C1', title: 'Ley 648', text: '¿Cuál es el objetivo principal de la Ley 648?', options: ['Promover la igualdad y equidad', 'Solo dar premios', 'Fomentar la desigualdad'], answer: 'Promover la igualdad y equidad' },
  { id: 2, color: '#ADD8E6', title: 'Dignidad Humana', text: 'Según la Ley 648, el respeto a la dignidad significa...', options: ['Igual valoración', 'Que unos valen más', 'Ignorar a los demás'], answer: 'Igual valoración' },
  { id: 3, color: '#98FB98', title: 'Garantías', text: '¿Quiénes deben garantizar la igualdad?', options: ['Solo las escuelas', 'El Estado y la sociedad', 'Solo las familias'], answer: 'El Estado y la sociedad' },
  { id: 4, color: '#FFFACD', title: 'No Discriminación', text: '¿La Ley 648 permite la discriminación?', options: ['Sí, a veces', 'No, la prohíbe', 'Solo en el colegio'], answer: 'No, la prohíbe' }
];

export default function RuletaSaber5to() {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [activeQuestion, setActiveQuestion] = useState(null);
  const [feedback, setFeedback] = useState('');

  const spinRoulette = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setFeedback('');
    setActiveQuestion(null);

    const extraDegrees = Math.floor(Math.random() * 360);
    const totalRotation = rotation + 1800 + extraDegrees;
    setRotation(totalRotation);

    setTimeout(() => {
      setIsSpinning(false);
      const normalized = totalRotation % 360;
      let qIndex = 0;
      if (normalized >= 45 && normalized < 135) qIndex = 3;
      else if (normalized >= 135 && normalized < 225) qIndex = 2;
      else if (normalized >= 225 && normalized < 315) qIndex = 1;
      else qIndex = 0;
      setActiveQuestion(QUESTIONS[qIndex]);
    }, 3000);
  };

  const handleAnswer = (option) => {
    if (option === activeQuestion?.answer) {
      setFeedback('🎉 ¡Correcto! Excelente respuesta.');
    } else {
      setFeedback('❌ Ups, intenta de nuevo.');
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
      <h2 style={{ color: '#333' }}>La Ruleta del Saber - Ley 648 (5to Grado)</h2>
      <div style={{ position: 'relative', width: '300px', height: '300px', margin: '20px auto' }}>
        <div style={{
          position: 'absolute', top: '-20px', left: '50%', transform: 'translateX(-50%)',
          width: '0', height: '0', borderLeft: '15px solid transparent', borderRight: '15px solid transparent',
          borderTop: '25px solid #333', zIndex: 10
        }} />
        <div style={{
          width: '100%', height: '100%', borderRadius: '50%', border: '4px solid #333',
          background: `conic-gradient(from -45deg, ${QUESTIONS[0].color} 0 90deg, ${QUESTIONS[1].color} 90deg 180deg, ${QUESTIONS[2].color} 180deg 270deg, ${QUESTIONS[3].color} 270deg 360deg)`,
          transform: `rotate(${rotation}deg)`, transition: 'transform 3s cubic-bezier(0.17, 0.67, 0.12, 0.99)'
        }} />
      </div>
      <button 
        onClick={spinRoulette} disabled={isSpinning}
        style={{ padding: '15px 40px', fontSize: '1.2rem', fontWeight: 'bold', backgroundColor: isSpinning ? '#ccc' : '#9370DB', color: '#fff', border: 'none', borderRadius: '25px', cursor: isSpinning ? 'not-allowed' : 'pointer' }}
      >
        {isSpinning ? 'Girando...' : '¡Girar!'}
      </button>
      
      {activeQuestion && (
        <div style={{ backgroundColor: activeQuestion.color, padding: '20px', borderRadius: '12px', marginTop: '20px' }}>
          <h3>{activeQuestion.title}</h3>
          <p style={{ fontWeight: 'bold' }}>{activeQuestion.text}</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '15px' }}>
            {activeQuestion.options.map((opt, idx) => (
              <button key={idx} onClick={() => handleAnswer(opt)} style={{ padding: '10px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>{opt}</button>
            ))}
          </div>
        </div>
      )}
      {feedback && <div style={{ marginTop: '20px', padding: '15px', backgroundColor: feedback.includes('Correcto') ? '#D4EDDA' : '#F8D7DA', color: feedback.includes('Correcto') ? '#155724' : '#721C24', borderRadius: '8px', fontWeight: 'bold' }}>{feedback}</div>}
    </div>
  );
}
