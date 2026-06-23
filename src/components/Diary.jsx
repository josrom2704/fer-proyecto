import React, { useState } from 'react';
import { BookOpen, Sparkles } from 'lucide-react';

export default function Diary() {
  const [entry, setEntry] = useState('');
  const [response, setResponse] = useState('');

  const handleSave = () => {
    if(entry.trim().length === 0) return;
    setResponse('No te sientes capaz hoy, pero completaste 12 tareas difíciles este mes y superaste 4 exámenes importantes. Esto es solo un bache, no tu realidad completa.');
  };

  return (
    <div className="app-container fade-in">
      <div className="header">
        <h1 className="header-title">Diario Inteligente</h1>
        <p>Escribe cómo te sientes, sin filtros.</p>
      </div>

      <textarea 
        rows="6" 
        placeholder="Hoy me siento..."
        value={entry}
        onChange={(e) => setEntry(e.target.value)}
      ></textarea>

      <button className="btn-primary" onClick={handleSave}>Guardar Entrada</button>

      {response && (
        <div className="glass-card fade-in" style={{ marginTop: '24px', border: '1px solid var(--highlight-color)' }}>
          <h4 style={{ color: 'var(--highlight-color)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={18} /> Análisis de Evidencia ECHO
          </h4>
          <p style={{ color: '#fff', fontSize: '15px' }}>{response}</p>
        </div>
      )}

      <div style={{ marginTop: '40px' }}>
        <h3 style={{ marginBottom: '16px' }}>Tu bienestar esta semana</h3>
        <div className="glass-card" style={{ display: 'flex', justifyContent: 'center', padding: '30px' }}>
          <p style={{ opacity: 0.6, fontSize: '14px' }}>[Gráfico de estado de ánimo simulado]</p>
        </div>
      </div>
    </div>
  );
}
